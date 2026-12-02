import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { projectSchema, treePlantationSchema } from "@/lib/validations/schemas";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();

    if (body.recordType === "PLANTATION") {
      const parsed = treePlantationSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid plantation record" },
          { status: 400 }
        );
      }

      const [plantation] = await prisma.$transaction([
        prisma.treePlantation.create({
          data: {
            projectId: parsed.data.projectId,
            location: parsed.data.location,
            plantationDate: new Date(parsed.data.plantationDate),
            treesCount: parsed.data.treesCount,
            species: parsed.data.species,
            notes: parsed.data.notes || null,
            verified: parsed.data.verified,
          },
        }),
        prisma.project.update({
          where: { id: parsed.data.projectId },
          data: {
            treesPlanted: { increment: parsed.data.treesCount },
          },
        }),
      ]);

      await logAudit({
        actorId: admin.id,
        action: "TREE_PLANTATION_LOGGED",
        entityType: "TreePlantation",
        entityId: plantation.id,
        ipAddress: getClientIp(request),
      });

      return NextResponse.json({ ok: true, plantation }, { status: 201 });
    }

    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project payload" },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: parsed.data,
    });

    await logAudit({
      actorId: admin.id,
      action: "PROJECT_CREATED",
      entityType: "Project",
      entityId: project.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create project record" }, { status: 500 });
  }
}
