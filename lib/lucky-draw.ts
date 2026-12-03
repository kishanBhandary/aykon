import crypto from "crypto";
import { Prisma } from "@prisma/client";

/**
 * Idempotently issues a unique LuckyDrawTicket for a verified donation
 * if an authorized, legally-reviewed LuckyDraw is enabled and either:
 *  - the donation purpose is a Lucky Draw Ticket purchase, OR
 *  - autoIssueOnTreeDonation is enabled and the donation supports a tree/plantation project.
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
): Promise<string | null> {
  const existing = await tx.luckyDrawTicket.findUnique({
    where: { donationId: donation.id },
  });
  if (existing) {
    return existing.ticketNumber;
  }

  const activeDraw = await tx.luckyDraw.findFirst({
    where: { isEnabled: true, legalReviewChecked: true },
    orderBy: { createdAt: "desc" },
  });
  if (!activeDraw) {
    return null;
  }

  const purposeLower = donation.purpose.toLowerCase();
  const isTicketPurchase = purposeLower.includes("lucky draw") || purposeLower.includes("ticket");
  const isTreeDonation =
    Boolean(donation.projectId) ||
    purposeLower.includes("tree") ||
    purposeLower.includes("plantation");

  if (!isTicketPurchase && !(activeDraw.autoIssueOnTreeDonation && isTreeDonation)) {
    return null;
  }

  const ticketNumber = `AYK-LKY-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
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
      sourceType: isTicketPurchase ? "TICKET_PURCHASE" : "TREE_DONATION",
      amountInPaise: donation.amountInPaise,
    },
  });

  return ticket.ticketNumber;
}
