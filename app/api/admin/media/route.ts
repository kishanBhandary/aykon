import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { gallerySchema } from "@/lib/validations/schemas";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const impactReportSchema = z.object({
  kind: z.literal("REPORT"),
  title: z.string().trim().min(3).max(160),
  year: z.string().trim().min(4).max(12),
  summary: z.string().trim().min(10).max(2000),
  fileUrl: z.string().url(),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();

    if (body.kind === "REPORT") {
      const parsed = impactReportSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid impact report payload" }, { status: 400 });
      }
      const report = await prisma.impactReport.create({
        data: {
          title: parsed.data.title,
          year: parsed.data.year,
          summary: parsed.data.summary,
          fileUrl: parsed.data.fileUrl,
        },
      });
      await logAudit({
        actorId: admin.id,
        action: "IMPACT_REPORT_PUBLISHED",
        entityType: "ImpactReport",
        entityId: report.id,
        ipAddress: getClientIp(request),
      });
      return NextResponse.json({ ok: true, report }, { status: 201 });
    }

    const parsed = gallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid gallery item" },
        { status: 400 }
      );
    }

    const item = await prisma.gallery.create({ data: parsed.data });

    await logAudit({
      actorId: admin.id,
      action: "GALLERY_ITEM_ADDED",
      entityType: "Gallery",
      entityId: item.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save media item" }, { status: 500 });
  }
}

const galleryUpdateSchema = z.object({
  id: z.string().cuid(),
  title: z.string().trim().min(2, "Title is required").max(160),
  category: z.string().trim().min(2, "Category is required").max(80),
  caption: z.string().trim().max(500).nullable().optional(),
  mediaUrl: z.string().url("Valid media URL is required").optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = galleryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid media update payload" },
        { status: 400 }
      );
    }

    const updated = await prisma.gallery.update({
      where: { id: parsed.data.id },
      data: {
        title: parsed.data.title,
        category: parsed.data.category,
        caption: parsed.data.caption ?? null,
        ...(parsed.data.mediaUrl ? { mediaUrl: parsed.data.mediaUrl } : {}),
      },
    });

    await logAudit({
      actorId: admin.id,
      action: "GALLERY_ITEM_UPDATED",
      entityType: "Gallery",
      entityId: updated.id,
      metadata: { title: updated.title },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, item: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update media item" }, { status: 500 });
  }
}
