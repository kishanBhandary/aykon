"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    router.prefetch("/admin");
    const reason = new URLSearchParams(window.location.search).get("reason");
    if (reason === "session_expired") {
      setError("Your admin session expired for security. Please sign in again.");
    }
  }, [router]);

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          expectedPortal: "ADMIN",
        }),
      });
      const data = await res.json();

      if (!res.ok || data.user?.role !== "ADMIN") {
        setError(data.error || "Access denied. Administrator role verified on server is required.");
        setLoading(false);
        return;
      }

      router.push("/admin");
    } catch {
      setError("Unexpected error during admin authentication.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7fcf8] px-4 py-12 text-[#133124]">
      <div className="w-full max-w-md rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
            Administration
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-[#133124]">
            Admin Portal Sign In
          </h1>
        </div>

        <form onSubmit={handleAdminSignIn} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#1b4332]">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#1b4332]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
            />
          </div>

          <div className="flex justify-end">
            <Link
              href="/auth/forgot-password"
              className="text-xs font-semibold text-[#1b4332] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] py-3 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
          >
            <ShieldAlert className="h-4 w-4" />
            {loading ? "Verifying..." : "Sign In to Admin Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
