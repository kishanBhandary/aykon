import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { verifyDonationSchema } from "@/lib/validations/schemas";
import { getFinancialYear, verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { issueLuckyDrawTicketForDonation } from "@/lib/lucky-draw";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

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
        data: { status: "VERIFIED" },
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

      const ticketNumber = await issueLuckyDrawTicketForDonation(tx, donation);

      return { receipt, ticketNumber };
    });

    await sendEmail({
      to: donation.donorEmail,
      subject: `AYKON Foundation Trust (R) — Donation Receipt ${result.receipt.receiptNumber}`,
      html: `<p>Dear ${donation.donorName},</p><p>Thank you for your verified donation of <strong>INR ${(donation.amountInPaise / 100).toLocaleString("en-IN")}</strong> towards <strong>${donation.purpose}</strong>.</p><p>Receipt Number: <strong>${result.receipt.receiptNumber}</strong><br/>Transaction Ref: <strong>${donation.referenceCode}</strong>${result.ticketNumber ? `<br/>Lucky Draw Ticket: <strong>${result.ticketNumber}</strong>` : ""}</p>`,
    });

    return NextResponse.json({
      verified: true,
      donationId: donation.id,
      receiptId: result.receipt.id,
      receiptNumber: result.receipt.receiptNumber,
      ticketNumber: result.ticketNumber,
    });
  } catch (err) {
    console.error("Donation verify error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
