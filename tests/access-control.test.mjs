import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Module from "node:module";
import ts from "typescript";
import { NextRequest } from "next/server.js";

const ROOT = process.cwd();
const require = Module.createRequire(import.meta.url);

function loadProxyModule() {
  const proxyPath = path.join(ROOT, "proxy.ts");
  const proxySource = fs.readFileSync(proxyPath, "utf8");
  const transpiled = ts.transpileModule(proxySource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = new Module(proxyPath);
  mod.filename = proxyPath;
  mod.paths = Module._nodeModulePaths(ROOT);
  const compiledFn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    transpiled.outputText
  );
  compiledFn(mod.exports, require, mod, proxyPath, ROOT);
  return mod.exports;
}

test("proxy.ts denies unauthenticated requests to protected APIs (fail-closed)", async () => {
  const { proxy } = await loadProxyModule();
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Test fail-closed behavior even when auth env vars are missing
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  try {
    const protectedApis = [
      "/api/admin/overview",
      "/api/admin/users",
      "/api/admin/delete",
      "/api/admin/donations",
      "/api/admin/donations/export",
      "/api/admin/members",
      "/api/admin/events",
      "/api/admin/projects",
      "/api/admin/media",
      "/api/admin/upload",
      "/api/admin/women-safety",
      "/api/donor/dashboard",
      "/api/member",
      "/api/member/checkout",
      "/api/member/verify-plan",
      "/api/volunteer",
      "/api/volunteer/certificate/pdf",
      "/api/upload/profile-photo",
      "/api/notifications",
      "/api/academy/enroll",
      "/api/academy/progress",
      "/api/academy/certificate/test-id/pdf",
      "/api/receipts/test-id/pdf",
    ];

    for (const apiPath of protectedApis) {
      const req = new NextRequest(`http://localhost:3000${apiPath}`);
      const res = await proxy(req);
      assert.equal(
        res.status,
        401,
        `Expected 401 Unauthorized for unauthenticated ${apiPath}, got ${res.status}`
      );
    }
  } finally {
    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
  }
});

test("proxy.ts redirects unauthenticated requests to protected pages", async () => {
  const { proxy } = await loadProxyModule();
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  try {
    const protectedPages = [
      "/admin",
      "/donor/dashboard",
      "/member",
      "/volunteer/dashboard",
    ];

    for (const pagePath of protectedPages) {
      const req = new NextRequest(`http://localhost:3000${pagePath}`);
      const res = await proxy(req);
      assert.ok(
        res.status >= 300 && res.status < 400,
        `Expected redirect for unauthenticated ${pagePath}, got ${res.status}`
      );
    }
  } finally {
    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
  }
});

test("proxy.ts allows public pages without authentication", async () => {
  const { proxy } = await loadProxyModule();
  const publicPages = [
    "/",
    "/membership",
    "/volunteer",
    "/donate",
    "/projects",
    "/events",
    "/media/gallery",
    "/admin/login",
    "/auth/member/login",
    "/auth/volunteer/login",
  ];

  for (const pagePath of publicPages) {
    const req = new NextRequest(`http://localhost:3000${pagePath}`);
    const res = await proxy(req);
    assert.equal(
      res.status,
      200,
      `Expected public page ${pagePath} to pass through (200), got ${res.status}`
    );
  }
});

test("every /api/admin/* route enforces requireRole([UserRole.ADMIN])", () => {
  const adminApiDir = path.join(ROOT, "app", "api", "admin");
  const routeFiles = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "route.ts") routeFiles.push(full);
    }
  }
  walk(adminApiDir);

  assert.ok(routeFiles.length > 0, "Expected at least one admin route file");

  for (const file of routeFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.match(
      content,
      /requireRole\(\s*\[UserRole\.ADMIN\]/,
      `Admin route ${path.relative(ROOT, file)} must enforce requireRole([UserRole.ADMIN])`
    );
  }
});

test("receipts PDF route requires authentication and ownership (no unauthenticated ref bypass)", () => {
  const receiptFile = path.join(ROOT, "app", "api", "receipts", "[id]", "pdf", "route.ts");
  const content = fs.readFileSync(receiptFile, "utf8");
  assert.match(content, /requireUser\(/, "Receipt PDF route must call requireUser()");
  assert.doesNotMatch(
    content,
    /hasValidRef/,
    "Receipt PDF route must not allow unauthenticated ?ref= bypass"
  );
});

test("admin user management prevents self-demotion and self-deactivation", () => {
  const usersFile = path.join(ROOT, "app", "api", "admin", "users", "route.ts");
  const content = fs.readFileSync(usersFile, "utf8");
  assert.match(
    content,
    /parsed\.data\.userId\s*===\s*admin\.id/,
    "Admin users route must guard against self-demotion/self-deactivation"
  );
});
