import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_API_PREFIXES = [
  "/api/admin/",
  "/api/member",
  "/api/volunteer",
  "/api/upload/",
  "/api/notifications",
  "/api/academy/enroll",
  "/api/academy/progress",
  "/api/academy/certificate/",
  "/api/receipts/",
];

function isProtectedApiPath(pathname: string): boolean {
  if (pathname === "/api/donor/dashboard" || pathname.startsWith("/api/donor/dashboard/")) {
    return true;
  }
  return PROTECTED_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix)
  );
}

function isProtectedPagePath(pathname: string): string | null {
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    return "/admin/login";
  }
  if (pathname.startsWith("/donor")) {
    return "/donate";
  }
  if (pathname === "/member" || pathname.startsWith("/member/")) {
    return "/auth/member/login";
  }
  if (pathname.startsWith("/volunteer/dashboard")) {
    return "/auth/volunteer/login";
  }
  return null;
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const pathname = request.nextUrl.pathname;
  const method = request.method.toUpperCase();

  // CSRF origin check on state-changing API requests (excluding server-to-server Razorpay webhook)
  if (
    pathname.startsWith("/api/") &&
    pathname !== "/api/webhooks/razorpay" &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(method)
  ) {
    const originHeader = request.headers.get("origin");
    if (originHeader) {
      const allowedOrigin = request.nextUrl.origin;
      const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL;
      if (originHeader !== allowedOrigin && originHeader !== configuredOrigin) {
        return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
      }
    }
  }

  const loginRedirect = isProtectedPagePath(pathname);
  const protectedApi = isProtectedApiPath(pathname);

  // Public pages and public/auth API routes do not require session verification in proxy
  if (!protectedApi && !loginRedirect) {
    return response;
  }

  const hasBearerHeader = request.headers.get("authorization")?.startsWith("Bearer ");
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  // Fast deny when no session cookie or bearer token is present
  if (!hasSupabaseCookie) {
    if (protectedApi && !hasBearerHeader) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (loginRedirect) {
      const loginUrl = new URL(loginRedirect, request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail closed on protected routes if auth configuration is missing
  if (!url || !anonKey || url.includes("your-project-ref")) {
    if (protectedApi) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (loginRedirect) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Verify JWT locally via getClaims() first; only hit Supabase Auth remotely if claims are missing/expired
  let isAuthenticated = false;
  try {
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
    if (!claimsError && claimsData?.claims?.sub) {
      isAuthenticated = true;
    }
  } catch {
    isAuthenticated = false;
  }

  if (!isAuthenticated) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  }

  if (!isAuthenticated && protectedApi && !hasBearerHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  if (!isAuthenticated && loginRedirect) {
    const loginUrl = new URL(loginRedirect, request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Enforce timed admin session cookie on /admin pages and /api/admin/* endpoints
  const isAdminRoute =
    (pathname.startsWith("/admin") && pathname !== "/admin/login") ||
    pathname.startsWith("/api/admin/");
  if (isAdminRoute && !hasBearerHeader) {
    const adminToken = request.cookies.get("aykon_admin_session")?.value;
    const expiresAtMs = adminToken ? Number(adminToken.split(".")[1]) : NaN;
    if (!adminToken || !Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) {
      if (protectedApi) {
        const res = NextResponse.json(
          { error: "Admin session expired. Please sign in again." },
          { status: 401 }
        );
        res.cookies.delete("aykon_admin_session");
        return res;
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("reason", "session_expired");
      const res = NextResponse.redirect(loginUrl);
      res.cookies.delete("aykon_admin_session");
      return res;
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
