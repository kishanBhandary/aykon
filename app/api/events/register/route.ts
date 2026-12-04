import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { eventRegistrationSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`event-reg:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = eventRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const event = await prisma.event.findUnique({
      where: { id: parsed.data.eventId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!event || !event.isPublished) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (event.capacity && event._count.registrations >= event.capacity) {
      return NextResponse.json({ error: "Event capacity reached" }, { status: 409 });
    }

    const user = await getCurrentUser(request);
    const normalizedEmail = parsed.data.email.toLowerCase();

    const existingReg = await prisma.eventRegistration.findUnique({
      where: {
        eventId_email: {
          eventId: event.id,
          email: normalizedEmail,
        },
      },
      select: { id: true, userId: true },
    });

    if (existingReg?.userId && (!user || (user.id !== existingReg.userId && user.role !== "ADMIN"))) {
      return NextResponse.json(
        { error: "This email is already registered for this event." },
        { status: 409 }
      );
    }

    const registration = await prisma.eventRegistration.upsert({
      where: {
        eventId_email: {
          eventId: event.id,
          email: normalizedEmail,
        },
      },
      update: {
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        roleType: parsed.data.roleType,
        notes: parsed.data.notes || null,
        userId: user?.id ?? undefined,
      },
      create: {
        eventId: event.id,
        userId: user?.id ?? null,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        roleType: parsed.data.roleType,
        notes: parsed.data.notes || null,
      },
    });

    return NextResponse.json({ ok: true, registrationId: registration.id }, { status: 201 });
  } catch (err) {
    console.error("Event registration error:", err);
    return NextResponse.json({ error: "Unable to register for event" }, { status: 500 });
  }
}
