import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Award, BadgeCheck, CreditCard, ShieldCheck } from "lucide-react";

const tiers = [
  {
    name: "AYKON Naturepreneur",
    code: "₹1,000",
    desc: "Entry membership tier supporting community tree plantation and eco-awareness drives.",
  },
  {
    name: "AYKON Green Patron",
    code: "₹10,000",
    desc: "Active green patron tier with digital membership card and plantation impact updates.",
  },
  {
    name: "AYKON Earth Guardian",
    code: "₹1,00,000",
    desc: "Dedicated earth guardian fellowship championing sustained ecological restoration.",
  },
  {
    name: "AYKON Legacy Ambassador",
    code: "₹10,00,000",
    desc: "Senior legacy ambassador supporting large-scale environmental and community programs.",
  },
  {
    name: "AYKON Global Nature Leader",
    code: "₹1,00,00,000 (1 Crore)",
    desc: "Founding global leadership tier driving flagship nature conservation and welfare initiatives.",
  },
];

export default function MembershipPage() {
  return (
    <PageShell
      badge="Get Involved"
      title="Become an AYKON Member"
      subtitle="Join a transparent, people-led trust dedicated to ecological restoration, education, and community welfare."
    >
      <div className="space-y-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.code}
              className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
            >
              <div>
                <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                  {tier.code}
                </span>
                <h2 className="mt-4 text-xl font-bold text-[#133124]">{tier.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#133124]">{tier.desc}</p>
              </div>
              <Link
                href="/auth/member/login?mode=signup"
                className="mt-6 inline-flex items-center justify-center rounded-full bg-[#1b4332] px-4 py-2.5 text-xs font-bold text-white"
              >
                Apply Now
              </Link>
            </div>
          ))}
        </div>

        <div className="grid gap-5 rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-7 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <CreditCard className="h-6 w-6 shrink-0 text-[#1b4332]" />
            <div>
              <h3 className="font-bold text-[#133124]">Digital Membership Card</h3>
              <p className="mt-1 text-xs text-[#133124]">
                Issued automatically in your Member Portal once approved by the foundation.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <BadgeCheck className="h-6 w-6 shrink-0 text-[#1b4332]" />
            <div>
              <h3 className="font-bold text-[#133124]">Donation Receipts</h3>
              <p className="mt-1 text-xs text-[#133124]">
                Access your verified donation history and downloadable PDF receipts anytime.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[#1b4332]" />
            <div>
              <h3 className="font-bold text-[#133124]">Already a Member?</h3>
              <Link href="/member" className="mt-1 inline-block text-xs font-bold text-[#1b4332] underline">
                Open Member Portal →
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#1b4332] p-7 text-white">
          <div className="flex items-center gap-3">
            <Award className="h-8 w-8 text-[#9fd9b6]" />
            <div>
              <h2 className="text-xl font-bold">Ready to apply for membership?</h2>
              <p className="text-xs text-[#d3ecd8]">
                Create your account and submit your membership application in 2 minutes.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href="/auth/member/login?mode=signup"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#1b4332]"
            >
              Register &amp; Apply
            </Link>
            <Link
              href="/member"
              className="rounded-full border border-white/30 px-5 py-2.5 text-xs font-bold text-white"
            >
              Member Portal
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
