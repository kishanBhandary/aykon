import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { announcementSchema } from "@/lib/validations/schemas";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid announcement" },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.create({
      data: {
        authorId: admin.id,
        title: parsed.data.title,
        titleKn: parsed.data.titleKn || null,
        body: parsed.data.body,
        bodyKn: parsed.data.bodyKn || null,
        audience: parsed.data.audience,
      },
    });

    if (parsed.data.sendInAppNotification) {
      await prisma.notification.create({
        data: {
          audience: parsed.data.audience,
          title: parsed.data.title,
          message: parsed.data.body,
          linkUrl: "/media/reports#announcements",
        },
      });
    }

    await logAudit({
      actorId: admin.id,
      action: "ANNOUNCEMENT_PUBLISHED",
      entityType: "Announcement",
      entityId: announcement.id,
      metadata: { audience: parsed.data.audience },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, announcement }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to publish announcement" }, { status: 500 });
  }
}
