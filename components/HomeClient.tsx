"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Eye,
  FileCheck2,
  HandHeart,
  Heart,
  Leaf,
  MapPin,
  ShieldCheck,
  Sprout,
  TreePine,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/lib/i18n";

export type HomeStats = {
  treesPlanted: number;
  approvedProjects: number;
  upcomingEvents: number;
  activeVolunteers: number;
  dbConnected: boolean;
};

export type FeaturedProject = {
  id: string;
  slug: string;
  title: string;
  titleKn: string | null;
  location: string;
  treesPlanted: number;
  targetTrees: number;
  category: string;
};

export type HomeSupporter = {
  id: string;
  name: string;
  avatarUrl: string | null;
  badge: "DONOR" | "MEMBER";
  detail: string;
  subtext: string;
};

const coreValues = [
  {
    num: "01",
    title: "Respect for Nature",
    titleKn: "ಪ್ರಕೃತಿಗೆ ಗೌರವ",
    description: "Recognising the importance of ecosystems, trees, water, and biodiversity.",
    descriptionKn: "ಪರಿಸರ ವ್ಯವಸ್ಥೆಗಳು, ಮರಗಳು, ನೀರು ಮತ್ತು ಜೀವವೈವಿಧ್ಯದ ಮಹತ್ವವನ್ನು ಗುರುತಿಸುವುದು.",
    icon: Leaf,
  },
  {
    num: "02",
    title: "Humanity & Inclusion",
    titleKn: "ಮಾನವೀಯತೆ ಮತ್ತು ಒಳಗೊಳ್ಳುವಿಕೆ",
    description: "Welcoming people across backgrounds and differences.",
    descriptionKn: "ಎಲ್ಲಾ ಹಿನ್ನೆಲೆ ಮತ್ತು ವ್ಯತ್ಯಾಸಗಳ ಜನರನ್ನು ಸ್ವಾಗತಿಸುವುದು.",
    icon: Heart,
  },
  {
    num: "03",
    title: "Integrity",
    titleKn: "ಸಮಗ್ರತೆ ಮತ್ತು ಪ್ರಾಮಾಣಿಕತೆ",
    description: "Acting honestly and communicating responsibly.",
    descriptionKn: "ಪ್ರಾಮಾಣಿಕವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುವುದು ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತವಾಗಿ ಸಂವಹನ ನಡೆಸುವುದು.",
    icon: ShieldCheck,
  },
  {
    num: "04",
    title: "Participation",
    titleKn: "ಭಾಗವಹಿಸುವಿಕೆ",
    description: "Encouraging volunteers, youth, communities, and institutions to contribute.",
    descriptionKn: "ಸ್ವಯಂಸೇವಕರು, ಯುವಕರು, ಸಮುದಾಯಗಳು ಮತ್ತು ಸಂಸ್ಥೆಗಳನ್ನು ಕೊಡುಗೆ ನೀಡಲು ಪ್ರೋತ್ಸಾಹಿಸುವುದು.",
    icon: Users,
  },
  {
    num: "05",
    title: "Transparency",
    titleKn: "ಪಾರದರ್ಶಕತೆ",
    description: "Maintaining proper records and reporting activities and use of funds.",
    descriptionKn: "ಸರಿಯಾದ ದಾಖಲೆಗಳನ್ನು ನಿರ್ವಹಿಸುವುದು ಮತ್ತು ಚಟುವಟಿಕೆಗಳು ಹಾಗೂ ನಿಧಿ ಬಳಕೆಯನ್ನು ವರದಿ ಮಾಡುವುದು.",
    icon: Eye,
  },
  {
    num: "06",
    title: "Long-Term Thinking",
    titleKn: "ದೀರ್ಘಕಾಲೀನ ಚಿಂತನೆ",
    description: "Supporting initiatives designed for sustained impact.",
    descriptionKn: "ನಿರಂತರ ಪರಿಣಾಮಕ್ಕಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಉಪಕ್ರಮಗಳನ್ನು ಬೆಂಬಲಿಸುವುದು.",
    icon: Sprout,
  },
];

