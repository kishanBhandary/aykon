import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Module from "node:module";
import ts from "typescript";
import { NextRequest } from "next/server.js";

const ROOT = process.cwd();
const baseRequire = Module.createRequire(import.meta.url);

function loadTsModule(relPath, mocks = {}) {
  const fullPath = path.join(ROOT, relPath);
  const source = fs.readFileSync(fullPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });

  const mod = new Module(fullPath);
  mod.filename = fullPath;
  mod.paths = Module._nodeModulePaths(ROOT);

  const customRequire = (specifier) => {
    if (Object.prototype.hasOwnProperty.call(mocks, specifier)) {
      return mocks[specifier];
    }
    if (specifier === "next/server") {
      return baseRequire("next/server.js");
    }
    if (specifier.startsWith("@/")) {
      const rel = `${specifier.slice(2)}.ts`;
      if (fs.existsSync(path.join(ROOT, rel))) {
        return loadTsModule(rel, mocks);
      }
      return baseRequire(path.join(ROOT, specifier.slice(2)));
    }
    return baseRequire(specifier);
  };

  const fn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    transpiled.outputText
  );
  fn(mod.exports, customRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

test("file upload: rejects forged MIME types with invalid magic bytes", () => {
  const { validateImageMagicBytes } = loadTsModule("lib/cloudinary.ts", {
    "@/lib/supabase/admin": { createAdminSupabaseClient: () => ({}) },
  });

  const fakeHtmlPayload = Buffer.from("<script>alert(1)</script> padded bytes");
  assert.equal(validateImageMagicBytes(fakeHtmlPayload, "image/jpeg"), false);
  assert.equal(validateImageMagicBytes(fakeHtmlPayload, "image/png"), false);
  assert.equal(validateImageMagicBytes(fakeHtmlPayload, "image/webp"), false);

  const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(validateImageMagicBytes(validJpeg, "image/jpeg"), true);

  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  assert.equal(validateImageMagicBytes(validPng, "image/png"), true);
});

test("oauth callback: blocks open redirects and allows relative paths", () => {
  const { sanitizeRelativeRedirect } = loadTsModule("app/auth/callback/route.ts", {
    "@/lib/supabase/server": {
      createServerSupabaseClient: async () => ({}),
      isSupabaseServerConfigured: () => false,
    },
  });

  assert.equal(sanitizeRelativeRedirect("//evil.com"), "/member");
  assert.equal(sanitizeRelativeRedirect("https://evil.com"), "/member");
  assert.equal(sanitizeRelativeRedirect("/\\evil.com"), "/member");
  assert.equal(sanitizeRelativeRedirect("/donor/dashboard"), "/donor/dashboard");
});

test("xss: escapeHtml neutralizes script tags and attribute quotes", () => {
  const { escapeHtml } = loadTsModule("lib/email.ts");
  const escaped = escapeHtml(`<img src=x onerror="alert('xss')"> & more`);
  assert.equal(
    escaped,
    "&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt; &amp; more"
  );
});

test("csrf: proxy.ts blocks cross-origin state-changing API requests (403)", async () => {
  const { proxy } = loadTsModule("proxy.ts");
  const req = new NextRequest("http://localhost:3000/api/donor/signup", {
    method: "POST",
    headers: { Origin: "https://evil.example.com" },
  });
  const res = await proxy(req);
  assert.equal(res.status, 403);
});

test("payment integrity: webhook rejects mismatched amount or currency (400)", async () => {
  const route = loadTsModule("app/api/webhooks/razorpay/route.ts", {
    "@prisma/client": { Prisma: {} },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        payment: {
          findUnique: async () => ({
            id: "pay_1",
            donationId: "don_1",
            donation: {
              id: "don_1",
              amountInPaise: 100000,
              currency: "INR",
              status: "PENDING",
              referenceCode: "AYK-DON-123456",
            },
          }),
        },
      },
    },
    "@/lib/razorpay": {
      getFinancialYear: () => "2026-27",
      verifyRazorpayWebhookSignature: () => true,
    },
  });

  const tamperedReq = new NextRequest("http://localhost:3000/api/webhooks/razorpay", {
    method: "POST",
    headers: { "x-razorpay-signature": "valid_sig" },
    body: JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_rzp_1",
            order_id: "order_1",
            amount: 100, // tampered: 1 INR instead of 1000 INR
            currency: "INR",
          },
        },
      },
    }),
  });
  const res = await route.POST(tamperedReq);
  assert.equal(res.status, 400);
});

test("pricing/quantity: rejects negative or zero donation amounts", () => {
  const { createDonationOrderSchema } = loadTsModule("lib/validations/schemas.ts");
  assert.equal(
    createDonationOrderSchema.safeParse({
      amountInr: -500,
      donorName: "Test",
      donorEmail: "test@example.com",
      purpose: "Tree Plantation",
    }).success,
    false
  );
  assert.equal(
    createDonationOrderSchema.safeParse({
      amountInr: 0,
      donorName: "Test",
      donorEmail: "test@example.com",
      purpose: "Tree Plantation",
    }).success,
    false
  );
});
