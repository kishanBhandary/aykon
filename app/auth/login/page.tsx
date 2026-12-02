"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { LogIn } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();

      if (!meRes.ok || !meData.user) {
        setError("Account is inactive or database profile could not be loaded.");
        setLoading(false);
        return;
      }

      if (nextPath) {
        router.push(nextPath);
      } else if (meData.user.role === "ADMIN") {
        router.push("/admin");
      } else if (meData.user.role === "VOLUNTEER") {
        router.push("/volunteer/dashboard");
      } else {
        router.push("/member");
      }
      router.refresh();
    } catch {
      setError("Unexpected error during sign in.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="text-xs font-bold text-[#1b4332]">Email Address</label>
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
          <Link href="/auth/forgot-password" className="text-xs font-semibold text-[#1b4332] hover:underline">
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
          <LogIn className="h-4 w-4" />
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#1b4332]">
        New to AYKON Foundation Trust (R)?{" "}
        <Link href="/auth/register" className="font-bold text-[#1b4332] underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <PageShell
      badge="Portal Access"
      title="Sign In to Your Portal"
      subtitle="Access your Member Portal, Volunteer Dashboard, or AYKON Academy progress."
    >
      <Suspense fallback={<p className="text-center text-sm text-[#1b4332]">Loading...</p>}>
        <LoginForm />
      </Suspense>
    </PageShell>
  );
}
