import { NextRequest, NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/validations/schemas";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Please configure DATABASE_URL." },
        { status: 503 }
      );
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[AYKON Contact] ${parsed.data.subject}`,
        html: `<p><strong>From:</strong> ${parsed.data.name} (${parsed.data.email})</p><p><strong>Phone:</strong> ${parsed.data.phone || "N/A"}</p><p>${parsed.data.message}</p>`,
      });
    }

    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json({ error: "Failed to submit message" }, { status: 500 });
  }
}
