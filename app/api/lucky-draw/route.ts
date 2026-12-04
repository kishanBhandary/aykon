import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ activeDraw: null, ticket: null });
  }

  const ticketNumber = request.nextUrl.searchParams.get("ticketNumber")?.trim();
  if (ticketNumber) {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    const ticket = await prisma.luckyDrawTicket.findUnique({
      where: { ticketNumber },
      select: {
        userId: true,
        ticketNumber: true,
        holderName: true,
        sourceType: true,
        isWinner: true,
        issuedAt: true,
        luckyDraw: { select: { title: true, drawDate: true } },
      },
    });
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }
    if (ticket.userId && ticket.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    return NextResponse.json({
      ticket: {
        ticketNumber: ticket.ticketNumber,
        holderName: ticket.holderName,
        sourceType: ticket.sourceType,
        isWinner: ticket.isWinner,
        issuedAt: ticket.issuedAt,
        luckyDraw: ticket.luckyDraw,
      },
    });
  }

  const activeDraw = await prisma.luckyDraw.findFirst({
    where: { isEnabled: true, legalReviewChecked: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      ticketPriceInr: true,
      autoIssueOnTreeDonation: true,
      drawDate: true,
    },
  });

  return NextResponse.json({ activeDraw });
}
