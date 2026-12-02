import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const enrollSchema = z.object({
  courseId: z.string().cuid(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = enrollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid course ID" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: parsed.data.courseId },
    });
    if (!course || !course.isPublished) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const enrollment = await prisma.enrollment.upsert({
      where: {
        courseId_userId: {
          courseId: course.id,
          userId: user.id,
        },
      },
      update: {},
      create: {
        courseId: course.id,
        userId: user.id,
      },
    });

    return NextResponse.json({ ok: true, enrollment });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to enroll" }, { status: 500 });
  }
}
