import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { eventSchema } from "@/lib/validations/schemas";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();

    if (body.action === "CREATE_CAMPAIGN") {
      const campSchema = z.object({
        title: z.string().trim().min(3, "Campaign title is required").max(160),
        slug: z.string().trim().min(3).max(120),
        description: z.string().trim().min(10, "Description must be at least 10 characters").max(4000),
        projectId: z.string().trim().optional().nullable(),
        bannerUrl: z.string().url().optional().nullable(),
        startDate: z.string().optional().nullable(),
      });
      const parsedCamp = campSchema.safeParse(body);
      if (!parsedCamp.success) {
        return NextResponse.json(
          { error: parsedCamp.error.issues[0]?.message || "Invalid campaign details" },
          { status: 400 }
        );
      }

      const campaign = await prisma.campaign.create({
        data: {
          title: parsedCamp.data.title,
          slug: parsedCamp.data.slug,
          description: parsedCamp.data.description,
          projectId: parsedCamp.data.projectId || null,
          bannerUrl: parsedCamp.data.bannerUrl || null,
          startDate: parsedCamp.data.startDate ? new Date(parsedCamp.data.startDate) : null,
          status: "ACTIVE",
          isPublished: true,
        },
      });

      await logAudit({
        actorId: admin.id,
        action: "CAMPAIGN_CREATED",
        entityType: "Campaign",
        entityId: campaign.id,
        ipAddress: getClientIp(request),
      });

      return NextResponse.json({ ok: true, campaign }, { status: 201 });
    }

    if (body.action === "CREATE_LUCKY_DRAW") {
      const ldSchema = z.object({
        title: z.string().trim().min(3),
        description: z.string().trim().optional(),
        legalReviewChecked: z.boolean(),
        isEnabled: z.boolean(),
      });
      const parsed = ldSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid lucky draw configuration" }, { status: 400 });
      }
      if (parsed.data.isEnabled && !parsed.data.legalReviewChecked) {
        return NextResponse.json(
          { error: "Lucky draw cannot be enabled without legal review confirmation." },
          { status: 400 }
        );
      }

      const ld = await prisma.luckyDraw.create({
        data: {
          title: parsed.data.title,
          description: parsed.data.description || null,
          legalReviewChecked: parsed.data.legalReviewChecked,
          isEnabled: parsed.data.isEnabled,
          enabledByAdminId: parsed.data.isEnabled ? admin.id : null,
        },
      });

      await logAudit({
        actorId: admin.id,
        action: "LUCKY_DRAW_CONFIGURED",
        entityType: "LuckyDraw",
        entityId: ld.id,
        ipAddress: getClientIp(request),
      });

      return NextResponse.json({ ok: true, luckyDraw: ld }, { status: 201 });
    }

    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event payload" },
        { status: 400 }
      );
    }

    const event = await prisma.event.create({
      data: {
        ...parsed.data,
        startDate: new Date(parsed.data.startDate),
        endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
      },
    });

    await logAudit({
      actorId: admin.id,
      action: "EVENT_CREATED",
      entityType: "Event",
      entityId: event.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, event }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to process event action" }, { status: 500 });
  }
}

const attendanceSchema = z.object({
  registrationId: z.string().cuid(),
  attendance: z.enum(["REGISTERED", "PRESENT", "ABSENT", "CANCELLED"]),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = attendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid attendance update" }, { status: 400 });
    }

    const updated = await prisma.eventRegistration.update({
      where: { id: parsed.data.registrationId },
      data: { attendance: parsed.data.attendance },
    });

    await logAudit({
      actorId: admin.id,
      action: "ATTENDANCE_UPDATED",
      entityType: "EventRegistration",
      entityId: updated.id,
      metadata: { attendance: parsed.data.attendance },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, registration: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update attendance" }, { status: 500 });
  }
}
