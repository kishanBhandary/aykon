import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Award, ShieldCheck, UserCheck } from "lucide-react";

export default function LeadershipPage() {
  return (
    <PageShell
      badge="The Foundation • 03"
      badgeKn="ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ • 03"
      title="Leadership & Governance"
      titleKn="ನಾಯಕತ್ವ ಮತ್ತು ಆಡಳಿತ"
      subtitle="Accountable stewardship guiding AYKON FOUNDATION TRUST (R) in Mangalore and beyond."
      subtitleKn="ಮಂಗಳೂರು ಮತ್ತು ಸುತ್ತಮುತ್ತ ಐಕಾನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ (R) ಅನ್ನು ಮುನ್ನಡೆಸುವ ಜವಾಬ್ದಾರಿಯುತ ನಾಯಕತ್ವ."
    >
      <div className="space-y-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-3xl border border-[#dcece3] bg-white p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
              <UserCheck className="h-6 w-6" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
              Founder &amp; Chief Executive Officer
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#133124]">Ajay Kumar</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#133124]">
              Leading AYKON FOUNDATION TRUST (R) from Mangalore with a focus on transparent
              environmental action, youth participation, and community-led sustainable development.
            </p>
          </div>

          <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1b4332] text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
              Registration &amp; Oversight
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#133124]">
              Reg. No: MGT-4-00268-2026-27
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#133124]">
              Registered at the Sub-Registrar Office, Mangalore, Dakshina Kannada, Karnataka. All
              financial transactions, member approvals, and project records are maintained with
              audit logging and server-verified controls.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#dcece3] bg-white p-6">
          <div className="flex items-center gap-3">
            <Award className="h-6 w-6 text-[#1b4332]" />
            <p className="text-sm font-semibold text-[#133124]">
              Interested in collaborating with our leadership team?
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
          >
            Contact Leadership
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
