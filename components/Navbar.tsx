"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  LogIn,
  Menu,
  ShieldCheck,
  Sprout,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";

type MegaItem = {
  label: string;
  href: string;
};

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const megaMenus: Record<string, { href: string; items: MegaItem[] }> = {
    foundation: {
      href: "/foundation",
      items: [
        { label: t.nav.ourStory, href: "/foundation/our-story" },
        { label: t.nav.visionMission, href: "/foundation/vision-mission" },
        { label: t.nav.leadership, href: "/foundation/leadership" },
        { label: t.nav.ourTeam, href: "/foundation/our-team" },
        { label: t.nav.ourValues, href: "/foundation/our-values" },
      ],
    },
    initiatives: {
      href: "/initiatives",
      items: [
        { label: t.nav.treePlantation, href: "/projects" },
        { label: t.nav.environmentalProjects, href: "/initiatives/environmental-projects" },
        { label: t.nav.socialWelfare, href: "/initiatives/social-welfare" },
        { label: t.nav.education, href: "/initiatives/education" },
        { label: t.nav.communityDevelopment, href: "/initiatives/community-development" },
      ],
    },
    involved: {
      href: "/membership",
      items: [
        { label: t.nav.becomeMember, href: "/membership" },
        { label: t.nav.volunteerWithUs, href: "/volunteer" },
        { label: t.nav.eventsCampaigns, href: "/events" },
        { label: t.nav.becomePartner, href: "/partners" },
      ],
    },
    media: {
      href: "/media/gallery",
      items: [
        { label: t.nav.newsAnnouncements, href: "/media/announcements" },
        { label: t.nav.photoGallery, href: "/media/gallery?type=PHOTO" },
        { label: t.nav.videoGallery, href: "/media/gallery?type=VIDEO" },
        { label: t.nav.impactReports, href: "/media/reports" },
      ],
    },
  };

  const navGroups = [
    { id: "home", label: t.nav.home, href: "/" },
    { id: "foundation", label: t.nav.foundation, href: "/foundation", mega: megaMenus.foundation },
    { id: "initiatives", label: t.nav.initiatives, href: "/initiatives", mega: megaMenus.initiatives },
    { id: "involved", label: t.nav.getInvolved, href: "/membership", mega: megaMenus.involved },
    { id: "media", label: t.nav.media, href: "/media/gallery", mega: megaMenus.media },
    { id: "academy", label: t.nav.academy, href: "/academy" },
    { id: "contact", label: t.nav.contact, href: "/contact" },
  ];

  const isHome = pathname === "/";

  return (
    <>
    <header
      className={`${
        isHome
          ? "fixed left-0 right-0 top-0 z-50 bg-transparent"
          : "sticky top-0 z-50 border-b border-[#e8ece7] bg-white/90 pb-2.5 backdrop-blur-xl"
      }`}
      onMouseLeave={() => {
        setOpenMenu(null);
        setLoginDropdownOpen(false);
      }}
    >
      <div className="mx-auto w-full max-w-[1320px] px-3 pt-2.5 sm:px-5 sm:pt-3.5">
        <div className="flex items-center justify-between gap-3">
          {/* Left Logo + Mobile Back Button on inner pages */}
          <div className="flex shrink-0 items-center gap-2">
            {!isHome && (
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-[#d6eadc] bg-white/90 px-3 text-xs font-bold text-[#1b4332] xl:hidden"
                aria-label="Go back"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            )}
            <Link href="/" className="flex shrink-0 items-center">
              <Image
                src="/logo.png"
                alt="AYKON Foundation Trust (R) logo"
                width={136}
                height={136}
                className="h-16 w-auto object-contain sm:h-24 lg:h-28"
                priority
              />
            </Link>
          </div>

          {/* Center Floating Pill Nav */}
          <nav className="hidden flex-1 items-center justify-center xl:flex">
            <div className="flex h-14 items-center gap-6 rounded-full border border-white/70 bg-white/80 px-8 shadow-[0_12px_30px_-18px_rgba(19,49,36,0.65)] backdrop-blur-xl">
              {navGroups.map((group) => {
                const active = pathname === group.href;
                return (
                  <div
                    key={group.id}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(group.mega ? group.id : null)}
                  >
                    <Link
                      href={group.href}
                      className={`group relative inline-flex items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold transition ${
                        active ? "text-[#1b4332]" : "text-[#2d4d3e] hover:text-[#1b4332]"
                      }`}
                    >
                      {group.label}
                      {group.mega && <ChevronDown className="h-3.5 w-3.5 opacity-75" />}
                      <span
                        className={`absolute -bottom-1 left-0 h-0.5 bg-[#52b788] transition-all ${
                          active ? "w-full" : "w-0 group-hover:w-full"
                        }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {group.mega && openMenu === group.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 top-full mt-4 w-60 rounded-2xl border border-[#dcece3] bg-white/95 p-2 shadow-[0_20px_50px_-20px_rgba(19,49,36,0.4)] backdrop-blur-xl"
                        >
                          {group.mega.items.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-[#1b4332] transition hover:bg-[#f4f9f4]"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </nav>

          {/* Right Pill Actions */}
          <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
            <div
              className="inline-flex items-center rounded-full border border-[#dcece3] bg-white/90 p-1 text-xs font-bold text-[#1b4332] shadow-sm backdrop-blur"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-3 py-1 transition ${
                  lang === "en" ? "bg-[#f3faf5] text-[#1b4332]" : "text-[#3f6b56] hover:text-[#1b4332]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("kn")}
                className={`rounded-full px-3 py-1 transition ${
                  lang === "kn" ? "bg-[#f3faf5] text-[#1b4332]" : "text-[#3f6b56] hover:text-[#1b4332]"
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setLoginDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dcece3] bg-white/90 px-4 py-2 text-xs font-bold text-[#1b4332] shadow-sm backdrop-blur transition hover:bg-[#f3faf5]"
              >
                <LogIn className="h-3.5 w-3.5" />
                {t.nav.login}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              <AnimatePresence>
                {loginDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[#dcece3] bg-white p-2 shadow-xl"
                  >
                    <Link
                      href="/member"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#1b4332] hover:bg-[#f4f9f4]"
                    >
                      <Users className="h-4 w-4 text-[#40916c]" />
                      {t.nav.memberLogin}
                    </Link>
                    <Link
                      href="/volunteer/dashboard"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#1b4332] hover:bg-[#f4f9f4]"
                    >
                      <Sprout className="h-4 w-4 text-[#40916c]" />
                      {t.nav.volunteerLogin}
                    </Link>
                    <div className="my-1 border-t border-[#e9f5ec]" />
                    <Link
                      href="/auth/login"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#3f6b56] hover:bg-[#f4f9f4]"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Sign In
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#3f6b56] hover:bg-[#f4f9f4]"
                    >
                      <UserPlus className="h-4 w-4" />
                      {t.nav.register}
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/donate"
              style={{ color: "#ffffff" }}
              className="inline-flex items-center rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#245940]"
            >
              {t.brand.donateShort}
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-2 xl:hidden">
            <Link
              href="/donate"
              style={{ color: "#ffffff" }}
              className="inline-flex items-center rounded-full bg-[#1b4332] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
            >
              {t.brand.donateShort}
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6eadc] bg-white/85 text-[#1b4332] backdrop-blur"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>

      {/* Mobile Slide-Out Drawer via Portal to document.body */}
      {mounted &&
        mobileOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex justify-end xl:hidden">
            <div
              className="fixed inset-0 bg-[#133124]/45 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 flex h-dvh w-full max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#e9f5ec] pb-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (mobileAccordion) {
                        setMobileAccordion(null);
                      } else {
                        setMobileOpen(false);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#dcece3] bg-[#f7fcf8] px-3 py-1.5 text-xs font-bold text-[#1b4332]"
                    aria-label="Back in menu"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>
                  <Image src="/logo.png" alt="AYKON logo" width={44} height={44} className="h-9 w-auto" />
                  <span className="text-sm font-extrabold text-[#133124]">AYKON TRUST</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-[#dcece3] p-2 text-[#1b4332]"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                {navGroups.map((group) => (
                  <div key={group.id} className="rounded-xl bg-[#f7fcf8]">
                    {group.mega ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setMobileAccordion(mobileAccordion === group.id ? null : group.id)
                          }
                          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-[#1b4332]"
                        >
                          <span>{group.label}</span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              mobileAccordion === group.id ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {mobileAccordion === group.id && (
                          <div className="flex flex-col gap-1 px-3 pb-3">
                            {group.mega.items.map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg px-3 py-2 text-sm font-medium text-[#2d4d3e] hover:bg-white"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <Link
                        href={group.href}
                        onClick={() => setMobileOpen(false)}
                        className="block px-4 py-3 text-sm font-bold text-[#1b4332]"
                      >
                        {group.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2 border-t border-[#e9f5ec] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                  {t.nav.login}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/member"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#dcece3] bg-white px-3 py-2.5 text-center text-xs font-bold text-[#1b4332]"
                  >
                    {t.nav.memberLogin}
                  </Link>
                  <Link
                    href="/volunteer/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#dcece3] bg-white px-3 py-2.5 text-center text-xs font-bold text-[#1b4332]"
                  >
                    {t.nav.volunteerLogin}
                  </Link>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div className="inline-flex items-center rounded-full border border-[#c6e5d3] bg-[#f4f9f4] p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setLang("en")}
                      className={`rounded-full px-3 py-1 ${
                        lang === "en" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang("kn")}
                      className={`rounded-full px-3 py-1 ${
                        lang === "kn" ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
                      }`}
                    >
                      ಕನ್ನಡ
                    </button>
                  </div>
                  <Link
                    href="/donate"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    {t.brand.donateNow}
                  </Link>
                </div>
              </div>
          </aside>
        </div>,
        document.body
      )}
    </>
  );
}
