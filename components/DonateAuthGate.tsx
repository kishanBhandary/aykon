"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { CheckCircle2, HeartHandshake, LogIn, ShieldCheck, UserPlus } from "lucide-react";

export function DonateAuthGate() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signupDone, setSignupDone] = useState(false);

  async function handleGoogleLogin() {
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase authentication is not configured.");
      return;
    }
    const supabase = createClient();
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/donor/dashboard`,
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
      setError("Supabase authentication is not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          setLoading(false);
          return;
        }

        // Verify authentication & donor authorization on server
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();
        if (!meRes.ok || !meData.user || !meData.user.isActive) {
          await supabase.auth.signOut();
          setError("Your account is inactive or could not be verified.");
          setLoading(false);
          return;
        }
        if (meData.user.role !== "MEMBER") {
          await supabase.auth.signOut();
          setError("Access restricted to Donor / Member accounts. Please sign in as a Donor.");
          setLoading(false);
          return;
        }

        router.push("/donor/dashboard");
        router.refresh();
        return;
      }

      if (fullName.trim().length < 2 || phone.trim().length < 7 || city.trim().length < 2) {
        setError("Please fill in your Full Name, Phone Number, and City.");
        setLoading(false);
        return;
      }

      const signupRes = await fetch("/api/donor/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          city: city.trim(),
          address: address.trim() || undefined,
          pincode: pincode.trim() || undefined,
          email: email.trim(),
          password,
        }),
      });
      const signupJson = await signupRes.json();

      if (!signupRes.ok) {
        setError(signupJson.error || "Unable to create donor account.");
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
      if (!meRes.ok || !meData.user || !meData.user.isActive || meData.user.role !== "MEMBER") {
        await supabase.auth.signOut();
        setError("Account created, but donor authorization failed. Please sign in.");
        setLoading(false);
        return;
      }

      router.push("/donor/dashboard");
      router.refresh();
    } catch {
      setError("Unexpected authentication error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <div className="rounded-3xl border border-[#c6e5d3] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 grid w-full grid-cols-2 gap-2 rounded-2xl bg-[#f7fcf8] p-1">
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
            Donor Login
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
            Donor Sign Up
          </button>
        </div>

        {signupDone ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#1b4332]" />
            <h2 className="mt-3 text-xl font-bold text-[#133124]">Verify Your Email</h2>
            <p className="mt-2 text-sm text-[#1b4332]">
              We sent a confirmation link to <strong>{email}</strong>. Click it to activate your
              donor profile and enter your Donor Dashboard.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#dcece3] bg-[#f7fcf8] py-3 text-sm font-bold text-[#133124] transition hover:bg-[#e9f5ec]"
            >
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#e5f0e8]" />
              <span className="mx-3 text-[11px] font-bold uppercase tracking-wider text-[#40916c]">
                or with email
              </span>
              <div className="flex-grow border-t border-[#e5f0e8]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <>
                  <div className="grid gap-3.5 sm:grid-cols-2">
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
                      <label className="text-xs font-bold text-[#1b4332]">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">City *</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Pincode</label>
                      <input
                        type="text"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>
                </>
              )}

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
                <label className="text-xs font-bold text-[#1b4332]">Password *</label>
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] py-3.5 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
              >
                {mode === "login" ? (
                  <LogIn className="h-4 w-4" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                {loading
                  ? "Verifying..."
                  : mode === "login"
                  ? "Sign In & Proceed to Donate"
                  : "Create Donor Account"}
              </button>
            </form>
          </div>
        )}
      </div>

      <aside className="space-y-5">
        <div className="rounded-3xl bg-[#133124] p-7 text-white">
          <HeartHandshake className="h-8 w-8 text-[#9fd9b6]" />
          <h2 className="mt-4 text-xl font-bold">Transparent Giving &amp; Instant Receipts</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#cfe5d7]">
            Sign in to your Donor Dashboard to contribute securely via Online Banking or UPI, track
            your contributions, and download your official{" "}
            <strong>AYKON Foundation Trust (R)</strong> receipts.
          </p>
        </div>

        <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
          <div className="flex items-center gap-2 text-[#1b4332]">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-sm font-bold">Governance &amp; Compliance Note</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#1b4332]">
            AYKON Foundation Trust (R) • Reg. No: MGT-4-00268-2026-27 (Mangalore). 12AB/80G status
            is currently pending and not yet confirmed.
          </p>
        </div>
      </aside>
    </div>
  );
}
