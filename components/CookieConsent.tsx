"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie, Settings2, ShieldCheck, X } from "lucide-react";

export type CookiePreferences = {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
};

const CONSENT_KEY = "aykon_cookie_consent";
const ONE_EIGHTY_DAYS = 60 * 60 * 24 * 180;

function readStoredConsent(): CookiePreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (raw) {
      return JSON.parse(raw) as CookiePreferences;
    }
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${CONSENT_KEY}=`));
    if (match) {
      return JSON.parse(decodeURIComponent(match.split("=").slice(1).join("="))) as CookiePreferences;
    }
  } catch {
    return null;
  }
  return null;
}

function saveConsent(prefs: CookiePreferences) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(prefs);
  try {
    window.localStorage.setItem(CONSENT_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_KEY}=${encodeURIComponent(
    serialized
  )}; Path=/; Max-Age=${ONE_EIGHTY_DAYS}; SameSite=Lax${secure}`;
}

export function CookieConsent() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [prefCookies, setPrefCookies] = useState(true);
  const [analyticsCookies, setAnalyticsCookies] = useState(true);

  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    const existing = readStoredConsent();
    if (existing) {
      setPrefCookies(Boolean(existing.preferences));
      setAnalyticsCookies(Boolean(existing.analytics));
      setVisible(false);
    } else if (!isAdminRoute) {
      setVisible(true);
    }

    const handleOpenSettings = () => {
      const current = readStoredConsent();
      if (current) {
        setPrefCookies(Boolean(current.preferences));
        setAnalyticsCookies(Boolean(current.analytics));
      }
      setShowSettings(true);
      setVisible(true);
    };

    window.addEventListener("aykon:open-cookie-settings", handleOpenSettings);
    return () => {
      window.removeEventListener("aykon:open-cookie-settings", handleOpenSettings);
    };
  }, [isAdminRoute]);

  function acceptAll() {
    saveConsent({
      essential: true,
      preferences: true,
      analytics: true,
      updatedAt: new Date().toISOString(),
    });
    setPrefCookies(true);
    setAnalyticsCookies(true);
    setShowSettings(false);
    setVisible(false);
  }

  function rejectNonEssential() {
    saveConsent({
      essential: true,
      preferences: false,
      analytics: false,
      updatedAt: new Date().toISOString(),
    });
    setPrefCookies(false);
    setAnalyticsCookies(false);
    setShowSettings(false);
    setVisible(false);
  }

  function saveCustomPreferences() {
    saveConsent({
      essential: true,
      preferences: prefCookies,
      analytics: analyticsCookies,
      updatedAt: new Date().toISOString(),
    });
    setShowSettings(false);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-[65] mx-auto max-w-4xl"
      role="region"
      aria-label="Cookie consent"
    >
      <div className="rounded-3xl border border-[#c6e5d3] bg-white p-5 text-[#133124] shadow-[0_24px_60px_-20px_rgba(19,49,36,0.45)] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-2xl bg-[#e9f5ec] p-2.5 text-[#1b4332]">
              <Cookie className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#133124] sm:text-base">
                We value your privacy
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#2d6a4f]">
                AYKON Foundation Trust (R) uses essential cookies for secure login, Razorpay
                payments, and session security, plus optional cookies to remember preferences and
                improve community outreach. Read our{" "}
                <Link href="/privacy-policy" prefetch className="font-bold text-[#1b4332] underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/terms-and-conditions" prefetch className="font-bold text-[#1b4332] underline">
                  Terms
                </Link>
                .
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={rejectNonEssential}
            aria-label="Close cookie banner"
            className="rounded-lg p-1.5 text-[#1b4332] hover:bg-[#e9f5ec]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showSettings && (
          <div className="mt-4 space-y-2.5 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-4 text-xs">
            <div className="flex items-center justify-between gap-3 border-b border-[#e5f0e8] pb-2.5">
              <div>
                <p className="flex items-center gap-1.5 font-bold text-[#133124]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1b4332]" />
                  Essential Cookies
                </p>
                <p className="text-[11px] text-[#2d6a4f]">
                  Required for authentication, CSRF protection, and payment security.
                </p>
              </div>
              <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1b4332]">
                Always Active
              </span>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-3 border-b border-[#e5f0e8] pb-2.5">
              <div>
                <p className="font-bold text-[#133124]">Preferences Cookies</p>
                <p className="text-[11px] text-[#2d6a4f]">
                  Remembers your language selection and dismissed event/campaign announcements.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefCookies}
                onChange={(e) => setPrefCookies(e.target.checked)}
                className="h-4 w-4 accent-[#1b4332]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#133124]">Analytics &amp; Impact Cookies</p>
                <p className="text-[11px] text-[#2d6a4f]">
                  Helps us measure engagement with tree plantation drives and campaigns.
                </p>
              </div>
              <input
                type="checkbox"
                checked={analyticsCookies}
                onChange={(e) => setAnalyticsCookies(e.target.checked)}
                className="h-4 w-4 accent-[#1b4332]"
              />
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dcece3] px-4 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#f7fcf8]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>{showSettings ? "Hide Settings" : "Cookie Settings"}</span>
          </button>
          <button
            type="button"
            onClick={rejectNonEssential}
            className="rounded-full border border-[#1b4332] px-4 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#e9f5ec]"
          >
            Reject Non-Essential
          </button>
          {showSettings ? (
            <button
              type="button"
              onClick={saveCustomPreferences}
              className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white hover:bg-[#133124]"
            >
              Save Preferences
            </button>
          ) : (
            <button
              type="button"
              onClick={acceptAll}
              className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white hover:bg-[#133124]"
            >
              Accept All
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