const focusAreas = [
  { en: "Nature Protection & Conservation", kn: "ಪ್ರಕೃತಿ ರಕ್ಷಣೆ ಮತ್ತು ಸಂರಕ್ಷಣೆ" },
  { en: "Tree Plantation & Green Initiatives", kn: "ಸಸಿ ನೆಡುವಿಕೆ ಮತ್ತು ಹಸಿರು ಉಪಕ್ರಮಗಳು" },
  { en: "Environmental Awareness", kn: "ಪರಿಸರ ಜಾಗೃತಿ" },
  { en: "Sustainable Mobility & Practices", kn: "ಸುಸ್ಥಿರ ಚಲನಶೀಲತೆ ಮತ್ತು ಅಭ್ಯಾಸಗಳು" },
  { en: "Youth Participation", kn: "ಯುವಜನರ ಭಾಗವಹಿಸುವಿಕೆ" },
  { en: "Women Empowerment", kn: "ಮಹಿಳಾ ಸಬಲೀಕರಣ" },
  { en: "Community Welfare", kn: "ಸಮುದಾಯ ಕಲ್ಯಾಣ" },
  { en: "Health, Wellness & Education", kn: "ಆರೋಗ್ಯ, ಯೋಗಕ್ಷೇಮ ಮತ್ತು ಶಿಕ್ಷಣ" },
];

const proposedProgrammes = [
  { title: "AYKON Green Movement", titleKn: "ಐಕಾನ್ ಹಸಿರು ಆಂದೋಲನ", href: "/initiatives" },
  {
    title: "Green Karnataka / Green India Initiatives",
    titleKn: "ಹಸಿರು ಕರ್ನಾಟಕ / ಹಸಿರು ಭಾರತ ಉಪಕ್ರಮಗಳು",
    href: "/projects",
  },
  { title: "Tree Retreat & Nature Spaces", titleKn: "ಟ್ರೀ ರಿಟ್ರೀಟ್ ಮತ್ತು ಪ್ರಕೃತಿ ತಾಣಗಳು", href: "/initiatives" },
  { title: "AYKON Green Leaders", titleKn: "ಐಕಾನ್ ಹಸಿರು ನಾಯಕರು", href: "/volunteer" },
  { title: "Youth & Volunteer Programmes", titleKn: "ಯುವ ಮತ್ತು ಸ್ವಯಂಸೇವಕ ಕಾರ್ಯಕ್ರಮಗಳು", href: "/volunteer" },
  {
    title: "Women Empowerment Initiatives",
    titleKn: "ಮಹಿಳಾ ಸಬಲೀಕರಣ ಮತ್ತು ಸುರಕ್ಷತಾ ಉಪಕ್ರಮಗಳು",
    href: "/women-empowerment",
  },
  {
    title: "Community Welfare Projects",
    titleKn: "ಸಮುದಾಯ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು",
    href: "/initiatives/social-welfare",
  },
  {
    title: "AYKON Academy (Learning & Awareness Platform)",
    titleKn: "ಐಕಾನ್ ಅಕಾಡೆಮಿ (ಕಲಿಕೆ ಮತ್ತು ಜಾಗೃತಿ ವೇದಿಕೆ)",
    href: "/academy",
  },
  {
    title: "AYKON Studios (Creative Media Initiative)",
    titleKn: "ಐಕಾನ್ ಸ್ಟುಡಿಯೋಸ್ (ಸೃಜನಶೀಲ ಮಾಧ್ಯಮ ಉಪಕ್ರಮ)",
    href: "/media/gallery",
  },
];

