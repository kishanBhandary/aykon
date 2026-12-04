import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { membershipApplicationSchema } from "@/lib/validations/schemas";

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const [member, donations, luckyDrawTickets, eventRegistrations, notifications] =
      await Promise.all([
        prisma.member.findUnique({
          where: { userId: user.id },
          include: {
            memberships: {
              where: { status: { not: "REJECTED" } },
              orderBy: { createdAt: "desc" },
            },
          },
        }),
        prisma.donation.findMany({
          where: { OR: [{ userId: user.id }, { donorEmail: user.email }] },
          include: {
            receipt: true,
            luckyDrawTicket: { select: { ticketNumber: true, isWinner: true } },
            project: {
              select: {
                id: true,
                title: true,
                location: true,
                category: true,
                treesPlanted: true,
                targetTrees: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.luckyDrawTicket.findMany({
          where: { OR: [{ userId: user.id }, { holderEmail: user.email }] },
          include: {
            luckyDraw: { select: { title: true, drawDate: true } },
          },
          orderBy: { issuedAt: "desc" },
        }),
        prisma.eventRegistration.findMany({
          where: { userId: user.id },
          include: { event: true },
          orderBy: { createdAt: "desc" },
        }),
        prisma.notification.findMany({
          where: { OR: [{ userId: user.id }, { audience: "ALL" }, { audience: "MEMBERS" }] },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
      ]);

    return NextResponse.json({
      user,
      member,
      donations,
      luckyDrawTickets,
      eventRegistrations,
      notifications,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load member portal" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = membershipApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid membership application" },
        { status: 400 }
      );
    }

    const memberCode = `AYK-MEM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const member = await prisma.member.upsert({
      where: { userId: user.id },
      update: {
        address: parsed.data.address,
        city: parsed.data.city,
        state: parsed.data.state,
        pincode: parsed.data.pincode,
        occupation: parsed.data.occupation || null,
      },
      create: {
        userId: user.id,
        memberCode,
        address: parsed.data.address,
        city: parsed.data.city,
        state: parsed.data.state,
        pincode: parsed.data.pincode,
        occupation: parsed.data.occupation || null,
        status: "PENDING",
      },
    });

    const membership = await prisma.membership.create({
      data: {
        memberId: member.id,
        tier: parsed.data.tier,
        status: "PENDING",
        notes: parsed.data.notes || null,
      },
    });

    return NextResponse.json({ ok: true, member, membership }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to submit membership application" }, { status: 500 });
  }
}

const accountSettingsSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(20).optional(),
  preferredLang: z.enum(["en", "kn"]).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = accountSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid profile settings" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        ...(parsed.data.preferredLang ? { preferredLang: parsed.data.preferredLang } : {}),
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
