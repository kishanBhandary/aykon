"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { LogIn, ShieldCheck, UserPlus } from "lucide-react";

export type PortalType = "MEMBER" | "VOLUNTEER";
type AuthMode = "login" | "signup";

export function PortalAuthCard({
  portal,
  title,
  subtitle,
  icon: Icon,
  defaultRedirect,
}: {
  portal: PortalType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultRedirect: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const initialMode: AuthMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleLogin() {
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Authentication is not configured.");
      return;
    }
    const supabase = createClient();
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          nextPath || defaultRedirect
        )}`,
      },
    });
    if (oauthErr) {
      setError(oauthErr.message);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Authentication is not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          setLoading(false);
          return;
        }

        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();
        if (!meRes.ok || !meData.user || !meData.user.isActive) {
          await supabase.auth.signOut();
          setError("Your account is inactive or could not be verified.");
          setLoading(false);
          return;
        }

        if (meData.user.role !== portal && meData.user.role !== "ADMIN") {
          await supabase.auth.signOut();
          setError(
            portal === "MEMBER"
              ? "This account is not a Member account. Please use Volunteer Login."
              : "This account is not a Volunteer account. Please use Member Login."
          );
          setLoading(false);
          return;
        }

        const target =
          nextPath ||
          (meData.user.role === "ADMIN"
            ? "/admin"
            : portal === "VOLUNTEER"
            ? "/volunteer/dashboard"
            : "/member");
        router.push(target);
        router.refresh();
        return;
      }

      if (fullName.trim().length < 2 || phone.trim().length < 7) {
        setError("Please fill in your Full Name and Phone Number.");
        setLoading(false);
        return;
      }

      const signupRes = await fetch("/api/portal/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType: portal,
          fullName: fullName.trim(),
          phone: phone.trim(),
          city: city.trim() || undefined,
          address: address.trim() || undefined,
          pincode: pincode.trim() || undefined,
          email: email.trim(),
          password,
        }),
      });
      const signupJson = await signupRes.json();
      if (!signupRes.ok) {
        setError(signupJson.error || "Unable to create account.");
        setLoading(false);
        return;
      }

      const { error: autoSignInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (autoSignInErr) {
        setError(autoSignInErr.message);
        setLoading(false);
        return;
      }

      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (!meRes.ok || !meData.user || !meData.user.isActive) {
        await supabase.auth.signOut();
        setError("Account created, but verification failed. Please sign in.");
        setLoading(false);
        return;
      }

      router.push(defaultRedirect);
      router.refresh();
    } catch {
      setError("Unexpected error during authentication.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-[#133124]">{title}</h2>
          <p className="text-xs text-[#2d6a4f]">{subtitle}</p>
        </div>
      </div>

      {/* Separate Sign In and Sign Up buttons */}
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#f7fcf8] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            mode === "login" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
          }`}
        >
          {portal === "MEMBER" ? "Member Sign In" : "Volunteer Sign In"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            mode === "signup" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
          }`}
        >
          {portal === "MEMBER" ? "Member Sign Up" : "Volunteer Sign Up"}
        </button>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-[#c6e5d3] bg-white py-2.5 text-xs font-bold text-[#133124] transition hover:bg-[#f7fcf8]"
      >
        <ShieldCheck className="h-4 w-4 text-[#1b4332]" />
        Continue with Google
      </button>

      <div className="my-4 flex items-center gap-3 text-[11px] font-semibold text-[#40916c]">
        <span className="h-px flex-1 bg-[#dcece3]" />
        OR
        <span className="h-px flex-1 bg-[#dcece3]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === "signup" && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Phone *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#1b4332]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
            </div>
            {portal === "MEMBER" && (
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
            )}
          </>
        )}

        <div>
          <label className="text-xs font-bold text-[#1b4332]">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#1b4332]">Password *</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm outline-none focus:border-[#1b4332]"
          />
        </div>

        {mode === "login" && (
          <div className="flex justify-end">
            <Link
              href="/auth/forgot-password"
              className="text-xs font-semibold text-[#1b4332] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] py-3 text-xs font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
        >
          {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {loading
            ? "Please wait..."
            : mode === "login"
            ? `Sign In to ${portal === "MEMBER" ? "Member" : "Volunteer"} Dashboard`
            : `Create ${portal === "MEMBER" ? "Member" : "Volunteer"} Account`}
        </button>
      </form>
    </div>
  );
}
