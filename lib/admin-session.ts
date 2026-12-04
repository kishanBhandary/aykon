import crypto from "crypto";

export const ADMIN_SESSION_COOKIE = "aykon_admin_session";

export function getAdminSessionTtlSeconds(): number {
  const raw = Number(process.env.ADMIN_SESSION_MINUTES || "30");
  const minutes = Number.isFinite(raw) ? Math.min(240, Math.max(5, Math.floor(raw))) : 30;
  return minutes * 60;
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "aykon-admin-session-fallback"
  );
}

export function createAdminSessionToken(userId: string): {
  token: string;
  expiresAtMs: number;
  maxAgeSeconds: number;
} {
  const maxAgeSeconds = getAdminSessionTtlSeconds();
  const expiresAtMs = Date.now() + maxAgeSeconds * 1000;
  const payload = `${userId}.${expiresAtMs}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");

  return {
    token: `${payload}.${sig}`,
    expiresAtMs,
    maxAgeSeconds,
  };
}

export function verifyAdminSessionToken(
  token: string | undefined,
  expectedUserId?: string
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [userId, expiresStr, sig] = parts;
  const expiresAtMs = Number(expiresStr);
  if (!userId || !Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) {
    return false;
  }
  if (expectedUserId && userId !== expectedUserId) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${userId}.${expiresStr}`)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
