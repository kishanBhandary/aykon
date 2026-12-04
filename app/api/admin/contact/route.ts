import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const updateContactSchema = z.object({
  id: z.string().cuid(),
  isResolved: z.boolean(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = updateContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid contact update payload" }, { status: 400 });
    }

    const updated = await prisma.contactMessage.update({
      where: { id: parsed.data.id },
      data: { isResolved: parsed.data.isResolved },
    });

    await logAudit({
      actorId: admin.id,
      action: parsed.data.isResolved ? "ADMIN_CONTACT_RESOLVED" : "ADMIN_CONTACT_REOPENED",
      entityType: "ContactMessage",
      entityId: updated.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, message: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin contact update error:", err);
    return NextResponse.json({ error: "Failed to update contact message" }, { status: 500 });
  }
}
