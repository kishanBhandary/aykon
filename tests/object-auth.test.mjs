import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Module from "node:module";
import ts from "typescript";
import { NextRequest } from "next/server.js";

const ROOT = process.cwd();
const baseRequire = Module.createRequire(import.meta.url);

function loadRouteWithMocks(relPath, mocks) {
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
        return loadRouteWithMocks(rel, mocks);
      }
      const target = path.join(ROOT, specifier.slice(2));
      return baseRequire(target);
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

class AuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.status = status;
  }
}

const USER_A = {
  id: "user_a_cuid_000000000001",
  supabaseId: "supa_a",
  email: "usera@example.com",
  fullName: "User A",
  phone: null,
  avatarUrl: null,
  role: "MEMBER",
  isActive: true,
  preferredLang: "en",
};

const USER_B = {
  id: "user_b_cuid_000000000002",
  supabaseId: "supa_b",
  email: "userb@example.com",
  fullName: "User B",
  phone: null,
  avatarUrl: null,
  role: "MEMBER",
  isActive: true,
  preferredLang: "en",
};

const ADMIN_USER = {
  ...USER_A,
  id: "admin_cuid_000000000003",
  email: "admin@aykonfoundation.com",
  role: "ADMIN",
};

test("cross-account: User A cannot download User B receipt PDF (403)", async () => {
  const receiptData = {
    id: "rcpt_b_1",
    receiptNumber: "AYK-REC-2026-0001",
    issuedAt: new Date(),
    financialYear: "2026-27",
    donation: {
      id: "don_b_1",
      userId: USER_B.id,
      donorName: "User B",
      donorEmail: USER_B.email,
      donorPhone: null,
      donorPan: null,
      amountInPaise: 100000,
      purpose: "Tree Plantation",
      referenceCode: "AYK-DON-1234",
      status: "VERIFIED",
    },
  };

  let activeUser = USER_A;
  const route = loadRouteWithMocks("app/api/receipts/[id]/pdf/route.ts", {
    "@/lib/auth": {
      AuthError,
      requireUser: async () => activeUser,
    },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        receipt: {
          findUnique: async () => receiptData,
        },
      },
    },
    "@/lib/pdf": {
      generateDonationReceiptPdf: async () => new Uint8Array([37, 80, 68, 70]),
    },
  });

  const reqA = new NextRequest("http://localhost:3000/api/receipts/rcpt_b_1/pdf");
  const resA = await route.GET(reqA, { params: Promise.resolve({ id: "rcpt_b_1" }) });
  assert.equal(resA.status, 403);

  activeUser = USER_B;
  const resB = await route.GET(reqA, { params: Promise.resolve({ id: "rcpt_b_1" }) });
  assert.equal(resB.status, 200);

  activeUser = ADMIN_USER;
  const resAdmin = await route.GET(reqA, { params: Promise.resolve({ id: "rcpt_b_1" }) });
  assert.equal(resAdmin.status, 200);
});

test("cross-account: User A cannot download User B academy certificate PDF (403)", async () => {
  const enrollmentData = {
    id: "enr_b_1",
    userId: USER_B.id,
    progressPercent: 100,
    certificateCode: "AYK-ACAD-001",
    completedAt: new Date(),
    course: { title: "Ecology 101" },
    user: { fullName: "User B" },
  };

  let activeUser = USER_A;
  const route = loadRouteWithMocks("app/api/academy/certificate/[enrollmentId]/pdf/route.ts", {
    "@/lib/auth": {
      AuthError,
      requireUser: async () => activeUser,
    },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        enrollment: {
          findUnique: async () => enrollmentData,
        },
      },
    },
    "@/lib/pdf": {
      generateCertificatePdf: async () => new Uint8Array([37, 80, 68, 70]),
    },
  });

  const req = new NextRequest("http://localhost:3000/api/academy/certificate/enr_b_1/pdf");
  const resA = await route.GET(req, { params: Promise.resolve({ enrollmentId: "enr_b_1" }) });
  assert.equal(resA.status, 403);

  activeUser = USER_B;
  const resB = await route.GET(req, { params: Promise.resolve({ enrollmentId: "enr_b_1" }) });
  assert.equal(resB.status, 200);
});

