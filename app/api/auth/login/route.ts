import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/prisma";
import { ADMIN_SESSION_COOKIE, createAdminSessionToken } from "@/lib/admin-session";
import { resolveOrProvisionDbUser } from "@/lib/auth";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

type ExpectedPortal = "ADMIN" | "MEMBER" | "VOLUNTEER" | "DONOR";

export async function POST(request: NextRequest) {
  if (!isSupabaseServerConfigured() || !isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Authentication is not configured." },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown; expectedPortal?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const expectedPortal =
    typeof body.expectedPortal === "string"
      ? (body.expectedPortal as ExpectedPortal)
      : undefined;

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: signInErr } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInErr || !data.user || !data.user.email) {
    return NextResponse.json(
      { error: signInErr?.message || "Invalid email or password." },
      { status: 401 }
    );
  }

  const dbUser = await resolveOrProvisionDbUser({
    id: data.user.id,
    email: data.user.email,
    user_metadata: data.user.user_metadata,
  });

  if (!dbUser || !dbUser.isActive) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Your account is inactive or could not be verified." },
      { status: 403 }
    );
  }

  if (expectedPortal === "ADMIN" && dbUser.role !== UserRole.ADMIN) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Access denied. Administrator role verified on server is required." },
      { status: 403 }
    );
  }

  if (expectedPortal === "DONOR" && dbUser.role !== UserRole.MEMBER) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Access restricted to Donor / Member accounts. Please sign in as a Donor." },
      { status: 403 }
    );
  }

  if (
    expectedPortal === "MEMBER" &&
    dbUser.role !== UserRole.MEMBER &&
    dbUser.role !== UserRole.ADMIN
  ) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This account is not a Member account. Please use Volunteer Login." },
      { status: 403 }
    );
  }

  if (
    expectedPortal === "VOLUNTEER" &&
    dbUser.role !== UserRole.VOLUNTEER &&
    dbUser.role !== UserRole.ADMIN
  ) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This account is not a Volunteer account. Please use Member Login." },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ user: dbUser });

  if (dbUser.role === UserRole.ADMIN) {
    const adminSession = createAdminSessionToken(dbUser.id);
    response.cookies.set(ADMIN_SESSION_COOKIE, adminSession.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: adminSession.maxAgeSeconds,
    });
  } else {
    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}