const longTermConcepts = [
  { en: "Meditation and wellness centre.", kn: "ಧ್ಯಾನ ಮತ್ತು ಯೋಗಕ್ಷೇಮ ಕೇಂದ್ರ." },
  { en: "Tree Retreat Temple and sacred tree conservation.", kn: "ಟ್ರೀ ರಿಟ್ರೀಟ್ ದೇವಾಲಯ ಮತ್ತು ಪವಿತ್ರ ಮರಗಳ ಸಂರಕ್ಷಣೆ." },
  { en: "One Earth Plaza celebrating humanity and unity.", kn: "ಮಾನವೀಯತೆ ಮತ್ತು ಏಕತೆಯನ್ನು ಆಚರಿಸುವ ಒನ್ ಅರ್ಥ್ ಪ್ಲಾಜಾ." },
  { en: "Organic farming and medicinal plant gardens.", kn: "ಸಾವಯವ ಕೃಷಿ ಮತ್ತು ಔಷಧೀಯ ಸಸ್ಯ ತೋಟಗಳು." },
  { en: "Ayurveda and naturopathy wellness facilities.", kn: "ಆಯುರ್ವೇದ ಮತ್ತು ಪ್ರಕೃತಿ ಚಿಕಿತ್ಸಾ ಸೌಲಭ್ಯಗಳು." },
  { en: "Eco-friendly accommodation and nature retreats.", kn: "ಪರಿಸರ ಸ್ನೇಹಿ ವಸತಿ ಮತ್ತು ಪ್ರಕೃತಿ ವಿಶ್ರಾಂತಿ ತಾಣಗಳು." },
  { en: "Peace and meditation spaces.", kn: "ಶಾಂತಿ ಮತ್ತು ಧ್ಯಾನದ ಸ್ಥಳಗಳು." },
  { en: "Water conservation and natural landscaping.", kn: "ಜಲ ಸಂರಕ್ಷಣೆ ಮತ್ತು ನೈಸರ್ಗಿಕ ಭೂದೃಶ್ಯ." },
  { en: "Environmental research and educational facilities.", kn: "ಪರಿಸರ ಸಂಶೋಧನೆ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ಸೌಲಭ್ಯಗಳು." },
  { en: "Animal care and indigenous breed conservation.", kn: "ಪ್ರಾಣಿ ಆರೈಕೆ ಮತ್ತು ದೇಶೀಯ ತಳಿ ಸಂರಕ್ಷಣೆ." },
  { en: "Nature trails and biodiversity conservation.", kn: "ಪ್ರಕೃತಿ ಹಾದಿಗಳು ಮತ್ತು ಜೀವವೈವಿಧ್ಯ ಸಂರಕ್ಷಣೆ." },
  { en: "Community dining and educational programmes.", kn: "ಸಮುದಾಯ ಭೋಜನ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ಕಾರ್ಯಕ್ರಮಗಳು." },
];

