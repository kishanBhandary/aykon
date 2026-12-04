import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma, withDbRetry } from "@/lib/prisma";
import { getFinancialYear, verifyRazorpayPaymentSignature } from "@/lib/razorpay";

const verifyPlanSchema = z.object({
  donationId: z.string().cuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  tier: z.enum([
    "NATUREPRENEUR",
    "GREEN_PATRON",
    "EARTH_GUARDIAN",
    "LEGACY_AMBASSADOR",
    "GLOBAL_NATURE_LEADER",
  ]),
  address: z.string().trim().min(5).max(250),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().min(4).max(12),
  occupation: z.string().trim().max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = verifyPlanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
    }

    const isValid = verifyRazorpayPaymentSignature({
      orderId: parsed.data.razorpayOrderId,
      paymentId: parsed.data.razorpayPaymentId,
      signature: parsed.data.razorpaySignature,
    });

    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: parsed.data.donationId },
      include: { payment: true },
    });

    if (
      !donation ||
      donation.userId !== user.id ||
      !donation.payment ||
      donation.payment.razorpayOrderId !== parsed.data.razorpayOrderId
    ) {
      return NextResponse.json({ error: "Membership payment record not found" }, { status: 404 });
    }

    const now = new Date();
    const receiptNumber = `AYK-RCPT-${now.getFullYear()}-${donation.referenceCode.slice(-6)}`;
    const memberCode = `AYK-MEM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const cardNumber = `AYK-CARD-${now.getFullYear()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const result = await withDbRetry(() =>
      prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: donation.payment!.id },
        data: {
          razorpayPaymentId: parsed.data.razorpayPaymentId,
          razorpaySignature: parsed.data.razorpaySignature,
          status: "CAPTURED",
          verifiedAt: now,
        },
      });

      await tx.donation.update({
        where: { id: donation.id },
        data: {
          status: "VERIFIED",
          transactionId: parsed.data.razorpayPaymentId,
        },
      });

      const receipt = await tx.receipt.upsert({
        where: { donationId: donation.id },
        update: {},
        create: {
          donationId: donation.id,
          receiptNumber,
          financialYear: getFinancialYear(now),
          issuedAt: now,
        },
      });

      const member = await tx.member.upsert({
        where: { userId: user.id },
        update: {
          address: parsed.data.address,
          city: parsed.data.city,
          state: parsed.data.state,
          pincode: parsed.data.pincode,
          occupation: parsed.data.occupation || null,
          status: "APPROVED",
          joinedAt: now,
        },
        create: {
          userId: user.id,
          memberCode,
          address: parsed.data.address,
          city: parsed.data.city,
          state: parsed.data.state,
          pincode: parsed.data.pincode,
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
          notes: `Activated via online plan payment (₹${Math.round(
            donation.amountInPaise / 100
          ).toLocaleString("en-IN")})`,
        },
      });

      await tx.notification.create({
        data: {
          userId: user.id,
          title: "Membership Activated",
          message: `Your ${parsed.data.tier} membership (${cardNumber}) is now active.`,
          linkUrl: "/member",
        },
      });

      return { receipt, member, membership };
      })
    );

    return NextResponse.json({
      ok: true,
      cardNumber: result.membership.cardNumber,
      receiptNumber: result.receipt.receiptNumber,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Verify membership plan error:", err);
    return NextResponse.json({ error: "Failed to verify membership payment" }, { status: 500 });
  }
}
