"use client";

import { PageShell } from "@/components/PageShell";
import { Award, Compass, Eye, HeartHandshake, Leaf, ShieldCheck, Users } from "lucide-react";

const values = [
  {
    num: "01",
    title: "Respect for Nature",
    desc: "Recognising the importance of ecosystems, trees, water, and biodiversity.",
    icon: Leaf,
  },
  {
    num: "02",
    title: "Humanity & Inclusion",
    desc: "Welcoming people across backgrounds and differences.",
    icon: HeartHandshake,
  },
  {
    num: "03",
    title: "Integrity",
    desc: "Acting honestly and communicating responsibly.",
    icon: ShieldCheck,
  },
  {
    num: "04",
    title: "Participation",
    desc: "Encouraging volunteers, youth, communities, and institutions to contribute.",
    icon: Users,
  },
  {
    num: "05",
    title: "Transparency",
    desc: "Maintaining proper records and reporting activities and use of funds.",
    icon: Eye,
  },
  {
    num: "06",
    title: "Long-Term Thinking",
    desc: "Supporting initiatives designed for sustained impact.",
    icon: Award,
  },
];

export default function FoundationPage() {
  return (
    <PageShell
      badge="The Foundation"
      badgeKn="ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ"
      title="AYKON Foundation Trust (R)"
      titleKn="ಐಕಾನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ (R)"
      subtitle="One Earth • One Family • One Future — Building a sustainable, compassionate society through environmental action, education, and community welfare."
      subtitleKn="ಒಂದು ಭೂಮಿ • ಒಂದು ಕುಟುಂಬ • ಒಂದು ಭವಿಷ್ಯ — ಪರಿಸರ ಕ್ರಮ, ಶಿಕ್ಷಣ ಮತ್ತು ಸಮುದಾಯ ಕಲ್ಯಾಣದ ಮೂಲಕ ಸುಸ್ಥಿರ ಸಮಾಜ ನಿರ್ಮಾಣ."
    >
      <div className="space-y-16">
        <section id="story" className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">01 / Our Story</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#133124] sm:text-3xl">
              Grassroots action backed by institutional integrity.
            </h2>
            <p className="mt-4 leading-relaxed text-[#133124]">
              AYKON Foundation Trust (R) was established with a clear conviction: lasting environmental
              restoration and social upliftment require grassroots participation backed by institutional
              integrity. From neighborhood tree plantation drives to educational empowerment through
              AYKON Academy, every program is built to create measurable, verifiable impact.
            </p>
          </div>
          <div className="border-l-2 border-[#40916c] bg-[#f7fcf8] p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#40916c]">
              Registered Trust
            </p>
            <p className="mt-1.5 text-lg font-bold text-[#133124]">
              AYKON Foundation Trust (R)
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Reg. No: <strong>MGT-4-00268-2026-27</strong>
              <br />
              Sub-Registrar Office, Mangalore, Dakshina Kannada, Karnataka
              <br />
              Founder &amp; CEO: <strong>Ajay Kumar</strong>
            </p>
          </div>
        </section>

        <section
          id="vision-mission"
          className="grid divide-y divide-[#dce6de] border-y border-[#dce6de] md:grid-cols-2 md:divide-x md:divide-y-0"
        >
          <div className="py-8 md:pr-10">
            <div className="flex items-center gap-2.5 text-[#1b4332]">
              <Eye className="h-5 w-5" />
              <h2 className="text-2xl font-bold text-[#133124]">Our Vision</h2>
            </div>
            <p className="mt-3 leading-relaxed text-[#133124]">
              A thriving, greener Earth where communities live in harmony with nature, empowered by
              education, ecological responsibility, and mutual care.
            </p>
          </div>

          <div className="py-8 md:pl-10">
            <div className="flex items-center gap-2.5 text-[#1b4332]">
              <Compass className="h-5 w-5" />
              <h2 className="text-2xl font-bold text-[#133124]">Our Mission</h2>
            </div>
            <p className="mt-3 leading-relaxed text-[#133124]">
              To create a sustainable and compassionate society through tree plantation, environmental
              conservation, education via AYKON Academy, and structured community welfare.
            </p>
          </div>
        </section>

        <section id="leadership" className="border-t-2 border-[#40916c] bg-[#133124] p-7 text-white sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9fd9b6]">
            Governance
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Leadership &amp; Governance</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#cfe5d7] sm:text-base">
            Our Board of Trustees and program directors oversee compliance, project approvals, donor
            transparency, and volunteer safety. Official trustee profiles can be updated by the
            foundation administration as governance records are published.
          </p>
          <div id="team" className="mt-6 flex items-center gap-3 text-sm font-semibold text-[#e9f5ec]">
            <Users className="h-5 w-5 text-[#9fd9b6]" />
            <span>Supported by dedicated members, field coordinators, and verified volunteers.</span>
          </div>
        </section>

        <section id="values">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">Principles</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#133124] sm:text-3xl">
            Our Values
          </h2>
          <div className="mt-6 grid divide-y divide-[#dce6de] border-y border-[#dce6de] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {values.map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#40916c]">{val.num}</span>
                    <Icon className="h-4 w-4 text-[#1b4332]" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#133124]">{val.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#1b4332]">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
