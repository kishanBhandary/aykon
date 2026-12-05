"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Facebook, Instagram, Mail, MessageCircle, Phone, X, Youtube } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export function Footer() {
  const { t } = useLanguage();
  const router = useRouter();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917676695686";

  useEffect(() => {
    router.prefetch("/privacy-policy");
    router.prefetch("/terms-and-conditions");
  }, [router]);

  return (
    <footer className="relative overflow-hidden bg-[#133124] text-white">
      <img
        src="/footer.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#133124]/70 via-[#133124]/45 to-[#133124]/25" />
      <div className="relative z-10 mx-auto grid max-w-[1300px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-6 lg:px-8">
        <div className="lg:col-span-2">
          <div className="inline-flex items-center rounded-2xl bg-white/95 px-4 py-2.5 shadow-md">
            <Image
              src="/logo.png"
              alt="AYKON logo"
              width={132}
              height={132}
              className="h-20 w-auto object-contain"
            />
          </div>
          <p className="mt-3 text-xs font-semibold tracking-[0.14em] text-[#9fd9b6]">
            ONE EARTH • ONE FAMILY • ONE FUTURE
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#c6e2cf]">
            Reg. No: MGT-4-00268-2026-27
            <br />
            Mangalore, Dakshina Kannada, Karnataka
            <br />
            Founder &amp; CEO: Ajay Kumar
          </p>

          <div className="mt-5 flex items-center gap-3">
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
            >
              <Youtube className="h-4 w-4" />
            </a>
            <a
              href="https://www.instagram.com/aykonfoundation/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
            {t.nav.foundation}
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#ebf7ee]">
            <li>
              <Link href="/" className="hover:text-[#9fd9b6]">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link href="/foundation" className="hover:text-[#9fd9b6]">
                {t.nav.foundation}
              </Link>
            </li>
            <li>
              <Link href="/foundation/our-story" className="hover:text-[#9fd9b6]">
                {t.nav.ourStory}
              </Link>
            </li>
            <li>
              <Link href="/foundation/vision-mission" className="hover:text-[#9fd9b6]">
                {t.nav.visionMission}
              </Link>
            </li>
            <li>
              <Link href="/foundation/leadership" className="hover:text-[#9fd9b6]">
                {t.nav.leadership}
              </Link>
            </li>
            <li>
              <Link href="/foundation/our-team" className="hover:text-[#9fd9b6]">
                {t.nav.ourTeam}
              </Link>
            </li>
            <li>
              <Link href="/foundation/our-values" className="hover:text-[#9fd9b6]">
                {t.nav.ourValues}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
            {t.nav.initiatives}
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#ebf7ee]">
            <li>
              <Link href="/initiatives" className="hover:text-[#9fd9b6]">
                {t.nav.initiatives}
              </Link>
            </li>
            <li>
              <Link href="/projects" className="hover:text-[#9fd9b6]">
                {t.nav.treePlantation}
              </Link>
            </li>
            <li>
              <Link href="/initiatives/environmental-projects" className="hover:text-[#9fd9b6]">
                {t.nav.environmentalProjects}
              </Link>
            </li>
            <li>
              <Link href="/initiatives/social-welfare" className="hover:text-[#9fd9b6]">
                {t.nav.socialWelfare}
              </Link>
            </li>
            <li>
              <Link href="/initiatives/education" className="hover:text-[#9fd9b6]">
                {t.nav.education}
              </Link>
            </li>
            <li>
              <Link href="/initiatives/community-development" className="hover:text-[#9fd9b6]">
                {t.nav.communityDevelopment}
              </Link>
            </li>
            <li>
              <Link href="/women-empowerment" className="hover:text-[#9fd9b6]">
                {t.nav.womenSafety}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
            {t.footer.getInvolved}
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#ebf7ee]">
            <li>
              <Link href="/donate" className="hover:text-[#9fd9b6]">
                {t.brand.donateNow}
              </Link>
            </li>
            <li>
              <Link href="/membership" className="hover:text-[#9fd9b6]">
                {t.nav.becomeMember}
              </Link>
            </li>
            <li>
              <Link href="/volunteer" className="hover:text-[#9fd9b6]">
                {t.nav.volunteerWithUs}
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-[#9fd9b6]">
                {t.nav.eventsCampaigns}
              </Link>
            </li>
            <li>
              <Link href="/partners" className="hover:text-[#9fd9b6]">
                {t.nav.becomePartner}
              </Link>
            </li>
            <li>
              <Link href="/academy" className="hover:text-[#9fd9b6]">
                {t.nav.academy}
              </Link>
            </li>
            <li>
              <Link href="/lucky-draw" className="hover:text-[#9fd9b6]">
                Lucky Draw
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
            {t.nav.media} &amp; {t.footer.contactUs}
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#ebf7ee]">
            <li>
              <Link href="/media/announcements" className="hover:text-[#9fd9b6]">
                {t.nav.newsAnnouncements}
              </Link>
            </li>
            <li>
              <Link href="/media/gallery?type=PHOTO" className="hover:text-[#9fd9b6]">
                {t.nav.photoGallery}
              </Link>
            </li>
            <li>
              <Link href="/media/gallery?type=VIDEO" className="hover:text-[#9fd9b6]">
                {t.nav.videoGallery}
              </Link>
            </li>
            <li>
              <Link href="/media/reports" className="hover:text-[#9fd9b6]">
                {t.nav.impactReports}
              </Link>
            </li>
            <li>
              <Link href="/auth/member/login" className="hover:text-[#9fd9b6]">
                Member Portal
              </Link>
            </li>
            <li>
              <Link href="/auth/volunteer/login" className="hover:text-[#9fd9b6]">
                Volunteer Portal
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#9fd9b6]">
                {t.nav.contact}
              </Link>
            </li>
          </ul>
          <div className="mt-4 space-y-2 text-xs text-[#ebf7ee]">
            <a href="tel:+917676695686" className="flex items-center gap-2 hover:text-[#9fd9b6]">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#9fd9b6]" />
              +91 76766 95686
            </a>
            <a
              href="mailto:aykonfoundation.in@gmail.com"
              className="flex items-center gap-2 hover:text-[#9fd9b6]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#9fd9b6]" />
              aykonfoundation.in@gmail.com
            </a>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  "Hello AYKON Foundation Trust (R), I would like to connect regarding your initiatives."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#7bb794] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                {t.footer.chatWhatsapp}
              </a>
              <a
                href="https://www.instagram.com/aykonfoundation/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#7bb794] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Instagram className="h-3.5 w-3.5 shrink-0" />
                Instagram
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="mx-auto flex max-w-[1300px] flex-col items-start justify-between gap-3 px-4 py-4 text-xs text-[#c6e2cf] sm:px-6 md:flex-row md:items-center lg:px-8">
          <p>
            © 2026 AYKON Foundation Trust <sup>(R)</sup>. {t.footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" prefetch className="hover:text-white">
              {t.footer.privacy}
            </Link>
            <span>|</span>
            <Link href="/terms-and-conditions" prefetch className="hover:text-white">
              {t.footer.terms}
            </Link>
            <span>|</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("aykon:open-cookie-settings"))}
              className="hover:text-white"
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
