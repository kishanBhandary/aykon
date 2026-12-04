import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { verifyDonationSchema } from "@/lib/validations/schemas";
import { getFinancialYear, verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { escapeHtml, sendEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`donate-verify:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = verifyDonationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Missing or invalid verification fields" }, { status: 400 });
    }

    const isValid = verifyRazorpayPaymentSignature({
      orderId: parsed.data.razorpayOrderId,
      paymentId: parsed.data.razorpayPaymentId,
      signature: parsed.data.razorpaySignature,
    });

    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    if (!isDatabaseConfigured() || !parsed.data.donationId) {
      return NextResponse.json({
        verified: true,
        donationId: null,
        receiptId: null,
        receiptNumber: `AYK-TEST-${parsed.data.razorpayPaymentId.slice(-6).toUpperCase()}`,
      });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: parsed.data.donationId },
      include: { payment: true, receipt: true, luckyDrawTicket: true },
    });

    if (!donation || !donation.payment || donation.payment.razorpayOrderId !== parsed.data.razorpayOrderId) {
      return NextResponse.json({ error: "Donation record not found" }, { status: 404 });
    }

    if (donation.userId) {
      const currentUser = await getCurrentUser(request);
      if (!currentUser || (currentUser.id !== donation.userId && currentUser.role !== "ADMIN")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    if (donation.status === "VERIFIED" && donation.receipt) {
      return NextResponse.json({
        verified: true,
        donationId: donation.id,
        receiptId: donation.receipt.id,
        receiptNumber: donation.receipt.receiptNumber,
        ticketNumber: donation.luckyDrawTicket?.ticketNumber ?? null,
      });
    }

    const now = new Date();
    const receiptNumber = `AYK-RCPT-${now.getFullYear()}-${donation.referenceCode.slice(-6)}`;

    const result = await prisma.$transaction(async (tx) => {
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

      if (donation.projectId) {
        await tx.project.update({
          where: { id: donation.projectId },
          data: {
            raisedAmount: { increment: Math.round(donation.amountInPaise / 100) },
          },
        });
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

    await sendEmail({
      to: donation.donorEmail,
      subject: `AYKON Foundation Trust (R) — Donation Receipt ${result.receipt.receiptNumber}`,
      html: `<p>Dear ${escapeHtml(donation.donorName)},</p><p>Thank you for your verified donation of <strong>INR ${(donation.amountInPaise / 100).toLocaleString("en-IN")}</strong> towards <strong>${escapeHtml(donation.purpose)}</strong>.</p><p>Receipt Number: <strong>${escapeHtml(result.receipt.receiptNumber)}</strong><br/>Transaction Ref: <strong>${escapeHtml(donation.referenceCode)}</strong></p>`,
    });

    return NextResponse.json({
      verified: true,
      donationId: donation.id,
      receiptId: result.receipt.id,
      receiptNumber: result.receipt.receiptNumber,
      ticketNumber: null,
    });
  } catch (err) {
    console.error("Donation verify error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
