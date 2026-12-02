"use client";

import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, BookOpen, Globe2, HeartHandshake, Sprout, TreePine, Users } from "lucide-react";

const initiatives = [
  {
    num: "01",
    id: "tree-plantation",
    title: "Tree Plantation",
    desc: "Native sapling drives, urban greening, school campus plantations, and survival monitoring.",
    href: "/projects",
    cta: "View Plantation Projects",
    icon: TreePine,
  },
  {
    num: "02",
    id: "environmental-projects",
    title: "Environmental Projects",
    desc: "Water conservation, clean-up campaigns, biodiversity protection, and sustainable waste practices.",
    href: "/projects",
    cta: "Explore Environmental Work",
    icon: Globe2,
  },
  {
    num: "03",
    id: "social-welfare",
    title: "Social Welfare",
    desc: "Nutrition drives, health camps, senior support, and emergency relief for vulnerable families.",
    href: "/donate",
    cta: "Support Welfare Drives",
    icon: HeartHandshake,
  },
  {
    num: "04",
    id: "education",
    title: "Education & AYKON Academy",
    desc: "Environmental literacy, youth leadership, digital skills, and structured courses via AYKON Academy.",
    href: "/academy",
    cta: "Visit AYKON Academy",
    icon: BookOpen,
  },
  {
    num: "05",
    id: "community-development",
    title: "Community Development",
    desc: "Empowering local chapters, volunteer networks, and civic partnerships for long-term resilience.",
    href: "/volunteer",
    cta: "Join as a Volunteer",
    icon: Users,
  },
];

export default function InitiativesPage() {
  return (
    <PageShell
      badge="Our Initiatives"
      title="Plant • Protect • Empower"
      subtitle="Focused programs across ecological restoration, education, and community welfare."
    >
      <div className="space-y-12">
        <div className="relative overflow-hidden rounded-3xl border border-[#dce6de] bg-white/80">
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
                <section
                  key={item.id}
                  id={item.id}
                  className="grid gap-4 py-8 md:grid-cols-[80px_1fr_auto] md:items-center md:gap-8"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[#40916c]">{item.num}</span>
                    <Icon className="h-5 w-5 text-[#1b4332]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#133124] sm:text-2xl">{item.title}</h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#133124] sm:text-base">
                      {item.desc}
                    </p>
                  </div>
                  <div>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b4332] hover:underline"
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
                <span className="text-xs font-bold uppercase tracking-[0.2em]">Partnerships</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold">Partner With Us</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#cfe5d7]">
                Schools, institutions, CSR teams, and civic groups can collaborate with AYKON
                Foundation Trust (R) on verified plantation and welfare initiatives.
              </p>
            </div>
            <Link
              href="/contact?topic=partner"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-6 py-3 text-xs font-bold text-[#133124] md:self-center"
            >
              Become a Partner
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
