import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { generateDonationReceiptPdf } from "@/lib/pdf";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const refParam = request.nextUrl.searchParams.get("ref");
  const user = await getCurrentUser(request);

  const receipt = await prisma.receipt.findUnique({
    where: { id },
    include: { donation: true },
  });

  if (!receipt || receipt.donation.status !== "VERIFIED") {
    return NextResponse.json({ error: "Verified receipt not found" }, { status: 404 });
  }

  const isOwner = user && receipt.donation.userId === user.id;
  const isAdmin = user && user.role === "ADMIN";
  const hasValidRef = refParam && refParam === receipt.donation.referenceCode;

  if (!isOwner && !isAdmin && !hasValidRef) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const pdfBytes = await generateDonationReceiptPdf({
    receiptNumber: receipt.receiptNumber,
    referenceCode: receipt.donation.referenceCode,
    donorName: receipt.donation.donorName,
    donorEmail: receipt.donation.donorEmail,
    donorPhone: receipt.donation.donorPhone,
    donorPan: receipt.donation.donorPan,
    amountInr: Math.round(receipt.donation.amountInPaise / 100),
    purpose: receipt.donation.purpose,
    issuedAt: receipt.issuedAt,
    financialYear: receipt.financialYear,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${receipt.receiptNumber}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
