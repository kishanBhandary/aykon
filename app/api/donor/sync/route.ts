import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const syncSchema = z.object({
  supabaseId: z.string().min(1),
  email: z.string().email(),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().optional(),
  city: z.string().trim().optional(),
  address: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
});

/**
 * Ensures a newly signed-up Supabase donor has a real User + Member record
 * in PostgreSQL immediately (even before email verification completes).
 * Verifies the user ID & email against Supabase Auth Admin API first.
 */
export async function POST(request: NextRequest) {
  try {
    const hasAdminKey = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.SUPABASE_SERVICE_ROLE_KEY &&
        !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase-service-role-key")
    );
    if (!isDatabaseConfigured() || !hasAdminKey) {
      return NextResponse.json({ error: "Service not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = syncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donor details" },
        { status: 400 }
      );
    }

    const adminSupabase = createAdminSupabaseClient();
    const { data: authData, error: authErr } = await adminSupabase.auth.admin.getUserById(
      parsed.data.supabaseId
    );

    if (
      authErr ||
      !authData.user ||
      authData.user.email?.toLowerCase() !== parsed.data.email.toLowerCase()
    ) {
      return NextResponse.json({ error: "Unverified signup user" }, { status: 403 });
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { member: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          supabaseId: parsed.data.supabaseId,
          email: normalizedEmail,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone || null,
          role: UserRole.MEMBER,
        },
        include: { member: true },
      });
    }

    return NextResponse.json({ ok: true, userId: user.id });
  } catch (err) {
    console.error("Donor sync error:", err);
    return NextResponse.json({ error: "Failed to sync donor record" }, { status: 500 });
  }
}
