import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { courseSchema } from "@/lib/validations/schemas";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const materialSchema = z.object({
  kind: z.literal("MATERIAL"),
  courseId: z.string().cuid(),
  title: z.string().trim().min(2).max(160),
  type: z.enum(["VIDEO", "PDF", "ARTICLE", "SLIDES"]).default("VIDEO"),
  contentUrl: z.string().url(),
  sortOrder: z.number().int().min(0).default(0),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();

    if (body.kind === "MATERIAL") {
      const parsed = materialSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid course material" }, { status: 400 });
      }
      const material = await prisma.courseMaterial.create({
        data: {
          courseId: parsed.data.courseId,
          title: parsed.data.title,
          type: parsed.data.type,
          contentUrl: parsed.data.contentUrl,
          sortOrder: parsed.data.sortOrder,
        },
      });
      await logAudit({
        actorId: admin.id,
        action: "COURSE_MATERIAL_ADDED",
        entityType: "CourseMaterial",
        entityId: material.id,
        ipAddress: getClientIp(request),
      });
      return NextResponse.json({ ok: true, material }, { status: 201 });
    }

    const parsed = courseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid course payload" },
        { status: 400 }
      );
    }

    const course = await prisma.course.create({ data: parsed.data });

    await logAudit({
      actorId: admin.id,
      action: "COURSE_CREATED",
      entityType: "Course",
      entityId: course.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, course }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save academy item" }, { status: 500 });
  }
}
