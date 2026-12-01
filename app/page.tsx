"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Facebook,
  Globe2,
  HandHeart,
  GraduationCap,
  Heart,
  Instagram,
  Leaf,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Sprout,
  Target,
  TreePine,
  Users,
  X,
  Youtube,
} from "lucide-react";

const navItems = [
  { label: "Home", dropdown: false, href: "#top" },
  { label: "About Us", dropdown: false, href: "#about-us" },
  { label: "Environment", dropdown: true, href: "#" },
  { label: "Donations", dropdown: false, href: "#" },
  { label: "Events", dropdown: false, href: "#" },
  { label: "Gallery", dropdown: false, href: "#" },
  { label: "AYKON Academy", dropdown: true, href: "#" },
  { label: "More", dropdown: true, href: "#" },
];

const aboutCards = [
  {
    title: "Environment First",
    description:
      "We run plantation, water, and biodiversity programs that protect local ecosystems.",
    icon: Leaf,
  },
  {
    title: "Community Welfare",
    description:
      "We support families through health, food, and social upliftment initiatives.",
    icon: HandHeart,
  },
  {
    title: "Education & Awareness",
    description:
      "Through AYKON Academy, we nurture informed, responsible, and empowered citizens.",
    icon: BookOpen,
  },
];

const initiativeCards = [
  {
    title: "Tree Plantation & Environmental Projects",
    icon: TreePine,
  },
  {
    title: "AYKON Academy (Education & Awareness)",
    icon: GraduationCap,
  },
  {
    title: "Community Welfare & Social Support",
    icon: Heart,
  },
  {
    title: "Green Future Campaigns",
    icon: Sprout,
  },
];

const impactStats = [
  { value: "10K+", label: "Trees Planted", icon: TreePine },
  { value: "5K+", label: "Lives Impacted", icon: Users },
  { value: "100+", label: "Events Conducted", icon: CalendarDays },
  { value: "50+", label: "Volunteers", icon: Heart },
];

