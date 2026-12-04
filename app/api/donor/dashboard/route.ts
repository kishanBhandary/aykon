import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const [member, donations, luckyDrawTickets, projects] = await Promise.all([
      prisma.member.findUnique({
        where: { userId: user.id },
        select: {
          id: true,
          memberCode: true,
          address: true,
          city: true,
          state: true,
          pincode: true,
          occupation: true,
          status: true,
        },
      }),
      prisma.donation.findMany({
        where: { OR: [{ userId: user.id }, { donorEmail: user.email }] },
        include: {
          receipt: true,
          luckyDrawTicket: {
            select: {
              id: true,
              ticketNumber: true,
              status: true,
              isWinner: true,
              luckyDraw: { select: { title: true, drawDate: true } },
            },
          },
          project: {
            select: { id: true, title: true, location: true, category: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.luckyDrawTicket.findMany({
        where: { OR: [{ userId: user.id }, { holderEmail: user.email }] },
        include: {
          luckyDraw: { select: { title: true, drawDate: true } },
          donation: {
            select: {
              id: true,
              amountInPaise: true,
              purpose: true,
              paymentType: true,
              referenceCode: true,
              receipt: { select: { id: true, receiptNumber: true } },
            },
          },
        },
        orderBy: { issuedAt: "desc" },
      }),
      prisma.project.findMany({
        where: { isApproved: true },
        select: { id: true, title: true },
        orderBy: { title: "asc" },
      }),
    ]);

    return NextResponse.json({
      user,
      member,
      donations,
      luckyDrawTickets,
      projects,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load donor dashboard" }, { status: 500 });
  }
}

const donorProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(20).optional(),
  address: z.string().trim().max(250).optional(),
  city: z.string().trim().max(80).optional(),
  state: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
  occupation: z.string().trim().max(100).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = donorProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid donor profile details" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          fullName: parsed.data.fullName,
          phone: parsed.data.phone || null,
        },
      }),
      prisma.member.updateMany({
        where: { userId: user.id },
        data: {
          address: parsed.data.address || null,
          city: parsed.data.city || null,
          state: parsed.data.state || null,
          pincode: parsed.data.pincode || null,
          occupation: parsed.data.occupation || null,
        },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save donor profile" }, { status: 500 });
  }
}
