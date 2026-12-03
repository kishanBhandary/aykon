import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, HandHeart, Heart, Users } from "lucide-react";

export default function SocialWelfarePage() {
  return (
    <PageShell
      badge="Our Initiatives • Social Welfare"
      badgeKn="ನಮ್ಮ ಉಪಕ್ರಮಗಳು • ಸಮಾಜ ಕಲ್ಯಾಣ"
      title="Social Welfare & Community Care"
      titleKn="ಸಮಾಜ ಕಲ್ಯಾಣ ಮತ್ತು ಸಮುದಾಯ ಸೇವೆ"
      subtitle="Inclusive support for families, women empowerment, health, and community well-being."
      subtitleKn="ಕುಟುಂಬಗಳು, ಮಹಿಳಾ ಸಬಲೀಕರಣ, ಆರೋಗ್ಯ ಮತ್ತು ಸಮುದಾಯದ ಯೋಗಕ್ಷೇಮಕ್ಕಾಗಿ ಸಮಗ್ರ ಬೆಂಬಲ."
    >
      <div className="space-y-10">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <HandHeart className="h-7 w-7 text-[#1b4332]" />
            <span className="mt-4 inline-block rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold text-[#1b4332]">
              Focus Area
            </span>
            <h2 className="mt-3 text-xl font-bold text-[#133124]">Community Welfare Projects</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Supporting families through practical nutrition, health, and essential community
              support initiatives.
            </p>
          </div>

          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <Users className="h-7 w-7 text-[#1b4332]" />
            <span className="mt-4 inline-block rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold text-[#1b4332]">
              Proposed / Upcoming
            </span>
            <h2 className="mt-3 text-xl font-bold text-[#133124]">Women Empowerment Initiatives</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Skill-building, community leadership, and self-reliance programs designed for women in
              rural and urban neighborhoods.
            </p>
          </div>

          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <Heart className="h-7 w-7 text-[#1b4332]" />
            <span className="mt-4 inline-block rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold text-[#1b4332]">
              Focus Area
            </span>
            <h2 className="mt-3 text-xl font-bold text-[#133124]">Health &amp; Wellness</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Community health awareness and compassionate outreach rooted in humanity and
              inclusion.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#133124] p-8 text-white">
          <div>
            <h2 className="text-xl font-bold">Support Community Welfare</h2>
            <p className="mt-1 text-sm text-[#cfe5d7]">
              Contribute directly or volunteer for upcoming welfare drives.
            </p>
          </div>
          <Link
            href="/donate"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#133124]"
          >
            Donate Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
