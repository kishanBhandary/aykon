import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const createAdminSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid admin details" },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existingDb = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existingDb) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const adminSupabase = createAdminSupabaseClient();
    const { data: createdAuth, error: createErr } = await adminSupabase.auth.admin.createUser({
      email: normalizedEmail,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || "",
        accountType: "ADMIN",
      },
    });

    if (createErr || !createdAuth.user) {
      return NextResponse.json(
        { error: createErr?.message || "Failed to create admin auth account" },
        { status: 400 }
      );
    }

    const newAdmin = await prisma.user.create({
      data: {
        supabaseId: createdAuth.user.id,
        email: normalizedEmail,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        role: UserRole.ADMIN,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
      },
    });

    await logAudit({
      actorId: admin.id,
      action: "ADMIN_CREATED",
      entityType: "User",
      entityId: newAdmin.id,
      metadata: { email: newAdmin.email },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, user: newAdmin }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create admin error:", err);
    return NextResponse.json({ error: "Failed to create admin" }, { status: 500 });
  }
}

const updateUserSchema = z.object({
  userId: z.string().cuid(),
  role: z.enum(["ADMIN", "MEMBER", "VOLUNTEER"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid user update payload" }, { status: 400 });
    }

    if (parsed.data.userId === admin.id) {
      if (parsed.data.isActive === false || (parsed.data.role && parsed.data.role !== "ADMIN")) {
        return NextResponse.json(
          { error: "You cannot deactivate or demote your own admin account." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: parsed.data.userId },
      data: {
        ...(parsed.data.role ? { role: parsed.data.role } : {}),
        ...(typeof parsed.data.isActive === "boolean" ? { isActive: parsed.data.isActive } : {}),
      },
    });

    await logAudit({
      actorId: admin.id,
      action: "USER_UPDATED",
      entityType: "User",
      entityId: updated.id,
      metadata: parsed.data,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
