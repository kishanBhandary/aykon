import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const updateCaseSchema = z.object({
  id: z.string().cuid(),
  status: z.enum(["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  adminNotes: z.string().trim().max(2000).optional(),
  assignedTo: z.string().trim().max(120).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = updateCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid case update" }, { status: 400 });
    }

    const updated = await prisma.womenSafetyCase.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes } : {}),
        ...(parsed.data.assignedTo !== undefined ? { assignedTo: parsed.data.assignedTo } : {}),
      },
    });

    await logAudit({
      actorId: admin.id,
      action: `WOMEN_SAFETY_${parsed.data.status}`,
      entityType: "WomenSafetyCase",
      entityId: updated.id,
      metadata: { caseCode: updated.caseCode, status: parsed.data.status },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, caseRecord: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update safety case" }, { status: 500 });
  }
}
