import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ activeDraw: null, ticket: null });
  }

  const ticketNumber = request.nextUrl.searchParams.get("ticketNumber")?.trim();
  if (ticketNumber) {
    const ticket = await prisma.luckyDrawTicket.findUnique({
      where: { ticketNumber },
      select: {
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
    return NextResponse.json({ ticket });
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
