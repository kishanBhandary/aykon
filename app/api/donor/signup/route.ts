import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const donorSignupSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(20),
  city: z.string().trim().min(2, "City is required").max(80),
  address: z.string().trim().max(300).optional(),
  pincode: z.string().trim().max(12).optional(),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

/**
 * Registers a new Donor (MEMBER) account without sending a confirmation email,
 * creates the User + Member record in PostgreSQL, and allows immediate sign-in
 * into /donor/dashboard.
 */
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`donor-signup:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = donorSignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details" },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const adminSupabase = createAdminSupabaseClient();

    const { data: createdAuth, error: createErr } = await adminSupabase.auth.admin.createUser({
      email: normalizedEmail,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        city: parsed.data.city,
        address: parsed.data.address || "",
        pincode: parsed.data.pincode || "",
        accountType: "DONOR",
      },
    });

    if (createErr || !createdAuth.user) {
      const msg = createErr?.message || "Unable to create donor account";
      if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("registered")) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please use Donor Login." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const supabaseId = createdAuth.user.id;

    let dbUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { member: true },
    });

    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          supabaseId,
          email: normalizedEmail,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          role: UserRole.MEMBER,
        },
        include: { member: true },
      });
    } else {
      dbUser = await prisma.user.update({
        where: { id: dbUser.id },
        data: {
          supabaseId,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
        },
        include: { member: true },
      });
    }

    return NextResponse.json({ ok: true, userId: dbUser.id }, { status: 201 });
  } catch (err) {
    console.error("Donor signup error:", err);
    return NextResponse.json({ error: "Failed to create donor account" }, { status: 500 });
  }
}
