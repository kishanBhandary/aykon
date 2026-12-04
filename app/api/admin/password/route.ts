import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(128),
  confirmPassword: z.string().min(8),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);

    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password details" },
        { status: 400 }
      );
    }

    if (parsed.data.newPassword !== parsed.data.confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirmation do not match." },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      return NextResponse.json({ error: "Authentication service not configured" }, { status: 503 });
    }

    // Verify the current password before allowing update
    const verifier = createSupabaseClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error: verifyErr } = await verifier.auth.signInWithPassword({
      email: admin.email,
      password: parsed.data.currentPassword,
    });
    if (verifyErr) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const adminSupabase = createAdminSupabaseClient();
    const { error: updateErr } = await adminSupabase.auth.admin.updateUserById(
      admin.supabaseId,
      { password: parsed.data.newPassword }
    );

    if (updateErr) {
      return NextResponse.json(
        { error: updateErr.message || "Unable to update password" },
        { status: 400 }
      );
    }

    await logAudit({
      actorId: admin.id,
      action: "ADMIN_PASSWORD_CHANGED",
      entityType: "User",
      entityId: admin.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Change admin password error:", err);
    return NextResponse.json({ error: "Failed to update password" }, { status: 500 });
  }
}
