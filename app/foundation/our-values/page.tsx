import { PageShell } from "@/components/PageShell";
import { Eye, Heart, Leaf, ShieldCheck, Sprout, Users } from "lucide-react";

const sixValues = [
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
    icon: Heart,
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
    icon: Sprout,
  },
];

export default function OurValuesPage() {
  return (
    <PageShell
      badge="The Foundation • 05"
      badgeKn="ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ • 05"
      title="Our 6 Core Values"
      titleKn="ನಮ್ಮ 6 ಮೂಲ ಮೌಲ್ಯಗಳು"
      subtitle="The ethical foundation behind every drive, partnership, and report at AYKON FOUNDATION TRUST (R)."
      subtitleKn="ಐಕಾನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ (R) ನ ಪ್ರತಿಯೊಂದು ಅಭಿಯಾನ, ಪಾಲುದಾರಿಕೆ ಮತ್ತು ವರದಿಯ ಹಿಂದಿನ ನೈತಿಕ ತಳಹದಿ."
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sixValues.map((val) => {
          const Icon = val.icon;
          return (
            <article
              key={val.num}
              className="rounded-3xl border border-[#dcece3] bg-white p-7 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#40916c]">{val.num}</span>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e9f5ec] text-[#1b4332]">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <h2 className="mt-5 text-xl font-bold text-[#133124]">{val.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#133124]">{val.desc}</p>
            </article>
          );
        })}
      </div>
    </PageShell>
  );
}
