"use client";

import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import {
  ArrowRight,
  BookOpen,
  Globe2,
  HandHeart,
  ShieldCheck,
  Sprout,
  TreePine,
  Users,
} from "lucide-react";

const initiatives = [
  {
    num: "01",
    id: "tree-plantation",
    title: "Tree Plantation & Green Initiative",
    goal: "Plant Today, Protect Tomorrow.",
    intro:
      "AYKON Foundation Trust aims to increase green cover through tree plantation drives, native species conservation and community participation.",
    bullets: [
      "Large-scale tree plantation campaigns.",
      "Planting trees in schools, colleges and public spaces.",
      "Distribution of free saplings.",
      "Fruit-bearing and medicinal plant cultivation.",
      "Tree adoption and sponsorship programmes.",
      "Monitoring and maintaining planted saplings.",
      "Creating awareness about the importance of trees.",
    ],
    vision:
      "Build greener communities and create a healthier environment for future generations.",
    href: "/projects",
    cta: "View Plantation Projects",
    icon: TreePine,
  },
  {
    num: "02",
    id: "environmental-projects",
    title: "Environmental Protection Projects",
    goal: "Protect Nature, Preserve Life.",
    intro:
      "We are committed to protecting the environment through sustainable practices and public awareness.",
    bullets: [
      "Lake, river and waterbody conservation.",
      "Water conservation and rainwater harvesting.",
      "Beach and public-area cleaning campaigns.",
      "Plastic-free environment awareness.",
      "Waste segregation and recycling awareness.",
      "Biodiversity and wildlife protection.",
      "Renewable energy and eco-friendly initiatives.",
      "Promoting electric vehicles and sustainable transportation.",
    ],
    vision:
      "Create environmentally responsible communities where development and nature exist together.",
    href: "/initiatives/environmental-projects",
    cta: "Explore Environmental Work",
    icon: Globe2,
  },
  {
    num: "03",
    id: "social-welfare",
    title: "Social Welfare & Humanity",
    goal: "Humanity Above Everything.",
    intro:
      "AYKON Foundation Trust believes that every individual deserves dignity, care and opportunities for a better life.",
    bullets: [
      "Food distribution for underprivileged families.",
      "Support for orphaned and vulnerable children.",
      "Assistance for senior citizens.",
      "Educational assistance for deserving students.",
      "Medical assistance and health awareness camps.",
      "Emergency relief during natural disasters.",
      "Support for differently-abled individuals.",
      "Community welfare and humanitarian activities.",
    ],
    vision: "Build a compassionate society where nobody feels forgotten or left behind.",
    href: "/initiatives/social-welfare",
    cta: "Explore Social Welfare",
    icon: HandHeart,
  },
  {
    num: "04",
    id: "education",
    title: "Education & AYKON Academy",
    goal: "Educate, Empower and Inspire.",
    intro:
      "We believe education and practical knowledge are powerful tools for transforming society. AYKON Academy aims to provide learning opportunities for students, youth and communities.",
    bullets: [
      "Environmental education.",
      "Youth leadership development.",
      "Personality development workshops.",
      "Digital literacy and computer education.",
      "Skill development programmes.",
      "Entrepreneurship awareness.",
      "Career guidance and motivational sessions.",
      "Workshops on sustainability and social responsibility.",
      "Volunteer leadership training.",
    ],
    vision: "Empower the next generation with knowledge, confidence, skills and responsibility.",
    href: "/academy",
    cta: "Visit AYKON Academy",
    icon: BookOpen,
  },
  {
    num: "05",
    id: "community-development",
    title: "Community Development & Youth Empowerment",
    goal: "Together We Can Create Change.",
    intro:
      "We aim to bring people together and encourage active participation in community development.",
    bullets: [
      "Building a strong volunteer network.",
      "Student and youth engagement programmes.",
      "Village and local community development.",
      "Women's empowerment initiatives & safety support desk.",
      "Community awareness campaigns.",
      "Public participation programmes.",
      "Collaboration with schools, colleges and institutions.",
      "Partnerships with NGOs, CSR organisations and government departments.",
    ],
    vision:
      "Create a united community where everyone has an opportunity to contribute to positive change.",
    href: "/women-empowerment",
    cta: "Women Empowerment & Safety",
    icon: Users,
  },
];

const campusElements = [
  "Meditation and wellness centre.",
  "Tree Retreat Temple and sacred tree conservation.",
  "One Earth Plaza celebrating humanity and unity.",
  "Organic farming and medicinal plant gardens.",
  "Ayurveda and naturopathy wellness facilities.",
  "Eco-friendly accommodation and nature retreats.",
  "Peace and meditation spaces.",
  "Water conservation and natural landscaping.",
  "Environmental research and educational facilities.",
  "Animal care and indigenous breed conservation.",
  "Nature trails and biodiversity conservation.",
  "Community dining and educational programmes.",
];

