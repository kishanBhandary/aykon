import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const cancelPlanSchema = z.object({
  donationId: z.string().cuid(),
  reason: z.string().trim().max(200).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole([UserRole.MEMBER, UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = cancelPlanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cancellation payload" }, { status: 400 });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: parsed.data.donationId },
      include: { payment: true },
    });

    if (!donation || donation.userId !== user.id) {
      return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
    }

    if (donation.status === "PENDING") {
      const reasonText = parsed.data.reason || "Payment cancelled by user";
      await prisma.$transaction(async (tx) => {
        await tx.donation.update({
          where: { id: donation.id },
          data: {
            status: "FAILED",
            transactionId: reasonText,
          },
        });

        if (donation.payment) {
          await tx.payment.update({
            where: { id: donation.payment.id },
            data: { status: "FAILED" },
          });
        }

        await tx.membership.updateMany({
          where: {
            status: "PENDING",
            notes: { contains: donation.referenceCode },
          },
          data: {
            status: "REJECTED",
            notes: `${reasonText} • Ref: ${donation.referenceCode}`,
          },
        });
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Cancel membership plan error:", err);
    return NextResponse.json({ error: "Failed to record cancellation" }, { status: 500 });
  }
}
