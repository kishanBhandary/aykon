import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const portalSignupSchema = z.object({
  accountType: z.enum(["MEMBER", "VOLUNTEER"]),
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(20),
  city: z.string().trim().max(80).optional(),
  address: z.string().trim().max(300).optional(),
  pincode: z.string().trim().max(12).optional(),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`portal-signup:${ip}`, 10, 60_000);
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
    const parsed = portalSignupSchema.safeParse(body);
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
        city: parsed.data.city || "",
        address: parsed.data.address || "",
        pincode: parsed.data.pincode || "",
        accountType: parsed.data.accountType,
      },
    });

    if (createErr || !createdAuth.user) {
      const msg = createErr?.message || "Unable to create account";
      if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("registered")) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in instead." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const supabaseId = createdAuth.user.id;
    const role =
      parsed.data.accountType === "VOLUNTEER" ? UserRole.VOLUNTEER : UserRole.MEMBER;

    let dbUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { member: true, volunteer: true },
    });

    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          supabaseId,
          email: normalizedEmail,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          role,
          ...(role === UserRole.MEMBER
            ? {
                member: {
                  create: {
                    memberCode: `AYK-MEM-${supabaseId.slice(0, 6).toUpperCase()}`,
                    city: parsed.data.city || null,
                    address: parsed.data.address || null,
                    pincode: parsed.data.pincode || null,
                    status: "PENDING",
                  },
                },
              }
            : {
                volunteer: {
                  create: {
                    volunteerCode: `AYK-VOL-${supabaseId.slice(0, 6).toUpperCase()}`,
                    skills: [],
                    city: parsed.data.city || null,
                    status: "PENDING",
                  },
                },
              }),
        },
        include: { member: true, volunteer: true },
      });
    } else {
      dbUser = await prisma.user.update({
        where: { id: dbUser.id },
        data: {
          supabaseId,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
        },
        include: { member: true, volunteer: true },
      });

      if (role === UserRole.MEMBER && !dbUser.member) {
        await prisma.member.create({
          data: {
            userId: dbUser.id,
            memberCode: `AYK-MEM-${supabaseId.slice(0, 6).toUpperCase()}`,
            city: parsed.data.city || null,
            address: parsed.data.address || null,
            pincode: parsed.data.pincode || null,
            status: "PENDING",
          },
        });
      } else if (role === UserRole.VOLUNTEER && !dbUser.volunteer) {
        await prisma.volunteer.create({
          data: {
            userId: dbUser.id,
            volunteerCode: `AYK-VOL-${supabaseId.slice(0, 6).toUpperCase()}`,
            skills: [],
            city: parsed.data.city || null,
            status: "PENDING",
          },
        });
      }
    }

    return NextResponse.json({ ok: true, userId: dbUser.id }, { status: 201 });
  } catch (err) {
    console.error("Portal signup error:", err);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
