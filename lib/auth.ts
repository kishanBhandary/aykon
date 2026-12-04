import { UserRole } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-session";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export type AuthUser = {
  id: string;
  supabaseId: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  preferredLang: string;
};

/**
 * Resolves the authenticated user from either:
 * 1) Authorization: Bearer <jwt> header (for mobile apps / API clients)
 * 2) Supabase SSR session cookies (for web app)
 *
 * Always verifies the session with Supabase Auth and loads the authoritative
 * role & active status from PostgreSQL. Never trusts client-submitted roles.
 */
export async function getCurrentUser(request?: NextRequest): Promise<AuthUser | null> {
  if (!isSupabaseServerConfigured() || !isDatabaseConfigured()) {
    return null;
  }

  let supaUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null = null;

  const authHeader = request?.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
      const tokenClient = createSupabaseClient(url, anonKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
      const { data, error } = await tokenClient.auth.getUser(token);
      if (!error && data.user) {
        supaUser = data.user;
      }
    }
  } else {
    try {
      const supabase = await createServerSupabaseClient();
      const { data: claimsData, error: claimsErr } = await supabase.auth.getClaims();
      if (
        !claimsErr &&
        claimsData?.claims?.sub &&
        typeof claimsData.claims.email === "string"
      ) {
        supaUser = {
          id: claimsData.claims.sub,
          email: claimsData.claims.email,
          user_metadata:
            (claimsData.claims.user_metadata as Record<string, unknown> | undefined) ?? {},
        };
      } else {
        const { data, error } = await supabase.auth.getUser();
        if (!error && data.user) {
          supaUser = data.user;
        }
      }
    } catch {
      return null;
    }
  }

  if (!supaUser || !supaUser.email) {
    return null;
  }

  return resolveOrProvisionDbUser({
    id: supaUser.id,
    email: supaUser.email,
    user_metadata: supaUser.user_metadata,
  });
}

export async function resolveOrProvisionDbUser(supaUser: {
  id: string;
  email: string;
  user_metadata?: Record<string, unknown>;
}): Promise<AuthUser | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  let dbUser = await prisma.user.findUnique({
    where: { supabaseId: supaUser.id },
  });

  if (!dbUser) {
    // Check if an account was auto-created on donation with this email
    const existingByEmail = await prisma.user.findUnique({
      where: { email: supaUser.email.toLowerCase() },
    });

    if (existingByEmail) {
      dbUser = await prisma.user.update({
        where: { id: existingByEmail.id },
        data: { supabaseId: supaUser.id },
      });
    } else {
      // Provision user record safely; never allow ADMIN role from client metadata.
      const requestedType = supaUser.user_metadata?.accountType;
      const safeInitialRole: UserRole =
        requestedType === "VOLUNTEER" ? UserRole.VOLUNTEER : UserRole.MEMBER;
      const fullName =
        typeof supaUser.user_metadata?.fullName === "string" &&
        supaUser.user_metadata.fullName.trim().length > 0
          ? supaUser.user_metadata.fullName.trim()
          : supaUser.email.split("@")[0];
      const phone =
        typeof supaUser.user_metadata?.phone === "string"
          ? supaUser.user_metadata.phone
          : null;
      const city =
        typeof supaUser.user_metadata?.city === "string"
          ? supaUser.user_metadata.city
          : null;
      const address =
        typeof supaUser.user_metadata?.address === "string"
          ? supaUser.user_metadata.address
          : null;
      const pincode =
        typeof supaUser.user_metadata?.pincode === "string"
          ? supaUser.user_metadata.pincode
          : null;

      dbUser = await prisma.user.create({
        data: {
          supabaseId: supaUser.id,
          email: supaUser.email.toLowerCase(),
          fullName,
          phone,
          role: safeInitialRole,
          ...(safeInitialRole === UserRole.MEMBER && requestedType === "MEMBER"
            ? {
                member: {
                  create: {
                    memberCode: `AYK-MEM-${supaUser.id.slice(0, 6).toUpperCase()}`,
                    city,
                    address,
                    pincode,
                    status: "APPROVED",
                    joinedAt: new Date(),
                  },
                },
              }
            : {}),
        },
      });
    }
  }

  if (!dbUser.isActive) {
    return null;
  }

  return {
    id: dbUser.id,
    supabaseId: dbUser.supabaseId,
    email: dbUser.email,
    fullName: dbUser.fullName,
    phone: dbUser.phone,
    avatarUrl: dbUser.avatarUrl,
    role: dbUser.role,
    isActive: dbUser.isActive,
    preferredLang: dbUser.preferredLang,
  };
}

export async function requireUser(request?: NextRequest): Promise<AuthUser> {
  const user = await getCurrentUser(request);
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  return user;
}

export async function requireRole(
  allowedRoles: UserRole[],
  request?: NextRequest
): Promise<AuthUser> {
  const user = await requireUser(request);
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError("Insufficient permissions", 403);
  }
  const isAdminOnly = allowedRoles.length === 1 && allowedRoles[0] === UserRole.ADMIN;
  const hasBearer = Boolean(request?.headers.get("authorization")?.startsWith("Bearer "));
  if (isAdminOnly && request && !hasBearer) {
    const adminCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (!verifyAdminSessionToken(adminCookie, user.id)) {
      throw new AuthError("Admin session expired. Please sign in again.", 401);
    }
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}
