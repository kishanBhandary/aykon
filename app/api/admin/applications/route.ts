import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";
import { getFinancialYear } from "@/lib/razorpay";

const decisionSchema = z.object({
  kind: z.enum(["MEMBERSHIP", "VOLUNTEER"]),
  id: z.string().cuid(),
  status: z.enum(["APPROVED", "REJECTED", "INFO_REQUESTED", "SUSPENDED"]),
  remarks: z.string().trim().max(500).optional(),
  issueCertificate: z.boolean().optional(),
  addHours: z.number().int().min(0).max(1000).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = decisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid application decision" }, { status: 400 });
    }

    if (parsed.data.kind === "MEMBERSHIP") {
      const membership = await prisma.membership.findUnique({
        where: { id: parsed.data.id },
        include: { member: true },
      });
      if (!membership) {
        return NextResponse.json({ error: "Membership not found" }, { status: 404 });
      }

      const cardNumber =
        parsed.data.status === "APPROVED"
          ? membership.cardNumber ||
            `AYK-CARD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
          : membership.cardNumber;

      const refMatch = membership.notes?.match(/Ref:\s*(AYK-MEMPAY-[A-Z0-9-]+)/);

      const otherApprovedCount =
        parsed.data.status === "REJECTED"
          ? await prisma.membership.count({
              where: {
                memberId: membership.memberId,
                id: { not: membership.id },
                status: "APPROVED",
              },
            })
          : 0;

      const updatedNotes =
        parsed.data.status === "APPROVED" && membership.notes
          ? membership.notes.replace(/Pay Later \(Cash\)/gi, "Cash in Hand")
          : membership.notes;

      await prisma.$transaction(async (tx) => {
        await tx.membership.update({
          where: { id: membership.id },
          data: {
            status: parsed.data.status,
            cardNumber: parsed.data.status === "REJECTED" ? null : cardNumber,
            notes: updatedNotes,
            startDate: parsed.data.status === "APPROVED" ? new Date() : membership.startDate,
            reviewedBy: admin.id,
            reviewedAt: new Date(),
          },
        });

        if (!(parsed.data.status === "REJECTED" && otherApprovedCount > 0)) {
          await tx.member.update({
            where: { id: membership.memberId },
            data: {
              status: parsed.data.status,
              adminRemarks: parsed.data.remarks || null,
              joinedAt: parsed.data.status === "APPROVED" ? new Date() : membership.member.joinedAt,
            },
          });
        }

        await tx.notification.create({
          data: {
            userId: membership.member.userId,
            audience: "USER",
            title: `Membership Application: ${parsed.data.status}`,
            message:
              parsed.data.remarks ||
              `Your membership status has been updated to ${parsed.data.status}.`,
            linkUrl: "/member",
          },
        });

        if (refMatch?.[1]) {
          const linkedDonation = await tx.donation.findUnique({
            where: { referenceCode: refMatch[1] },
          });
          if (linkedDonation) {
            if (parsed.data.status === "APPROVED" && linkedDonation.status === "PENDING") {
              const now = new Date();
              await tx.donation.update({
                where: { id: linkedDonation.id },
                data: {
                  status: "VERIFIED",
                  paymentType: "Cash in Hand",
                  transactionId: linkedDonation.referenceCode,
                },
              });
              await tx.receipt.upsert({
                where: { donationId: linkedDonation.id },
                update: {},
                create: {
                  donationId: linkedDonation.id,
                  receiptNumber: `AYK-RCPT-${now.getFullYear()}-${linkedDonation.referenceCode.slice(-6)}`,
                  financialYear: getFinancialYear(now),
                  issuedAt: now,
                },
              });
            } else if (parsed.data.status === "REJECTED" && linkedDonation.status !== "FAILED") {
              await tx.donation.update({
                where: { id: linkedDonation.id },
                data: { status: "FAILED" },
              });
            }
          }
        }
      });
    } else {
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: parsed.data.id },
      });
      if (!volunteer) {
        return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
      }

      const certCode =
        parsed.data.issueCertificate && parsed.data.status === "APPROVED"
          ? volunteer.certificateCode ||
            `AYK-VCERT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
          : volunteer.certificateCode;

      await prisma.$transaction([
        prisma.volunteer.update({
          where: { id: volunteer.id },
          data: {
            status: parsed.data.status,
            adminRemarks: parsed.data.remarks || null,
            approvedAt: parsed.data.status === "APPROVED" ? new Date() : volunteer.approvedAt,
            totalHours: parsed.data.addHours
              ? volunteer.totalHours + parsed.data.addHours
              : volunteer.totalHours,
            certificateReady: parsed.data.issueCertificate ? true : volunteer.certificateReady,
            certificateCode: certCode,
          },
        }),
        prisma.notification.create({
          data: {
            userId: volunteer.userId,
            audience: "USER",
            title: `Volunteer Application: ${parsed.data.status}`,
            message:
              parsed.data.remarks ||
              `Your volunteer status has been updated to ${parsed.data.status}.`,
            linkUrl: "/volunteer/dashboard",
          },
        }),
      ]);
    }

    await logAudit({
      actorId: admin.id,
      action: `${parsed.data.kind}_${parsed.data.status}`,
      entityType: parsed.data.kind,
      entityId: parsed.data.id,
      metadata: { remarks: parsed.data.remarks },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to process decision" }, { status: 500 });
  }
}
