import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, BookOpen, Building2, HandHeart, Sprout, Users } from "lucide-react";

const partnerChannels = [
  {
    title: "CSR Partnerships",
    desc: "Structured corporate social responsibility collaborations (subject to eligibility and statutory approvals).",
    icon: Building2,
  },
  {
    title: "Institutional & Educational Collaborations",
    desc: "Joint plantation drives, eco-clubs, and sustainability workshops with schools and colleges.",
    icon: BookOpen,
  },
  {
    title: "Community & Volunteer Partnerships",
    desc: "Neighborhood chapters, civic associations, and volunteer groups co-organizing drives.",
    icon: Users,
  },
  {
    title: "In-Kind & Technical Support",
    desc: "Contributing native saplings, gardening tools, materials, or technical expertise.",
    icon: Sprout,
  },
];

export default function PartnersPage() {
  return (
    <PageShell
      badge="Get Involved • Partnerships"
      title="Become a Partner"
      subtitle="Collaborate with AYKON FOUNDATION TRUST (R) to scale verified environmental and community programs."
    >
      <div className="space-y-10">
        <div className="grid gap-6 md:grid-cols-2">
          {partnerChannels.map((ch) => {
            const Icon = ch.icon;
            return (
              <div key={ch.title} className="rounded-3xl border border-[#dcece3] bg-white p-7">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#133124]">{ch.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#133124]">{ch.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#133124] p-8 text-white">
          <div className="flex items-center gap-3">
            <HandHeart className="h-7 w-7 text-[#9fd9b6]" />
            <div>
              <h2 className="text-xl font-bold">Start a Partnership Conversation</h2>
              <p className="text-xs text-[#cfe5d7]">
                Connect with Founder &amp; CEO Ajay Kumar and our coordination team in Mangalore.
              </p>
            </div>
          </div>
          <Link
            href="/contact?topic=partner"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#133124]"
          >
            Submit Partnership Inquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
