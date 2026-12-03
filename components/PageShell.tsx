"use client";

import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/lib/i18n";

export function PageShell({
  badge,
  badgeKn,
  title,
  titleKn,
  subtitle,
  subtitleKn,
  children,
}: {
  badge?: string;
  badgeKn?: string;
  title: string;
  titleKn?: string;
  subtitle?: string;
  subtitleKn?: string;
  children: React.ReactNode;
}) {
  const { lang } = useLanguage();
  const displayBadge = lang === "kn" && badgeKn ? badgeKn : badge;
  const displayTitle = lang === "kn" && titleKn ? titleKn : title;
  const displaySubtitle = lang === "kn" && subtitleKn ? subtitleKn : subtitle;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#133124]">
      <Navbar />
      <section className="relative overflow-hidden border-b border-[#e8ece7] bg-[#f7fcf8] py-10 sm:py-16">
        <img
          src="/left.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-0 w-14 select-none opacity-25 mix-blend-multiply sm:w-20 sm:opacity-40 xl:w-24 2xl:w-36"
        />
        <img
          src="/right.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-0 w-14 select-none opacity-25 mix-blend-multiply sm:w-20 sm:opacity-40 xl:w-24 2xl:w-36"
        />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 sm:px-6 lg:px-8">
          {displayBadge && (
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1b4332]">
              {displayBadge}
            </p>
          )}
          <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#133124] sm:text-5xl">
            {displayTitle}
          </h1>
          {displaySubtitle && (
            <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-[#1b4332] sm:text-lg">
              {displaySubtitle}
            </p>
          )}
        </div>
      </section>
      <div className="relative flex-1 overflow-hidden">
        <img
          src="/left.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-0 w-14 select-none opacity-25 mix-blend-multiply sm:w-20 sm:opacity-40 xl:w-24 2xl:w-36"
        />
        <img
          src="/right.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-0 w-14 select-none opacity-25 mix-blend-multiply sm:w-20 sm:opacity-40 xl:w-24 2xl:w-36"
        />
        <main className="relative z-10 mx-auto w-full max-w-[1100px] px-5 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
