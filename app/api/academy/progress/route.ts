import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const progressSchema = z.object({
  courseId: z.string().cuid(),
  materialId: z.string().cuid(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = progressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const [enrollment, material, materialsCount] = await Promise.all([
      prisma.enrollment.findUnique({
        where: {
          courseId_userId: {
            courseId: parsed.data.courseId,
            userId: user.id,
          },
        },
      }),
      prisma.courseMaterial.findFirst({
        where: {
          id: parsed.data.materialId,
          courseId: parsed.data.courseId,
        },
        select: { id: true },
      }),
      prisma.courseMaterial.count({
        where: { courseId: parsed.data.courseId },
      }),
    ]);

    if (!enrollment) {
      return NextResponse.json({ error: "Not enrolled in this course" }, { status: 404 });
    }
    if (!material) {
      return NextResponse.json({ error: "Lesson does not belong to this course" }, { status: 404 });
    }

    const completedSet = new Set(enrollment.completedMaterials);
    completedSet.add(parsed.data.materialId);
    const completedMaterials = Array.from(completedSet);
    const progressPercent =
      materialsCount > 0
        ? Math.min(100, Math.round((completedMaterials.length / materialsCount) * 100))
        : 100;

    const isComplete = progressPercent >= 100;
    const certificateCode =
      enrollment.certificateCode ||
      (isComplete
        ? `AYK-ACAD-${Date.now().toString(36).toUpperCase()}-${crypto
            .randomBytes(2)
            .toString("hex")
            .toUpperCase()}`
        : null);

    const updated = await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        completedMaterials,
        progressPercent,
        completedAt: isComplete ? enrollment.completedAt || new Date() : null,
        certificateCode,
      },
    });

    return NextResponse.json({ ok: true, enrollment: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}
