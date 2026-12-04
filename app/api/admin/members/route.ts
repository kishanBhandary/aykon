import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getFinancialYear } from "@/lib/razorpay";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const manualMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
  address: z.string().trim().max(250).optional(),
  occupation: z.string().trim().max(100).optional(),
  tier: z.enum([
    "NATUREPRENEUR",
    "GREEN_PATRON",
    "EARTH_GUARDIAN",
    "LEGACY_AMBASSADOR",
    "GLOBAL_NATURE_LEADER",
  ]),
  amountInr: z.number().int().min(1, "Amount must be at least ₹1"),
  paymentType: z.enum(["Cash in Hand", "Online", "UPI", "Bank Transfer"]),
  transactionId: z.string().trim().max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = manualMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid member details" },
        { status: 400 }
      );
    }

    const now = new Date();
    const normalizedEmail = parsed.data.email.toLowerCase();
    const referenceCode = `AYK-MEMPAY-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;
    const receiptNumber = `AYK-REC-${now.getFullYear()}-${referenceCode.slice(-6)}`;
    const memberCode = `AYK-MEM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const cardNumber = `AYK-CARD-${now.getFullYear()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const result = await prisma.$transaction(async (tx) => {
      let user = await tx.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (!user) {
        user = await tx.user.create({
          data: {
            supabaseId: `manual_${crypto.randomUUID()}`,
            email: normalizedEmail,
            fullName: parsed.data.fullName,
            phone: parsed.data.phone,
            role: UserRole.MEMBER,
          },
        });
      } else {
        user = await tx.user.update({
          where: { id: user.id },
          data: {
            fullName: parsed.data.fullName,
            phone: parsed.data.phone,
          },
        });
      }

      const member = await tx.member.upsert({
        where: { userId: user.id },
        update: {
          address: parsed.data.address || null,
          city: parsed.data.city,
          state: parsed.data.state || null,
          pincode: parsed.data.pincode || null,
          occupation: parsed.data.occupation || null,
          status: "APPROVED",
          joinedAt: now,
        },
        create: {
          userId: user.id,
          memberCode,
          address: parsed.data.address || null,
          city: parsed.data.city,
          state: parsed.data.state || null,
          pincode: parsed.data.pincode || null,
          occupation: parsed.data.occupation || null,
          status: "APPROVED",
          joinedAt: now,
        },
      });

      const membership = await tx.membership.create({
        data: {
          memberId: member.id,
          tier: parsed.data.tier,
          status: "APPROVED",
          cardNumber,
          startDate: now,
          reviewedBy: admin.id,
          reviewedAt: now,
          notes: `Added by Admin (${parsed.data.paymentType} • ₹${parsed.data.amountInr.toLocaleString("en-IN")})`,
        },
      });

      await tx.donation.create({
        data: {
          userId: user.id,
          donorName: parsed.data.fullName,
          donorEmail: normalizedEmail,
          donorPhone: parsed.data.phone,
          amountInPaise: parsed.data.amountInr * 100,
          currency: "INR",
          purpose: `Membership Plan (${parsed.data.tier})`,
          paymentType: parsed.data.paymentType,
          transactionId: parsed.data.transactionId || referenceCode,
          status: "VERIFIED",
          referenceCode,
          receipt: {
            create: {
              receiptNumber,
              financialYear: getFinancialYear(now),
              issuedAt: now,
            },
          },
        },
      });

      return { user, member, membership, receiptNumber };
    });

    await logAudit({
      actorId: admin.id,
      action: "ADMIN_MANUAL_MEMBER_ADDED",
      entityType: "Member",
      entityId: result.member.id,
      metadata: {
        memberCode: result.member.memberCode,
        cardNumber: result.membership.cardNumber,
        tier: parsed.data.tier,
        paymentType: parsed.data.paymentType,
        amountInr: parsed.data.amountInr,
      },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json(
      {
        ok: true,
        memberCode: result.member.memberCode,
        cardNumber: result.membership.cardNumber,
        receiptNumber: result.receiptNumber,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin manual member add error:", err);
    return NextResponse.json({ error: "Failed to add member" }, { status: 500 });
  }
}
