"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, HeartHandshake, Home, ShieldAlert, Sprout, Users } from "lucide-react";

type FloatingCard = {
  label: string;
  sub: string;
  bg: string;
  text: string;
  rotate: string;
  position: string;
};

const SCATTERED_CARDS: FloatingCard[] = [
  {
    label: "Tree Plantation",
    sub: "One Earth • One Family",
    bg: "bg-[#e9f5ec] border-[#b7dfc5]",
    text: "text-[#133124]",
    rotate: "-rotate-6",
    position: "left-4 top-6 sm:left-10 sm:top-10",
  },
  {
    label: "AYKON Academy",
    sub: "Learn & Grow",
    bg: "bg-[#1b4332] border-[#133124]",
    text: "text-white",
    rotate: "rotate-6",
    position: "right-4 top-8 sm:right-12 sm:top-12",
  },
  {
    label: "Women Safety",
    sub: "24/7 Support Desk",
    bg: "bg-[#133124] border-[#1b4332]",
    text: "text-[#9fd9b6]",
    rotate: "rotate-3",
    position: "left-6 bottom-8 sm:left-16 sm:bottom-12",
  },
  {
    label: "Community Drives",
    sub: "Volunteer With Us",
    bg: "bg-[#f4f9f4] border-[#c6e5d3]",
    text: "text-[#1b4332]",
    rotate: "-rotate-3",
    position: "right-6 bottom-6 sm:right-14 sm:bottom-10",
  },
];

export function ErrorStatusShowcase({
  code,
  badge,
  title,
  description,
  isUnauthorized = false,
}: {
  code: string;
  badge: string;
  title: string;
  description: string;
  isUnauthorized?: boolean;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7fcf8] px-4 py-16 text-[#133124]">
      {/* Scattered decorative cards */}
      {SCATTERED_CARDS.map((card, idx) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: idx * 0.08 }}
          className={`pointer-events-none absolute hidden rounded-2xl border px-4 py-3 shadow-md md:block ${card.bg} ${card.text} ${card.rotate} ${card.position}`}
        >
          <p className="text-xs font-extrabold">{card.label}</p>
          <p className="mt-0.5 text-[10px] opacity-80">{card.sub}</p>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-2xl rounded-[2rem] border border-[#dcece3] bg-white p-8 text-center shadow-xl sm:p-12"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
          {isUnauthorized ? (
            <ShieldAlert className="h-7 w-7" />
          ) : (
            <Sprout className="h-7 w-7" />
          )}
        </div>

        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#40916c]">
          AYKON FOUNDATION TRUST (R) • {badge}
        </p>

        <h1 className="mt-2 text-7xl font-black tracking-tight text-[#133124] sm:text-8xl">
          {code}
        </h1>

        <h2 className="mt-3 text-2xl font-extrabold text-[#133124] sm:text-3xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#2d6a4f]">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#133124]"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          {isUnauthorized ? (
            <>
              <Link
                href="/auth/member/login"
                className="inline-flex items-center gap-2 rounded-full border border-[#1b4332] px-5 py-3 text-xs font-bold text-[#1b4332] transition hover:bg-[#e9f5ec]"
              >
                <Users className="h-4 w-4" />
                <span>Member Portal</span>
              </Link>
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 rounded-full border border-[#c6e5d3] px-5 py-3 text-xs font-bold text-[#1b4332] transition hover:bg-[#f7fcf8]"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>Donor Login</span>
              </Link>
            </>
          ) : (
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-[#1b4332] px-5 py-3 text-xs font-bold text-[#1b4332] transition hover:bg-[#e9f5ec]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Explore Projects</span>
            </Link>
          )}
        </div>
      </motion.div>
    </div>
  );
}
