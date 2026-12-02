"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInErr) {
        setError(signInErr.message);
        setLoading(false);
        return;
      }

      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (!meRes.ok || meData.user?.role !== "ADMIN") {
        await supabase.auth.signOut();
        setError("Access denied. Administrator role verified on server is required.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unexpected error during admin authentication.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#133124] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-2.5 text-[#1b4332]">
          <ShieldAlert className="h-6 w-6" />
          <h1 className="text-xl font-extrabold">AYKON Administration</h1>
        </div>
        <p className="mt-2 text-xs text-[#1b4332]">
          Protected governance access. Server-verified ADMIN role required.
        </p>

        <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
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

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#1b4332] py-3 text-sm font-bold text-white"
          >
            {loading ? "Verifying..." : "Sign In to Admin Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
