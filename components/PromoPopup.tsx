"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CalendarDays, MapPin, Megaphone, X } from "lucide-react";

type PromoItem = {
  kind: "EVENT" | "CAMPAIGN";
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  location?: string | null;
  startDate?: string | null;
  createdAt: string;
};

const DISMISS_KEY = "aykon_dismissed_promo_id";

export function PromoPopup() {
  const pathname = usePathname();
  const [promo, setPromo] = useState<PromoItem | null>(null);
  const [open, setOpen] = useState(false);

  const isPortalOrAuth =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/member") ||
    pathname.startsWith("/donor") ||
    pathname.startsWith("/volunteer/dashboard") ||
    pathname.startsWith("/auth");

  useEffect(() => {
    if (isPortalOrAuth) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/public/overview");
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;

        const candidates: PromoItem[] = [];

        for (const ev of json.events ?? []) {
          candidates.push({
            kind: "EVENT",
            id: `event:${ev.id}`,
            title: ev.title,
            description: ev.description,
            imageUrl: ev.imageUrl,
            location: ev.location,
            startDate: ev.startDate,
            createdAt: ev.createdAt,
          });
        }

        for (const camp of json.campaigns ?? []) {
          candidates.push({
            kind: "CAMPAIGN",
            id: `campaign:${camp.id}`,
            title: camp.title,
            description: camp.description,
            imageUrl: camp.bannerUrl,
            startDate: camp.startDate,
            createdAt: camp.createdAt,
          });
        }

        if (candidates.length === 0) return;

        candidates.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        const latest = candidates[0];

        const dismissedId =
          typeof window !== "undefined" ? window.sessionStorage.getItem(DISMISS_KEY) : null;
        if (dismissedId === latest.id) return;

        setPromo(latest);
        setOpen(true);
      } catch {
        // Ignore network errors for non-blocking promo popup
      }
    }, 900);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isPortalOrAuth]);

  function dismiss() {
    if (promo && typeof window !== "undefined") {
      window.sessionStorage.setItem(DISMISS_KEY, promo.id);
    }
    setOpen(false);
  }

  if (!open || !promo || isPortalOrAuth) {
    return null;
  }

  const targetHref = promo.kind === "EVENT" ? "/events" : "/donate";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#133124]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={promo.title}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#c6e5d3] bg-white shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close popup"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-[#133124] shadow-md hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        {promo.imageUrl && (
          <div className="h-48 w-full overflow-hidden bg-[#e9f5ec]">
            <img
              src={promo.imageUrl}
              alt={promo.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
            {promo.kind === "EVENT" ? (
              <CalendarDays className="h-3.5 w-3.5" />
            ) : (
              <Megaphone className="h-3.5 w-3.5" />
            )}
            {promo.kind === "EVENT" ? "Upcoming Event" : "Active Campaign"}
          </span>

          <h2 className="mt-3 text-xl font-extrabold text-[#133124]">{promo.title}</h2>

          {(promo.startDate || promo.location) && (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#2d6a4f]">
              {promo.startDate && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {new Date(promo.startDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
              {promo.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {promo.location}
                </span>
              )}
            </div>
          )}

          <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-[#1b4332]">
            {promo.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full border border-[#dcece3] px-4 py-2 text-xs font-bold text-[#1b4332] hover:bg-[#f7fcf8]"
            >
              Maybe Later
            </button>
            <Link
              href={targetHref}
              onClick={dismiss}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white hover:bg-[#133124]"
            >
              <span>{promo.kind === "EVENT" ? "View & Register" : "Support Campaign"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
