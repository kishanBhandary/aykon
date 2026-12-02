"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { CheckCircle2, UserPlus } from "lucide-react";

function RegisterForm() {
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type") === "VOLUNTEER" ? "VOLUNTEER" : "MEMBER";

  const [accountType, setAccountType] = useState<"MEMBER" | "VOLUNTEER">(initialType);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${
        accountType === "VOLUNTEER" ? "/volunteer/dashboard" : "/member"
      }`;

      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            fullName,
            phone,
            accountType,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
      } else {
        setDone(true);
      }
    } catch {
      setError("Unexpected error during registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
      {done ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#1b4332]" />
          <h2 className="mt-3 text-xl font-bold text-[#133124]">Verify Your Email</h2>
          <p className="mt-2 text-sm text-[#133124]">
            We sent a verification link to <strong>{email}</strong>. Please confirm your email to
            activate your {accountType.toLowerCase()} portal.
          </p>
          <Link
            href="/auth/login"
            className="mt-5 inline-block rounded-full bg-[#1b4332] px-6 py-2.5 text-xs font-bold text-white"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#f7fcf8] p-1">
            <button
              type="button"
              onClick={() => setAccountType("MEMBER")}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                accountType === "MEMBER" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
              }`}
            >
              Member Account
            </button>
            <button
              type="button"
              onClick={() => setAccountType("VOLUNTEER")}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                accountType === "VOLUNTEER" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
              }`}
            >
              Volunteer Account
            </button>
          </div>

          <div>
            <label className="text-xs font-bold text-[#1b4332]">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#1b4332]">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#1b4332]">Phone Number *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#1b4332]">Password (min 8 chars) *</label>
            <input
              type="password"
              required
              minLength={8}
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] py-3 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function RegisterPage() {
  return (
    <PageShell
      badge="Join AYKON"
      title="Create Your Account"
      subtitle="Register as a Member or Volunteer with email verification."
    >
      <Suspense fallback={<p className="text-center text-sm text-[#1b4332]">Loading...</p>}>
        <RegisterForm />
      </Suspense>
    </PageShell>
  );
}
