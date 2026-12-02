import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { generateCertificatePdf } from "@/lib/pdf";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ enrollmentId: string }> }
) {
  try {
    const user = await requireUser(request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { enrollmentId } = await context.params;
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: { course: true, user: true },
    });

    if (!enrollment) {
      return NextResponse.json({ error: "Enrollment not found" }, { status: 404 });
    }

    if (enrollment.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!enrollment.certificateCode || enrollment.progressPercent < 100) {
      return NextResponse.json({ error: "Course not yet completed" }, { status: 400 });
    }

    const pdfBytes = await generateCertificatePdf({
      title: "Certificate of Completion",
      recipientName: enrollment.user.fullName,
      subtitle: `For successfully completing "${enrollment.course.title}" at AYKON Academy`,
      certificateCode: enrollment.certificateCode,
      issuedAt: enrollment.completedAt || new Date(),
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${enrollment.certificateCode}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to generate certificate" }, { status: 500 });
  }
}