export function HomeClient({
  featuredProjects,
  supporters = [],
}: {
  stats: HomeStats;
  featuredProjects: FeaturedProject[];
  supporters?: HomeSupporter[];
}) {
  const { lang, pick, t } = useLanguage();
  const [showAllValues, setShowAllValues] = useState(false);
  const [initiativeTab, setInitiativeTab] = useState<
    "active" | "focus" | "proposed" | "vision"
  >("active");

  const trustHighlights = [
    {
      title: pick("Registered Trust", "ನೋಂದಾಯಿತ ಟ್ರಸ್ಟ್"),
      detail: pick("Reg. No: MGT-4-00268-2026-27", "ನೋಂದಣಿ ಸಂಖ್ಯೆ: MGT-4-00268-2026-27"),
      icon: FileCheck2,
    },
    {
      title: pick("Active Initiative", "ಸಕ್ರಿಯ ಉಪಕ್ರಮ"),
      detail: pick("Nature-Protection Drive", "ಪ್ರಕೃತಿ-ರಕ್ಷಣಾ ಅಭಿಯಾನ"),
      icon: TreePine,
    },
    {
      title: pick("Headquarters", "ಮುಖ್ಯ ಕಚೇರಿ"),
      detail: pick("Mangalore, Karnataka", "ಮಂಗಳೂರು, ಕರ್ನಾಟಕ"),
      icon: MapPin,
    },
    {
      title: pick("Accountability", "ಹೊಣೆಗಾರಿಕೆ"),
      detail: pick("Transparent & Verified Reporting", "ಪಾರದರ್ಶಕ ಮತ್ತು ದೃಢೀಕೃತ ವರದಿ"),
      icon: ShieldCheck,
    },
  ];

  const visibleValues = showAllValues ? coreValues : coreValues.slice(0, 3);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-white text-[#133124]">
      <Navbar />

      <main className="relative flex-1 overflow-hidden">
        <img
          src="/left.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-0 w-16 select-none opacity-25 mix-blend-multiply sm:w-28 sm:opacity-55 md:w-40 lg:w-56 lg:opacity-80"
        />
        <img
          src="/right.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-0 w-16 select-none opacity-25 mix-blend-multiply sm:w-28 sm:opacity-55 md:w-40 lg:w-56 lg:opacity-80"
        />
        <div className="pointer-events-none absolute -left-36 top-[460px] z-0 h-[360px] w-[360px] rounded-full bg-[#eaf5ee] opacity-60 blur-3xl" />
        <div className="pointer-events-none absolute -right-36 top-[720px] z-0 h-[360px] w-[360px] rounded-full bg-[#edf8f1] opacity-60 blur-3xl" />

        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="relative min-h-[520px] sm:min-h-[600px]">
            <img
              src="/bg.png"
              alt="Hands holding a plant"
              className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-transparent" />

            <div className="relative z-10 mx-auto w-full max-w-[1300px] px-4 pb-14 pt-24 sm:px-6 sm:pb-16 sm:pt-32 lg:px-8 lg:pt-36">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="max-w-2xl px-1 py-4 sm:px-4 sm:py-8"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d6eadc] bg-[#e9f5ec] px-3.5 py-1.5 text-xs font-bold text-[#1b4332] sm:px-4 sm:py-2 sm:text-sm">
                  {t.brand.pill}
                </span>

                <h1 className="mt-4 text-3xl font-extrabold uppercase leading-[1.08] text-[#133124] sm:mt-5 sm:text-5xl lg:text-[62px]">
                  {t.brand.name} <sup className="align-super text-[0.45em]">(R)</sup>
                </h1>
                <p className="mt-3 text-sm font-bold uppercase leading-tight tracking-wide text-[#1f472f] sm:mt-4 sm:text-xl lg:whitespace-nowrap lg:text-[25px]">
                  {t.brand.tagline}
                </p>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#133124] sm:mt-4 sm:text-2xl lg:text-[30px] lg:leading-[1.25]">
                  {t.brand.heroDesc}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                  <Link
                    href="/initiatives"
                    style={{ color: "#ffffff" }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#1b4332]/30 transition hover:bg-[#245940] sm:px-7 sm:py-3.5"
                  >
                    {t.brand.exploreWork}
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                  <Link
                    href="/donate"
                    className="inline-flex items-center rounded-full border border-[#3b624f] bg-white px-5 py-3 text-sm font-semibold text-[#1b4332] transition hover:bg-[#f4f9f4] sm:px-7 sm:py-3.5"
                  >
                    {t.brand.donateNow}
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Floating 4-Column Bar — Authentic Trust Highlights */}
        <section className="relative z-20 mx-auto -mt-5 max-w-[1300px] px-4 sm:-mt-7 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#e6f3ea] bg-white px-5 py-5 shadow-[0_18px_40px_-24px_rgba(19,49,36,0.45)] sm:px-8 md:rounded-full">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-8">
              {trustHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-center justify-start gap-3">
                    <div className="shrink-0 rounded-2xl bg-[#eff8f2] p-2.5 text-[#1b4332] sm:p-3">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold leading-tight text-[#133124] sm:text-base">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium leading-snug text-[#1b4332]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Our Mission */}
        <section className="relative z-10 mx-auto grid max-w-[1300px] gap-10 px-5 pb-8 pt-14 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12 lg:px-8 lg:pt-16">
          <div>
            <h2 className="text-4xl font-bold text-[#133124] sm:text-5xl">
              {t.home.missionTitle}
            </h2>
            <div className="mt-2 text-[#40916c]">
              <Leaf className="h-5 w-5" />
            </div>
            <p className="mt-4 max-w-xl text-lg font-medium leading-relaxed text-[#133124] sm:text-[30px] sm:leading-[1.22] lg:text-[34px]">
              {t.home.missionBody}
            </p>
            <Link
              href="/foundation"
              className="mt-8 inline-flex items-center gap-2 border-b border-[#52b788] pb-1 text-sm font-bold tracking-wide text-[#1b4332]"
            >
              {t.home.learnMore}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative lg:mt-8">
            <img
              src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80"
              alt="Lush green forest canopy"
              className="relative z-10 h-[230px] w-full rounded-[999px] object-cover object-center shadow-[0_24px_70px_-35px_rgba(19,49,36,0.55)] sm:h-[280px] lg:h-[250px]"
            />
          </div>
        </section>

        {/* About Us, Vision & 6 Core Values */}
        <section id="about-us" className="relative overflow-hidden border-y border-[#e8ece7] bg-[#f7fcf8] py-12 sm:py-20">
          <img
            src="/1.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 top-0 z-0 h-full w-14 -scale-x-100 select-none object-cover opacity-25 mix-blend-multiply sm:w-20 sm:opacity-45 xl:w-28 xl:opacity-70 2xl:w-40"
          />
          <div className="relative z-10 mx-auto grid max-w-[1140px] gap-8 px-5 sm:gap-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
                {t.home.aboutBadge} <sup>(R)</sup> • Reg. No: MGT-4-00268-2026-27
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#133124] sm:text-5xl sm:leading-[1.08]">
                {t.home.aboutHeadline}
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#133124] sm:text-lg">
                {t.home.aboutDesc}
              </p>

              <div className="mt-8 border-l-2 border-[#40916c] pl-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#40916c]">
                  {t.home.corePrinciple}
                </p>
                <p className="mt-1 text-lg font-bold tracking-wide text-[#133124]">
                  {t.home.corePrincipleDesc}
                </p>
                <p className="mt-2 text-xs font-semibold text-[#1b4332]">
                  Registered at Sub-Registrar Office, Mangalore, Dakshina Kannada, Karnataka •
                  Founder &amp; CEO: Ajay Kumar
                </p>
              </div>
            </div>

            <div>
              <div className="divide-y divide-[#e1e7e1] border-y border-[#e1e7e1]">
                {visibleValues.map((val) => {
                  const Icon = val.icon;
                  return (
                    <div key={val.title} className="flex items-start gap-4 py-5">
                      <span className="mt-0.5 font-mono text-xs font-bold text-[#40916c]">
                        {val.num}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-[#1b4332]" />
                          <h3 className="text-base font-bold text-[#133124] sm:text-lg">
                            {pick(val.title, val.titleKn)}
                          </h3>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#1b4332]">
                          {pick(val.description, val.descriptionKn)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setShowAllValues((prev) => !prev)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b4332] hover:underline"
              >
                {showAllValues
                  ? pick("Show Fewer Core Values", "ಕಡಿಮೆ ಮೌಲ್ಯಗಳನ್ನು ತೋರಿಸಿ")
                  : pick("View All 6 Core Values", "ಎಲ್ಲಾ 6 ಮೂಲ ಮೌಲ್ಯಗಳನ್ನು ನೋಡಿ")}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Approved Featured Projects (Live from DB when available) */}
        {featuredProjects.length > 0 && (
          <section className="mx-auto max-w-[1300px] px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#40916c]">
                  {t.home.verifiedImpactTitle}
                </p>
                <h2 className="mt-1 text-3xl font-bold text-[#133124]">
                  Verified Project Records
                </h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1b4332] hover:underline"
              >
                View all projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {featuredProjects.map((proj) => (
                <Link
                  key={proj.id}
                  href="/projects"
                  className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                    {proj.category}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-[#133124]">
                    {lang === "kn" && proj.titleKn ? proj.titleKn : proj.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#1b4332]">{proj.location}</p>
                  <p className="mt-4 text-sm font-semibold text-[#1b4332]">
                    {proj.treesPlanted.toLocaleString("en-IN")} /{" "}
                    {proj.targetTrees.toLocaleString("en-IN")} trees planted
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Our Initiatives — Interactive Tabs Preserving Clean Aesthetic */}
        <section className="relative z-10 py-16 sm:py-20">
          <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
                  {t.home.initiativesSub}
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#133124] sm:text-5xl">
                  {t.home.initiativesTitle}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "active", label: pick("Active Drive", "ಸಕ್ರಿಯ ಅಭಿಯಾನ") },
                  { id: "focus", label: pick("8 Focus Areas", "8 ಪ್ರಮುಖ ಕ್ಷೇತ್ರಗಳು") },
                  { id: "proposed", label: pick("Proposed Programmes", "ಪ್ರಸ್ತಾವಿತ ಕಾರ್ಯಕ್ರಮಗಳು") },
                  { id: "vision", label: pick("Long-Term Vision", "ದೀರ್ಘಕಾಲೀನ ದೃಷ್ಟಿ") },
                ].map((tabItem) => (
                  <button
                    key={tabItem.id}
                    type="button"
                    onClick={() =>
                      setInitiativeTab(tabItem.id as "active" | "focus" | "proposed" | "vision")
                    }
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      initiativeTab === tabItem.id
                        ? "bg-[#1b4332] text-white"
                        : "border border-[#dcece3] bg-[#f7fcf8] text-[#1b4332] hover:bg-[#e9f5ec]"
                    }`}
                  >
                    {tabItem.label}
                  </button>
                ))}
              </div>
            </div>

            {initiativeTab === "active" && (
              <div className="mt-10 grid gap-8 border-y border-[#dce6de] py-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                    <span className="h-2 w-2 rounded-full bg-[#40916c]" />
                    Active / Ongoing
                  </span>
                  <h3 className="mt-4 text-2xl font-bold text-[#133124] sm:text-3xl">
                    Nature-Protection Drive (Mangalore &amp; Surrounding Areas)
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#133124]">
                    Commenced to build environmental awareness, connect with local stakeholders and
                    volunteers, identify plantation locations, and track sapling survival with photo
                    and location verification.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/projects"
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b4332] hover:underline"
                    >
                      View Plantation Records <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/volunteer"
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#40916c] hover:underline"
                    >
                      Join as Volunteer <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                <div className="border-l-2 border-[#40916c] bg-[#f7fcf8] p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#40916c]">
                    Impact Reporting Principle
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#133124]">
                    Every public report separates <strong>Planned</strong>,{" "}
                    <strong>Underway</strong>, and <strong>Verified Completed</strong> outcomes—with
                    photo and location verification for saplings.
                  </p>
                </div>
              </div>
            )}

            {initiativeTab === "focus" && (
              <div className="mt-10 grid divide-y divide-[#dce6de] border-y border-[#dce6de] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
                {focusAreas.map((area, idx) => (
                  <div key={area.en} className="p-6">
                    <span className="font-mono text-xs font-bold text-[#40916c]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 text-base font-bold leading-snug text-[#133124]">
                      {pick(area.en, area.kn)}
                    </h3>
                  </div>
                ))}
              </div>
            )}

            {initiativeTab === "proposed" && (
              <div className="mt-10 grid gap-4 border-y border-[#dce6de] py-8 sm:grid-cols-2 lg:grid-cols-3">
                {proposedProgrammes.map((prog) => (
                  <Link
                    key={prog.title}
                    href={prog.href}
                    className="group flex flex-col justify-between rounded-2xl border border-[#dcece3] bg-white p-5 transition hover:bg-[#f7fcf8]"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-[#f4f9f4] px-2.5 py-1 text-[11px] font-bold text-[#1b4332]">
                        {pick("Proposed / Upcoming", "ಪ್ರಸ್ತಾವಿತ / ಮುಂಬರುವ")}
                      </span>
                      <h3 className="mt-3 text-base font-bold text-[#133124]">
                        {pick(prog.title, prog.titleKn)}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1b4332]">
                      {t.home.learnMore} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {initiativeTab === "vision" && (
              <div className="mt-10 border-y border-[#dce6de] py-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full border border-[#c6e5d3] bg-[#f7fcf8] px-3 py-1 text-[11px] font-bold text-[#40916c]">
                      {pick("Long-Term Aspirational Concept", "ದೀರ್ಘಕಾಲೀನ ಮಹತ್ವಾಕಾಂಕ್ಷೆಯ ಪರಿಕಲ್ಪನೆ")}
                    </span>
                    <h3 className="mt-2 text-2xl font-bold text-[#133124]">
                      {pick(
                        "AYKON One Earth Campus – Long-Term Vision",
                        "ಐಕಾನ್ ಒನ್ ಅರ್ಥ್ ಕ್ಯಾಂಪಸ್ – ದೀರ್ಘಕಾಲೀನ ದೃಷ್ಟಿ"
                      )}
                    </h3>
                  </div>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {longTermConcepts.map((concept) => (
                    <div
                      key={concept.en}
                      className="rounded-xl border border-[#dcece3] bg-[#f7fcf8] px-4 py-3 text-sm font-medium text-[#133124]"
                    >
                      • {pick(concept.en, concept.kn)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Join as a Member or Volunteer — Promotional Conversion Section */}
        <section className="relative z-10 overflow-hidden border-t border-[#e8ece7] bg-[#f7fcf8] py-12 sm:py-20">
          <img
            src="/1.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 top-0 z-0 h-full w-14 -scale-x-100 select-none object-cover opacity-25 mix-blend-multiply sm:w-20 sm:opacity-45 xl:w-28 xl:opacity-70 2xl:w-40"
          />
          <div className="relative z-10 mx-auto max-w-[1140px] px-5 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
                {pick("Be Part of the Change", "ಬದಲಾವಣೆಯ ಭಾಗವಾಗಿರಿ")}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#133124] sm:text-5xl">
                {pick("Join AYKON as a Member or Volunteer", "ಸದಸ್ಯರಾಗಿ ಅಥವಾ ಸ್ವಯಂಸೇವಕರಾಗಿ ಐಕಾನ್ ಸೇರಿ")}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#133124] sm:text-lg">
                {pick(
                  "Whether you want to lead on the ground in our Nature-Protection Drives or support long-term environmental and community initiatives, there is a place for you.",
                  "ನಮ್ಮ ಪ್ರಕೃತಿ-ರಕ್ಷಣಾ ಅಭಿಯಾನಗಳಲ್ಲಿ ನೇರವಾಗಿ ಭಾಗವಹಿಸಲು ಅಥವಾ ದೀರ್ಘಕಾಲೀನ ಪರಿಸರ ಮತ್ತು ಸಮುದಾಯ ಉಪಕ್ರಮಗಳನ್ನು ಬೆಂಬಲಿಸಲು ನಿಮಗಾಗಿ ಇಲ್ಲಿ ಅವಕಾಶವಿದೆ."
                )}
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-7 shadow-sm sm:p-9">
                <div>
                  <span className="inline-block rounded-full bg-[#e9f5ec] px-3.5 py-1 text-xs font-bold text-[#1b4332]">
                    Membership
                  </span>
                  <h3 className="mt-4 text-2xl font-extrabold text-[#133124]">
                    Become an Official Member
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#133124]">
                    Stand with AYKON FOUNDATION TRUST (R) across Student, Annual, Lifetime, and
                    Patron tiers.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#1b4332]">
                    <li>• Official Digital Membership Card in your Member Portal</li>
                    <li>• Priority invitations to drives, workshops &amp; trust events</li>
                    <li>• Verified donation history &amp; downloadable PDF receipts</li>
                  </ul>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/auth/member/login?mode=signup"
                    style={{ color: "#ffffff" }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#245940]"
                  >
                    Join as a Member
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/membership"
                    className="inline-flex items-center rounded-full border border-[#dcece3] px-5 py-3 text-xs font-bold text-[#1b4332] transition hover:bg-[#f4f9f4]"
                  >
                    Explore Tiers
                  </Link>
                </div>
              </div>

              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#133124] p-7 text-white shadow-sm sm:p-9">
                <img
                  src="/image.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#133124]/95 via-[#133124]/85 to-[#133124]/70" />
                <div className="relative z-10">
                  <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#9fd9b6]">
                    Volunteering
                  </span>
                  <h3 className="mt-4 text-2xl font-extrabold text-white">
                    Volunteer With Us on the Ground
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#cfe5d7]">
                    Contribute your time and skills to tree plantation, awareness campaigns, and
                    community welfare.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#ebf7ee]">
                    <li>• Join Nature-Protection Drives in Mangalore &amp; surrounding areas</li>
                    <li>• Track verified volunteer hours &amp; event attendance</li>
                    <li>• Earn an official downloadable Volunteer Service Certificate</li>
                  </ul>
                </div>
                <div className="relative z-10 mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/auth/volunteer/login?mode=signup"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#133124] transition hover:bg-[#e9f5ec]"
                  >
                    {pick("Join as a Volunteer", "ಸ್ವಯಂಸೇವಕರಾಗಿ ಸೇರಿ")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/volunteer"
                    style={{ color: "#ffffff" }}
                    className="inline-flex items-center rounded-full border border-white/30 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    How It Works
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Moving Donors & Members Wall (Right to Left) */}
        {supporters.length > 0 && (
          <section className="relative z-10 overflow-hidden bg-[#f7fcf8] py-14 sm:py-16">
            <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                    {pick("Community Wall", "ಸಮುದಾಯ ಗೋಡೆ")}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-[#133124] sm:text-3xl">
                    {pick("Our Valued Donors & Members", "ನಮ್ಮ ಗೌರವಾನ್ವಿತ ದಾನಿಗಳು ಮತ್ತು ಸದಸ್ಯರು")}
                  </h2>
                </div>
                <Link
                  href="/donate"
                  className="text-xs font-bold text-[#1b4332] underline hover:text-[#40916c]"
                >
                  {pick("Contribute Now", "ಈಗಲೇ ಕೊಡುಗೆ ನೀಡಿ")}
                </Link>
              </div>
            </div>

            <div className="relative w-full overflow-hidden">
              <div className="animate-marquee-rtl gap-5 px-4">
                {[...supporters, ...supporters].map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="flex w-72 shrink-0 items-center gap-3.5 rounded-2xl border border-[#dcece3] bg-white p-4 shadow-sm"
                  >
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 rounded-full border-2 border-[#40916c] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1b4332] text-base font-extrabold text-white">
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-extrabold text-[#133124]">
                          {item.name}
                        </p>
                        <span className="shrink-0 rounded-full bg-[#e9f5ec] px-2 py-0.5 text-[10px] font-bold text-[#1b4332]">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-extrabold text-[#1b4332]">{item.detail}</p>
                      <p className="truncate text-[11px] text-[#2d6a4f]">{item.subtext}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Refined Editorial CTA */}
        <section className="relative z-10 mx-auto max-w-[1300px] px-4 pb-16 pt-10 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border-t-2 border-[#40916c] bg-[#133124] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
            <img
              src="/image.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#133124]/90 via-[#133124]/75 to-[#133124]/55" />
            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9fd9b6]">
                  {t.brand.tagline}
                </p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {t.home.ctaTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#cfe5d7] sm:text-base">
                  {t.home.ctaDesc}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/auth/volunteer/login?mode=signup"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#133124] transition hover:bg-[#e9f5ec]"
                >
                  {pick("Join as Volunteer", "ಸ್ವಯಂಸೇವಕರಾಗಿ ಸೇರಿ")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth/member/login?mode=signup"
                  style={{ color: "#ffffff" }}
                  className="inline-flex items-center rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  {t.nav.becomeMember}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
