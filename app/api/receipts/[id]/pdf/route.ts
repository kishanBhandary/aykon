import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { generateDonationReceiptPdf } from "@/lib/pdf";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser(request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { id } = await context.params;

    const receipt = await prisma.receipt.findUnique({
      where: { id },
      include: { donation: true },
    });

    if (!receipt || receipt.donation.status !== "VERIFIED") {
      return NextResponse.json({ error: "Verified receipt not found" }, { status: 404 });
    }

    const isOwner =
      receipt.donation.userId === user.id ||
      receipt.donation.donorEmail.toLowerCase() === user.email.toLowerCase();
    const isAdmin = user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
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
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to generate receipt" }, { status: 500 });
  }
}