test("cross-account: User A cannot verify User B donationId (403)", async () => {
  const route = loadRouteWithMocks("app/api/donations/verify/route.ts", {
    "@/lib/auth": {
      getCurrentUser: async () => USER_A,
    },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        donation: {
          findUnique: async () => ({
            id: "cm00000000000000000000001",
            userId: USER_B.id,
            status: "PENDING",
            payment: { razorpayOrderId: "order_b_1" },
            receipt: null,
            luckyDrawTicket: null,
          }),
        },
      },
    },
    "@/lib/razorpay": {
      verifyRazorpayPaymentSignature: () => true,
      getFinancialYear: () => "2026-27",
    },
    "@/lib/lucky-draw": {},
    "@/lib/rate-limit": {
      checkRateLimit: () => ({ allowed: true }),
      getClientIp: () => "127.0.0.1",
    },
    "@/lib/email": {
      sendEmail: async () => {},
    },
  });

  const req = new NextRequest("http://localhost:3000/api/donations/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      donationId: "cm00000000000000000000001",
      razorpayOrderId: "order_b_1",
      razorpayPaymentId: "pay_123456",
      razorpaySignature: "sig_1234567890",
    }),
  });
  const res = await route.POST(req);
  assert.equal(res.status, 403);
});

test("cross-account: User A cannot activate membership using User B donationId (404)", async () => {
  const route = loadRouteWithMocks("app/api/member/verify-plan/route.ts", {
    "@prisma/client": {
      UserRole: { ADMIN: "ADMIN", MEMBER: "MEMBER", VOLUNTEER: "VOLUNTEER" },
    },
    "@/lib/auth": {
      AuthError,
      requireRole: async () => USER_A,
    },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        donation: {
          findUnique: async () => ({
            id: "cm00000000000000000000002",
            userId: USER_B.id,
            payment: { razorpayOrderId: "order_b_2" },
          }),
        },
      },
    },
    "@/lib/razorpay": {
      verifyRazorpayPaymentSignature: () => true,
      getFinancialYear: () => "2026-27",
    },
  });

  const req = new NextRequest("http://localhost:3000/api/member/verify-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      donationId: "cm00000000000000000000002",
      razorpayOrderId: "order_b_2",
      razorpayPaymentId: "pay_123456",
      razorpaySignature: "sig_1234567890",
      tier: "NATUREPRENEUR",
      address: "123 Green Street",
      city: "Mangalore",
      state: "Karnataka",
      pincode: "575001",
    }),
  });
  const res = await route.POST(req);
  assert.equal(res.status, 404);
});

test("cross-account: User A cannot overwrite User B event registration (409)", async () => {
  const route = loadRouteWithMocks("app/api/events/register/route.ts", {
    "@/lib/auth": {
      getCurrentUser: async () => USER_A,
    },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        event: {
          findUnique: async () => ({
            id: "cm00000000000000000000010",
            isPublished: true,
            capacity: 100,
            _count: { registrations: 1 },
          }),
        },
        eventRegistration: {
          findUnique: async () => ({
            id: "reg_b_1",
            userId: USER_B.id,
          }),
        },
      },
    },
    "@/lib/rate-limit": {
      checkRateLimit: () => ({ allowed: true }),
      getClientIp: () => "127.0.0.1",
    },
  });

  const req = new NextRequest("http://localhost:3000/api/events/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventId: "cm00000000000000000000010",
      name: "Attacker",
      email: USER_B.email,
      roleType: "VOLUNTEER",
    }),
  });
  const res = await route.POST(req);
  assert.equal(res.status, 409);
});

test("cross-resource: cannot mark progress using materialId from another course (404)", async () => {
  const route = loadRouteWithMocks("app/api/academy/progress/route.ts", {
    "@/lib/auth": {
      AuthError,
      requireUser: async () => USER_A,
    },
    "@/lib/prisma": {
      isDatabaseConfigured: () => true,
      prisma: {
        enrollment: {
          findUnique: async () => ({
            id: "enr_a_1",
            completedMaterials: [],
            certificateCode: null,
          }),
        },
        courseMaterial: {
          findFirst: async () => null,
          count: async () => 3,
        },
      },
    },
  });

  const req = new NextRequest("http://localhost:3000/api/academy/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      courseId: "cm00000000000000000000020",
      materialId: "cm00000000000000000000099",
    }),
  });
  const res = await route.POST(req);
  assert.equal(res.status, 404);
});
