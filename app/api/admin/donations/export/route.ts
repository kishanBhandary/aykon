import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const donations = await prisma.donation.findMany({
      include: { receipt: true, project: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    });

    const header = [
      "Reference",
      "Donor Name",
      "Donor Email",
      "Amount INR",
      "Purpose",
      "Project",
      "Status",
      "Receipt Number",
      "Date",
    ].join(",");

    const rows = donations.map((d) =>
      [
        d.referenceCode,
        `"${d.donorName.replace(/"/g, '""')}"`,
        d.donorEmail,
        Math.round(d.amountInPaise / 100),
        `"${d.purpose.replace(/"/g, '""')}"`,
        `"${(d.project?.title || "General").replace(/"/g, '""')}"`,
        d.status,
        d.receipt?.receiptNumber || "",
        d.createdAt.toISOString(),
      ].join(",")
    );

    const csv = [header, ...rows].join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="aykon-donations-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to export donations" }, { status: 500 });
  }
}
