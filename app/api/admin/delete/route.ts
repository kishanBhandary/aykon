import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const deleteSchema = z.object({
  type: z.enum([
    "PHOTO",
    "EVENT",
    "EVENT_REGISTRATION",
    "CAMPAIGN",
    "PROJECT",
    "DONATION",
    "DONOR",
    "MEMBER",
    "MEMBERSHIP",
    "VOLUNTEER",
    "WOMEN_CASE",
    "COURSE",
    "ANNOUNCEMENT",
    "CONTACT_MESSAGE",
  ]),
  id: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid delete request" }, { status: 400 });
    }

    const { type, id } = parsed.data;

    switch (type) {
      case "PHOTO":
        await prisma.gallery.delete({ where: { id } });
        break;
      case "EVENT":
        await prisma.event.delete({ where: { id } });
        break;
      case "EVENT_REGISTRATION":
        await prisma.eventRegistration.delete({ where: { id } });
        break;
      case "CAMPAIGN":
        await prisma.campaign.delete({ where: { id } });
        break;
      case "PROJECT":
        await prisma.project.delete({ where: { id } });
        break;
      case "DONATION":
        await prisma.donation.delete({ where: { id } });
        break;
      case "MEMBER":
        await prisma.member.delete({ where: { id } });
        break;
      case "MEMBERSHIP":
        await prisma.membership.delete({ where: { id } });
        break;
      case "VOLUNTEER":
        await prisma.volunteer.delete({ where: { id } });
        break;
      case "WOMEN_CASE":
        await prisma.womenSafetyCase.delete({ where: { id } });
        break;
      case "COURSE":
        await prisma.course.delete({ where: { id } });
        break;
      case "ANNOUNCEMENT":
        await prisma.announcement.delete({ where: { id } });
        break;
      case "CONTACT_MESSAGE":
        await prisma.contactMessage.delete({ where: { id } });
        break;
      case "DONOR": {
        if (id === admin.id) {
          return NextResponse.json(
            { error: "Cannot delete your own admin account." },
            { status: 400 }
          );
        }
        const target = await prisma.user.findUnique({
          where: { id },
          select: { role: true },
        });
        if (!target) {
          return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
        if (target.role === UserRole.ADMIN) {
          return NextResponse.json(
            { error: "Admin accounts cannot be deleted here." },
            { status: 403 }
          );
        }
        await prisma.user.delete({ where: { id } });
        break;
      }
    }

    await logAudit({
      actorId: admin.id,
      action: `ADMIN_DELETED_${type}`,
      entityType: type,
      entityId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin delete error:", err);
    return NextResponse.json({ error: "Failed to delete record" }, { status: 500 });
  }
}
