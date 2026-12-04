import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { volunteerProfileSchema } from "@/lib/validations/schemas";

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.VOLUNTEER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const [volunteer, upcomingEvents, participations, notifications] = await Promise.all([
      prisma.volunteer.findUnique({
        where: { userId: user.id },
        include: {
          treePlantations: {
            include: { project: { select: { title: true } } },
            orderBy: { plantationDate: "desc" },
          },
        },
      }),
      prisma.event.findMany({
        where: { isPublished: true, status: { in: ["UPCOMING", "ONGOING"] } },
        include: { _count: { select: { registrations: true } } },
        orderBy: { startDate: "asc" },
        take: 12,
      }),
      prisma.eventRegistration.findMany({
        where: { userId: user.id },
        include: { event: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.findMany({
        where: { OR: [{ userId: user.id }, { audience: "ALL" }, { audience: "VOLUNTEERS" }] },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    return NextResponse.json({
      user,
      volunteer,
      upcomingEvents,
      participations,
      notifications,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load volunteer dashboard" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.VOLUNTEER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = volunteerProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid volunteer details" },
        { status: 400 }
      );
    }

    const volunteerCode = `AYK-VOL-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const volunteer = await prisma.volunteer.upsert({
      where: { userId: user.id },
      update: {
        skills: parsed.data.skills,
        interests: parsed.data.interests,
        availability: parsed.data.availability,
        city: parsed.data.city,
        bio: parsed.data.bio || null,
      },
      create: {
        userId: user.id,
        volunteerCode,
        skills: parsed.data.skills,
        interests: parsed.data.interests,
        availability: parsed.data.availability,
        city: parsed.data.city,
        bio: parsed.data.bio || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({ ok: true, volunteer }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save volunteer application" }, { status: 500 });
  }
}
