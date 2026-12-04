import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  getRazorpayClient,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";

const PLAN_MIN_INR = {
  NATUREPRENEUR: 1000,
  GREEN_PATRON: 10000,
  EARTH_GUARDIAN: 100000,
  LEGACY_AMBASSADOR: 1000000,
  GLOBAL_NATURE_LEADER: 10000000,
} as const;

const checkoutSchema = z.object({
  tier: z.enum([
    "NATUREPRENEUR",
    "GREEN_PATRON",
    "EARTH_GUARDIAN",
    "LEGACY_AMBASSADOR",
    "GLOBAL_NATURE_LEADER",
  ]),
  amountInr: z.number().int().min(1000),
  address: z.string().trim().min(5, "Address is required").max(250),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z.string().trim().min(4, "Pincode is required").max(12),
  occupation: z.string().trim().max(100).optional(),
  paymentMethod: z.enum(["RAZORPAY", "CASH"]).default("RAZORPAY"),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid membership plan details" },
        { status: 400 }
      );
    }

    const minRequired = PLAN_MIN_INR[parsed.data.tier];
    if (parsed.data.amountInr < minRequired) {
      return NextResponse.json(
        {
          error: `Minimum amount for ${parsed.data.tier} plan is ₹${minRequired.toLocaleString("en-IN")}.`,
        },
        { status: 400 }
      );
    }

    const amountInPaise = parsed.data.amountInr * 100;
    const referenceCode = `AYK-MEMPAY-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    if (parsed.data.paymentMethod === "CASH") {
      const generatedMemberCode = `AYK-MEM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      const result = await prisma.$transaction(async (tx) => {
        const donation = await tx.donation.create({
          data: {
            userId: user.id,
            donorName: user.fullName,
            donorEmail: user.email,
            donorPhone: user.phone || null,
            amountInPaise,
            currency: "INR",
            purpose: `Membership Plan (${parsed.data.tier})`,
            paymentType: "Cash in Hand (Pending)",
            status: "PENDING",
            referenceCode,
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
            adminRemarks: `Payment Pending (Cash) • Ref: ${referenceCode}`,
          },
          create: {
            userId: user.id,
            memberCode: generatedMemberCode,
            address: parsed.data.address,
            city: parsed.data.city,
            state: parsed.data.state,
            pincode: parsed.data.pincode,
            occupation: parsed.data.occupation || null,
            status: "PENDING",
            adminRemarks: `Payment Pending (Cash) • Ref: ${referenceCode}`,
          },
        });

        const membership = await tx.membership.create({
          data: {
            memberId: member.id,
            tier: parsed.data.tier,
            status: "PENDING",
            notes: `Pay Later (Cash) • ₹${parsed.data.amountInr.toLocaleString("en-IN")} • Ref: ${referenceCode}`,
          },
        });

        return { donation, membership };
      });

      return NextResponse.json({
        paymentMethod: "CASH",
        donationId: result.donation.id,
        membershipId: result.membership.id,
        referenceCode,
      });
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json({ error: "Payment gateway is not configured." }, { status: 500 });
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: referenceCode,
      notes: {
        type: "MEMBERSHIP_PLAN",
        tier: parsed.data.tier,
        userId: user.id,
      },
    });

    const donation = await prisma.donation.create({
      data: {
        userId: user.id,
        donorName: user.fullName,
        donorEmail: user.email,
        donorPhone: user.phone || null,
        amountInPaise,
        currency: "INR",
        purpose: `Membership Plan (${parsed.data.tier})`,
        paymentType: "Online",
        status: "PENDING",
        referenceCode,
        payment: {
          create: {
            razorpayOrderId: order.id,
            status: "CREATED",
          },
        },
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amountInPaise,
      currency: "INR",
      keyId: getRazorpayPublicKeyId(),
      donationId: donation.id,
      referenceCode,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Member checkout error:", err);
    return NextResponse.json({ error: "Unable to initiate membership payment" }, { status: 500 });
  }
}
