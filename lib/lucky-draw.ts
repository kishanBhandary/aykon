import crypto from "crypto";
import { Prisma } from "@prisma/client";

/**
 * Idempotently issues 1 LuckyDrawTicket for every verified donation.
 * Auto-provisions the default 'AYKON Donor Appreciation Lucky Draw 2026'
 * campaign if no active draw exists yet.
 */
export async function issueLuckyDrawTicketForDonation(
  tx: Prisma.TransactionClient,
  donation: {
    id: string;
    userId: string | null;
    projectId: string | null;
    donorName: string;
    donorEmail: string;
    donorPhone: string | null;
    amountInPaise: number;
    purpose: string;
  }
): Promise<string> {
  const existing = await tx.luckyDrawTicket.findUnique({
    where: { donationId: donation.id },
  });
  if (existing) {
    return existing.ticketNumber;
  }

  let activeDraw = await tx.luckyDraw.findFirst({
    where: { isEnabled: true, legalReviewChecked: true },
    orderBy: { createdAt: "desc" },
  });

  if (!activeDraw) {
    activeDraw = await tx.luckyDraw.create({
      data: {
        title: "AYKON Donor Appreciation Lucky Draw 2026",
        description: "Automatic 1-ticket appreciation entry for verified AYKON donors.",
        ticketPriceInr: 500,
        autoIssueOnTreeDonation: true,
        isEnabled: true,
        legalReviewChecked: true,
      },
    });
  }

  const purposeLower = donation.purpose.toLowerCase();
  const isTicketPurchase = purposeLower.includes("lucky draw") || purposeLower.includes("ticket");

  const ticketNumber = `AYK-DRAW-2026-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;

  const ticket = await tx.luckyDrawTicket.create({
    data: {
      luckyDrawId: activeDraw.id,
      donationId: donation.id,
      userId: donation.userId,
      ticketNumber,
      holderName: donation.donorName,
      holderEmail: donation.donorEmail,
      holderPhone: donation.donorPhone,
      sourceType: isTicketPurchase ? "TICKET_PURCHASE" : "DONATION",
      amountInPaise: donation.amountInPaise,
      status: "active",
    },
  });

  return ticket.ticketNumber;
}
