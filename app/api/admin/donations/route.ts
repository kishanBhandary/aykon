import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getFinancialYear } from "@/lib/razorpay";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const manualDonationSchema = z.object({
  donorName: z.string().trim().min(2, "Donor name is required").max(120),
  donorEmail: z.string().trim().email("Valid donor email is required"),
  donorPhone: z.string().trim().max(20).optional(),
  amountInr: z.number().int().min(1, "Amount must be at least ₹1"),
  purpose: z.string().trim().min(2, "Purpose / cause is required").max(120),
  projectId: z.string().trim().optional(),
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
    const parsed = manualDonationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donation details" },
        { status: 400 }
      );
    }

    const now = new Date();
    const normalizedEmail = parsed.data.donorEmail.toLowerCase();
    const referenceCode = `AYK-DON-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;
    const receiptNumber = `AYK-REC-${now.getFullYear()}-${referenceCode.slice(-6)}`;

    const result = await prisma.$transaction(async (tx) => {
      let user = await tx.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (!user) {
        user = await tx.user.create({
          data: {
            supabaseId: `manual_${crypto.randomUUID()}`,
            email: normalizedEmail,
            fullName: parsed.data.donorName,
            phone: parsed.data.donorPhone || null,
            role: UserRole.MEMBER,
          },
        });
      }

      const donation = await tx.donation.create({
        data: {
          userId: user.id,
          projectId: parsed.data.projectId || null,
          donorName: parsed.data.donorName,
          donorEmail: normalizedEmail,
          donorPhone: parsed.data.donorPhone || null,
          amountInPaise: parsed.data.amountInr * 100,
          currency: "INR",
          purpose: parsed.data.purpose,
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

      if (parsed.data.projectId) {
        await tx.project.update({
          where: { id: parsed.data.projectId },
          data: {
            raisedAmount: { increment: parsed.data.amountInr },
          },
        });
      }

      return { donation, receiptNumber };
    });

    await logAudit({
      actorId: admin.id,
      action: "ADMIN_MANUAL_DONATION_ADDED",
      entityType: "Donation",
      entityId: result.donation.id,
      metadata: {
        receiptNumber: result.receiptNumber,
        paymentType: parsed.data.paymentType,
        amountInr: parsed.data.amountInr,
      },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json(
      { ok: true, donationId: result.donation.id, receiptNumber: result.receiptNumber },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin manual donation error:", err);
    return NextResponse.json({ error: "Failed to add donation" }, { status: 500 });
  }
}

const verifyManualSchema = z.object({
  donationId: z.string().cuid(),
  transactionId: z.string().trim().max(100).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = verifyManualSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid donation verification payload" }, { status: 400 });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: parsed.data.donationId },
      include: { receipt: true, luckyDrawTicket: true },
    });

    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    const now = new Date();
    const receiptNumber =
      donation.receipt?.receiptNumber ||
      `AYK-REC-${now.getFullYear()}-${donation.referenceCode.slice(-6)}`;

    const result = await prisma.$transaction(async (tx) => {
      if (donation.status !== "VERIFIED") {
        await tx.donation.update({
          where: { id: donation.id },
          data: {
            status: "VERIFIED",
            transactionId: parsed.data.transactionId || donation.transactionId || donation.referenceCode,
          },
        });

        if (donation.projectId) {
          await tx.project.update({
            where: { id: donation.projectId },
            data: {
              raisedAmount: { increment: Math.round(donation.amountInPaise / 100) },
            },
          });
        }
      }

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

      return { receipt };
    });

    await logAudit({
      actorId: admin.id,
      action: "ADMIN_DONATION_VERIFIED",
      entityType: "Donation",
      entityId: donation.id,
      metadata: {
        receiptNumber: result.receipt.receiptNumber,
      },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({
      ok: true,
      receiptNumber: result.receipt.receiptNumber,
      ticketNumber: null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to verify donation" }, { status: 500 });
  }
}
