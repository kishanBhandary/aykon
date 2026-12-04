import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getFinancialYear, verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { Prisma } from "@prisma/client";

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const signature = request.headers.get("x-razorpay-signature") || "";
  const eventId = request.headers.get("x-razorpay-event-id") || "";
  const rawBody = await request.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const eventType: string = payload.event || "";
    const paymentEntity = payload.payload?.payment?.entity;

    if (!paymentEntity?.order_id) {
      return NextResponse.json({ received: true });
    }

    const orderId: string = paymentEntity.order_id;
    const paymentId: string = paymentEntity.id;

    // Idempotency: if this webhook event was already processed, exit early
    if (eventId) {
      const existingEvent = await prisma.payment.findUnique({
        where: { webhookEventId: eventId },
      });
      if (existingEvent) {
        return NextResponse.json({ received: true, duplicate: true });
      }
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: orderId },
      include: { donation: { include: { receipt: true } } },
    });

    if (!payment) {
      return NextResponse.json({ received: true });
    }

    if (eventType === "payment.captured" && payment.donation.status !== "VERIFIED") {
      if (
        Number(paymentEntity.amount) !== payment.donation.amountInPaise ||
        String(paymentEntity.currency || "").toUpperCase() !== payment.donation.currency.toUpperCase()
      ) {
        return NextResponse.json(
          { error: "Webhook amount or currency mismatch" },
          { status: 400 }
        );
      }

      const now = new Date();
      const receiptNumber = `AYK-RCPT-${now.getFullYear()}-${payment.donation.referenceCode.slice(-6)}`;

      await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            razorpayPaymentId: paymentId,
            webhookEventId: eventId || undefined,
            status: "CAPTURED",
            method: paymentEntity.method || null,
            rawPayload: payload as Prisma.InputJsonValue,
            verifiedAt: now,
          },
        });

        await tx.donation.update({
          where: { id: payment.donationId },
          data: { status: "VERIFIED" },
        });

        if (payment.donation.projectId) {
          await tx.project.update({
            where: { id: payment.donation.projectId },
            data: {
              raisedAmount: { increment: Math.round(payment.donation.amountInPaise / 100) },
            },
          });
        }

        await tx.receipt.upsert({
          where: { donationId: payment.donationId },
          update: {},
          create: {
            donationId: payment.donationId,
            receiptNumber,
            financialYear: getFinancialYear(now),
            issuedAt: now,
          },
        });
      });
    } else if (eventType === "payment.failed" && payment.donation.status === "PENDING") {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            razorpayPaymentId: paymentId,
            webhookEventId: eventId || undefined,
            status: "FAILED",
            rawPayload: payload as Prisma.InputJsonValue,
          },
        }),
        prisma.donation.update({
          where: { id: payment.donationId },
          data: { status: "FAILED" },
        }),
      ]);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