export default function InitiativesPage() {
  return (
    <PageShell
      badge="Our Initiatives • One Earth • One Family • One Future"
      badgeKn="ನಮ್ಮ ಉಪಕ್ರಮಗಳು • ಒಂದು ಭೂಮಿ • ಒಂದು ಕುಟುಂಬ • ಒಂದು ಭವಿಷ್ಯ"
      title="Plant • Protect • Empower"
      titleKn="ನೆಡಿ • ರಕ್ಷಿಸಿ • ಸಬಲೀಕರಿಸಿ"
      subtitle="Focused programmes across ecological restoration, social welfare, education, community empowerment, and our long-term AYKON One Earth Campus vision."
      subtitleKn="ಪರಿಸರ ಪುನಃಸ್ಥಾಪನೆ, ಸಮಾಜ ಕಲ್ಯಾಣ, ಶಿಕ್ಷಣ, ಸಮುದಾಯ ಸಬಲೀಕರಣ ಮತ್ತು ದೀರ್ಘಕಾಲೀನ ಐಕಾನ್ ಒನ್ ಅರ್ಥ್ ಕ್ಯಾಂಪಸ್ ದೃಷ್ಟಿಯ ಕಾರ್ಯಕ್ರಮಗಳು."
    >
      <div className="space-y-12">
        <div className="relative overflow-hidden rounded-3xl border border-[#dce6de] bg-white/90">
          <img
            src="/1.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 top-0 z-0 h-full w-14 -scale-x-100 select-none object-cover opacity-25 mix-blend-multiply sm:w-20 sm:opacity-40 lg:w-28 lg:opacity-55"
          />
          <div className="relative z-10 divide-y divide-[#dce6de] px-5 sm:px-8 lg:pl-24">
            {initiatives.map((item) => {
              const Icon = item.icon;
              return (
                <section key={item.id} id={item.id} className="py-8 sm:py-10">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-[#40916c]">{item.num}</span>
                      <Icon className="h-5 w-5 text-[#1b4332]" />
                      <h2 className="text-xl font-extrabold text-[#133124] sm:text-2xl">
                        {item.title}
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                      Goal: {item.goal}
                    </span>
                  </div>

                  <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-[#133124] sm:text-base">
                    {item.intro}
                  </p>

                  <ul className="mt-4 grid gap-2 text-sm text-[#1b4332] sm:grid-cols-2">
                    {item.bullets.map((b) => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9f5ec] pt-4">
                    <p className="text-xs font-semibold text-[#133124]">
                      <strong>Our Vision:</strong> {item.vision}
                    </p>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b4332] hover:underline"
                    >
                      {item.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* 6. AYKON ONE EARTH CAMPUS – LONG-TERM VISION */}
        <section className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-block rounded-full border border-[#c6e5d3] bg-white px-3 py-1 text-xs font-bold text-[#1b4332]">
                06 • Long-Term Aspirational Vision
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[#133124] sm:text-3xl">
                AYKON One Earth Campus – Long-Term Vision
              </h2>
            </div>
            <span className="rounded-full bg-[#1b4332] px-4 py-1.5 text-xs font-bold text-white">
              Goal: A Place Where Humanity and Nature Live Together.
            </span>
          </div>
          <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-[#133124] sm:text-base">
            AYKON Foundation Trust envisions developing a sustainable nature and wellness campus that
            brings together environmental conservation, education, spirituality, agriculture and
            community living.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {campusElements.map((el) => (
              <div
                key={el}
                className="rounded-2xl border border-[#dcece3] bg-white px-4 py-3 text-sm font-medium text-[#133124]"
              >
                • {el}
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs font-semibold text-[#1b4332]">
            <strong>Our Vision:</strong> Develop a model destination that inspires people to live in
            harmony with nature, humanity and the environment.
          </p>
        </section>

        {/* OUR COMMITMENT + Partner With Us */}
        <section className="relative overflow-hidden rounded-3xl border-t-2 border-[#40916c] bg-[#133124] p-7 text-white sm:p-10">
          <img
            src="/image.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#133124]/95 via-[#133124]/80 to-[#133124]/60" />
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[#9fd9b6]">
                <Sprout className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-[0.2em]">
                  Our Commitment
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold">
                Protecting Nature. Supporting Humanity. Building a Sustainable Future.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#cfe5d7]">
                AYKON FOUNDATION TRUST (R) is committed to creating meaningful environmental and
                social impact through responsible action, public participation and transparent
                operations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/women-empowerment"
                style={{ color: "#ffffff" }}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-xs font-bold text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                Women Safety Desk
              </Link>
              <Link
                href="/contact?topic=partner"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#133124]"
              >
                Partner With Us
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
