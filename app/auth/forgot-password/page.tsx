"use client";

import React, { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setSent(true);
    }
  }

  return (
    <PageShell badge="Account Recovery" title="Forgot Password">
      <div className="mx-auto max-w-md rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
        {sent ? (
          <p className="text-sm font-medium text-[#1b4332]">
            If an account exists for <strong>{email}</strong>, a password reset link has been sent.
          </p>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <label className="block text-xs font-bold text-[#1b4332]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
            />
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1b4332] py-3 text-sm font-bold text-white"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </PageShell>
  );
}
