import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { generateCertificatePdf } from "@/lib/pdf";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const volunteer = await prisma.volunteer.findUnique({
      where: { userId: user.id },
    });

    if (!volunteer || volunteer.status !== "APPROVED" || !volunteer.certificateReady || !volunteer.certificateCode) {
      return NextResponse.json(
        { error: "Volunteer certificate is not yet issued by administration." },
        { status: 400 }
      );
    }

    const pdfBytes = await generateCertificatePdf({
      title: "Certificate of Volunteer Service",
      recipientName: user.fullName,
      subtitle: `In recognition of ${volunteer.totalHours} hours of dedicated service with AYKON Foundation Trust (R)`,
      certificateCode: volunteer.certificateCode,
      issuedAt: volunteer.approvedAt || new Date(),
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${volunteer.certificateCode}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to generate certificate" }, { status: 500 });
  }
}
