"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      router.push("/auth/member/login");
    }
  }

  return (
    <PageShell badge="Account Security" title="Set New Password">
      <div className="mx-auto max-w-md rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
        <form onSubmit={handleUpdate} className="space-y-4">
          <label className="block text-xs font-bold text-[#1b4332]">New Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
          />
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#1b4332] py-3 text-sm font-bold text-white"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </PageShell>
  );
}