export default function Home() {
  const [isKannada, setIsKannada] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div id="top" className="bg-white text-[#133124]">
      <header className="absolute left-0 right-0 top-0 z-50 bg-transparent">
        <div className="mx-auto w-full max-w-[1320px] px-3 pt-3 sm:px-4 sm:pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex shrink-0 items-center">
              <Image
                src="/logo.png"
                alt="AYKON logo"
                width={136}
                height={136}
                className="h-16 w-auto object-contain sm:h-24 lg:h-28"
                priority
              />
            </div>

            <nav className="hidden flex-1 items-center justify-center xl:flex">
              <div className="flex h-16 items-center gap-5 rounded-full border border-white/60 bg-white/75 px-8 shadow-[0_12px_30px_-18px_rgba(19,49,36,0.65)] backdrop-blur-xl">
                {navItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="group relative inline-flex items-center gap-1 text-[12px] font-semibold text-[#2d4d3e] transition hover:text-[#1b4332]"
                  >
                    {item.label}
                    {item.dropdown && <ChevronDown className="h-3.5 w-3.5" />}
                    <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-[#52b788] transition-all group-hover:w-full" />
                  </a>
                ))}
              </div>
            </nav>

            <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
              <button
                onClick={() => setIsKannada((prev) => !prev)}
                className="inline-flex items-center rounded-full border border-[#dcece3] bg-white p-1 text-xs font-bold text-[#1b4332]"
                aria-label="Toggle language"
              >
                <span
                  className={`rounded-full px-3 py-1 transition ${
                    !isKannada ? "bg-[#f3faf5] text-[#1b4332]" : "text-[#3f6b56]"
                  }`}
                >
                  EN
                </span>
                <span
                  className={`rounded-full px-3 py-1 transition ${
                    isKannada ? "bg-[#f3faf5] text-[#1b4332]" : "text-[#3f6b56]"
                  }`}
                >
                  ಕನ್ನಡ
                </span>
              </button>

              <button className="inline-flex items-center rounded-full bg-[#1b4332] px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#245940]">
                Donate ♥
              </button>
            </div>

            <button
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d6eadc] bg-white/85 text-[#1b4332] backdrop-blur xl:hidden"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-[#e9f5ec] bg-white px-4 pb-5 pt-4 shadow-xl xl:hidden">
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl bg-[#f4f9f4] px-4 py-3 text-left text-sm font-semibold text-[#1b4332]"
                >
                  <span>{item.label}</span>
                  {item.dropdown && <ChevronDown className="h-4 w-4" />}
                </a>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                onClick={() => setIsKannada((prev) => !prev)}
                className="inline-flex items-center rounded-full border border-[#c6e5d3] bg-[#f4f9f4] p-1 text-xs font-semibold text-[#1b4332]"
              >
                <span
                  className={`rounded-full px-3 py-1 transition ${
                    !isKannada ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
                  }`}
                >
                  EN
                </span>
                <span
                  className={`rounded-full px-3 py-1 transition ${
                    isKannada ? "bg-[#1b4332] text-white" : "text-[#1b4332]"
                  }`}
                >
                  ಕನ್ನಡ
                </span>
              </button>
              <button className="inline-flex items-center rounded-full bg-[#1b4332] px-4 py-2 text-sm font-semibold text-white">
                Donate ♥
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-36 top-[460px] h-[360px] w-[360px] rounded-full bg-[#eaf5ee] blur-3xl" />
        <div className="pointer-events-none absolute -right-36 top-[720px] h-[360px] w-[360px] rounded-full bg-[#edf8f1] blur-3xl" />

        <section className="relative overflow-hidden">
          <div className="relative min-h-[520px] sm:min-h-[620px]">
            <img
              src="/bg.png"
              alt="Hands holding a plant"
              className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-transparent" />

            <div className="relative z-10 mx-auto w-full max-w-[1300px] px-4 pb-14 pt-24 sm:px-6 sm:pb-16 sm:pt-32 lg:px-8 lg:pt-36">
              <div className="max-w-2xl px-1 py-4 sm:px-4 sm:py-10">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#e9f5ec] px-3.5 py-1.5 text-xs font-bold text-[#1b4332] sm:px-4 sm:py-2 sm:text-sm">
                  Together for a Greener • One Future
                </span>

                <h1 className="mt-4 text-3xl font-extrabold uppercase leading-[1.08] text-[#133124] sm:mt-5 sm:text-5xl lg:text-[62px]">
                  AYKON
                  <br />
                  FOUNDATION TRUST <sup className="text-[0.45em] align-super">(R)</sup>
                </h1>
                <p className="mt-3 text-xl font-bold uppercase leading-tight text-[#1f472f] sm:mt-4 sm:text-[30px] lg:text-[40px]">
                  ONE EARTH • ONE FAMILY • ONE FUTURE
                </p>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#3d5a4f] sm:mt-4 sm:text-2xl lg:text-[34px] lg:leading-[1.2]">
                  Join our mission to build a greener, kinder and more sustainable world.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                  <button className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#1b4332]/30 transition hover:bg-[#245940] sm:px-7 sm:py-3.5">
                    Explore Our Work
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                  <button className="inline-flex items-center rounded-full border border-[#3b624f] bg-white px-5 py-3 text-sm font-semibold text-[#1b4332] transition hover:bg-[#f4f9f4] sm:px-7 sm:py-3.5">
                    Donate Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-20 mx-auto -mt-5 max-w-[1300px] px-4 sm:-mt-7 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#e6f3ea] bg-white px-5 py-5 shadow-[0_18px_40px_-24px_rgba(19,49,36,0.45)] sm:px-8 md:rounded-full">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-8">
              {impactStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex items-center justify-start gap-3">
                    <div className="shrink-0 rounded-2xl bg-[#eff8f2] p-2.5 text-[#1b4332] sm:p-3">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-lg font-extrabold leading-tight text-[#133124] sm:text-xl">{stat.value}</p>
                      <p className="text-xs font-medium leading-snug text-[#537065] sm:text-sm">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1300px] gap-10 px-4 pb-8 pt-14 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12 lg:px-8 lg:pt-16">
          <div>
            <h2 className="text-4xl font-bold text-[#133124] sm:text-5xl">Our Mission</h2>
            <div className="mt-1 text-[#40916c]">
              <Leaf className="h-5 w-5" />
            </div>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#3d5a4f] sm:text-[36px] sm:leading-[1.14] lg:text-[42px]">
              To create a sustainable and compassionate society through environmental action,
              education and community service.
            </p>
            <a
              href="#"
              className="mt-8 inline-flex items-center gap-2 border-b border-[#52b788] pb-1 text-sm font-bold tracking-wide text-[#1b4332]"
            >
              Learn More
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="relative lg:mt-8">
            <img
              src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80"
              alt="Lush green forest canopy"
              className="relative z-10 h-[230px] w-full rounded-[999px] object-cover object-center shadow-[0_24px_70px_-35px_rgba(19,49,36,0.55)] sm:h-[280px] lg:h-[250px]"
            />
          </div>
        </section>

        <section id="about-us" className="mx-auto max-w-[1300px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="rounded-[2rem] border border-[#deede4] bg-gradient-to-br from-[#f7fcf8] via-white to-[#edf8f1] p-5 sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#e9f5ec] px-4 py-2 text-xs font-bold text-[#1b4332] sm:text-sm">
                  <Target className="h-4 w-4 shrink-0" />
                  <span>
                    About AYKON Foundation Trust <sup>(R)</sup>
                  </span>
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#133124] sm:text-5xl">
                  Professional, people-led, and impact-focused.
                </h2>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3a5a4d] sm:text-xl">
                  AYKON Foundation Trust <sup>(R)</sup> is a mission-driven non-profit dedicated to
                  environmental stewardship, social responsibility, and education. We partner
                  with volunteers, institutions, and local communities to deliver measurable,
                  long-term outcomes.
                </p>
              </div>

              <div className="rounded-3xl border border-[#dbece2] bg-white p-6 shadow-[0_18px_40px_-30px_rgba(27,67,50,0.55)]">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2e6d50]">
                  Core Principle
                </p>
                <p className="mt-2 text-2xl font-bold text-[#153728]">
                  One Earth • One Family • One Future
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#4a6759]">
                  Every initiative is designed to be transparent, community-oriented, and
                  sustainable for future generations.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {aboutCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.title}
                    className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-[0_18px_40px_-30px_rgba(27,67,50,0.55)]"
                  >
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-2xl font-bold text-[#153728]">{card.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-[#3b5d4f]">
                      {card.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="relative bg-gradient-to-b from-white to-[#f6fbf7] py-16 sm:py-20">
          <div className="pointer-events-none absolute right-0 top-14 h-[260px] w-[220px] bg-[radial-gradient(circle_at_100%_0%,#d6efdf_0,#d6efdf_30%,transparent_70%)] opacity-80" />
          <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-[#133124] sm:text-5xl lg:text-6xl">Our Initiatives</h2>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#40916c] sm:text-base">
                Plant • Protect • Empower
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {initiativeCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.title}
                    className="group rounded-2xl border border-[#d9eadf] bg-white p-6 text-center shadow-[0_18px_35px_-28px_rgba(27,67,50,0.7)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_45px_-26px_rgba(27,67,50,0.65)]"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332] transition group-hover:bg-[#1b4332] group-hover:text-white">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="mt-5 text-[22px] font-bold leading-tight text-[#1f3f31] sm:text-[26px]">
                      {card.title}
                    </h3>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1300px] px-4 pb-14 pt-2 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-[#1b4332] px-6 py-10 shadow-[0_25px_60px_-30px_rgba(19,49,36,0.7)] sm:px-10 lg:px-12">
            <div className="absolute -left-20 -top-20 h-52 w-52 rounded-full bg-[#52b788]/30 blur-3xl" />
            <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#40916c]/25 blur-3xl" />
            <Globe2 className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 text-white/15 sm:-right-5 sm:-top-5 sm:h-44 sm:w-44 sm:text-white/20" />

            <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white">
                  <Leaf className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                  Let&apos;s build a greener tomorrow together.
                </h3>
                <p className="mt-3 max-w-2xl text-sm text-[#d3ecd8] sm:text-base">
                  Support our cause through donations, volunteering or membership.
                </p>
              </div>
              <button className="inline-flex items-center gap-2 self-start rounded-full bg-white px-6 py-3 text-sm font-bold text-[#1b4332] transition hover:bg-[#e9f5ec] lg:self-center">
                Get Involved
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#133124] text-white">
        <div className="mx-auto grid max-w-[1300px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
          <div>
            <div className="flex items-center">
              <Image
                src="/logo.png"
                alt="AYKON logo"
                width={132}
                height={132}
                className="h-28 w-auto object-contain"
              />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#ebf7ee]">
              <li>Home</li>
              <li>About Us</li>
              <li>Events</li>
              <li>Gallery</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
              Get Involved
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#ebf7ee]">
              <li>Donate</li>
              <li>Become a Member</li>
              <li>Volunteer</li>
              <li>Contact</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
              Follow Us
            </h4>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="#"
                aria-label="YouTube"
                className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="X"
                className="rounded-full border border-white/20 p-2 text-[#d9efe0] transition hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.12em] text-[#9fd9b6]">
              Contact Us
            </h4>
            <div className="mt-4 space-y-3 text-sm text-[#ebf7ee]">
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#9fd9b6]" />
                +91 98765 43210
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#9fd9b6]" />
                info@aykonfoundation.org
              </p>
              <button className="inline-flex items-center gap-2 rounded-full border border-[#7bb794] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10">
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1300px] flex-col items-start justify-between gap-3 px-4 py-4 text-xs text-[#c6e2cf] sm:px-6 md:flex-row md:items-center lg:px-8">
            <p>
              © 2025 AYKON Foundation Trust <sup>(R)</sup>. All rights reserved.
            </p>
            <p>Privacy Policy | Terms &amp; Conditions</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
