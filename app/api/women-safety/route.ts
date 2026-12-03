import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";
import { womenSafetyCaseSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`women-safety:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = womenSafetyCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid complaint details" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Please configure DATABASE_URL." },
        { status: 503 }
      );
    }

    const caseCode = `AYK-WSC-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const created = await prisma.womenSafetyCase.create({
      data: {
        caseCode,
        reporterName: parsed.data.isAnonymous ? "Anonymous" : parsed.data.reporterName || null,
        reporterPhone: parsed.data.isAnonymous ? null : parsed.data.reporterPhone || null,
        reporterEmail: parsed.data.isAnonymous
          ? null
          : parsed.data.reporterEmail || null,
        location: parsed.data.location,
        category: parsed.data.category,
        urgency: parsed.data.urgency,
        description: parsed.data.description,
        isAnonymous: parsed.data.isAnonymous,
        status: "SUBMITTED",
      },
    });

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[URGENCY: ${created.urgency}] Women Safety Case ${created.caseCode}`,
        html: `<p><strong>Case Code:</strong> ${created.caseCode}</p><p><strong>Category:</strong> ${created.category}</p><p><strong>Location:</strong> ${created.location}</p><p><strong>Urgency:</strong> ${created.urgency}</p><p>${created.description}</p>`,
      });
    }

    return NextResponse.json({ ok: true, caseCode: created.caseCode }, { status: 201 });
  } catch (err) {
    console.error("Women safety case error:", err);
    return NextResponse.json({ error: "Failed to submit case" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const caseCode = request.nextUrl.searchParams.get("caseCode")?.trim();
  if (!caseCode) {
    return NextResponse.json({ error: "Case code is required" }, { status: 400 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const found = await prisma.womenSafetyCase.findUnique({
    where: { caseCode },
    select: {
      caseCode: true,
      category: true,
      urgency: true,
      status: true,
      adminNotes: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!found) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 });
  }

  return NextResponse.json({ caseRecord: found });
}
