import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, MapPin, ShieldCheck, TreePine } from "lucide-react";

export default function OurStoryPage() {
  return (
    <PageShell
      badge="The Foundation • 01"
      badgeKn="ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ • 01"
      title="Our Story"
      titleKn="ನಮ್ಮ ಕಥೆ"
      subtitle="How AYKON FOUNDATION TRUST (R) began in Mangalore with a shared commitment to nature protection and community well-being."
      subtitleKn="ಪ್ರಕೃತಿ ರಕ್ಷಣೆ ಮತ್ತು ಸಮುದಾಯ ಕಲ್ಯಾಣದ ಬದ್ಧತೆಯೊಂದಿಗೆ ಮಂಗಳೂರಿನಲ್ಲಿ ಐಕಾನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ (R) ಹೇಗೆ ಪ್ರಾರಂಭವಾಯಿತು."
    >
      <div className="space-y-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div className="space-y-5 text-base font-medium leading-relaxed text-[#133124]">
            <p>
              <strong>AYKON FOUNDATION TRUST (R)</strong> was founded in Mangalore, Dakshina Kannada,
              Karnataka with an inclusive vision of environmental responsibility, community
              participation, and sustainable development.
            </p>
            <p>
              Registered at the Sub-Registrar Office, Mangalore under Registration No.{" "}
              <strong>MGT-4-00268-2026-27</strong>, the trust brings individuals, youth,
              educational institutions, and community partners together around practical actions that
              care for the Earth and uplift local communities.
            </p>
            <p>
              Our journey began with the <strong>Nature-Protection Drive</strong> across Mangalore
              and surrounding areas—connecting with stakeholders and volunteers, identifying
              plantation locations, and establishing photo- and location-verified sapling survival
              tracking.
            </p>
          </div>

          <div className="space-y-4 rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#40916c]">
              Foundation Milestones
            </p>
            <div className="space-y-4 border-t border-[#dcece3] pt-4 text-sm">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1b4332]" />
                <div>
                  <p className="font-bold text-[#133124]">Official Trust Registration</p>
                  <p className="text-xs font-medium text-[#1b4332]">
                    Reg. No. MGT-4-00268-2026-27 • Mangalore, Karnataka
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TreePine className="mt-0.5 h-5 w-5 shrink-0 text-[#1b4332]" />
                <div>
                  <p className="font-bold text-[#133124]">Nature-Protection Drive</p>
                  <p className="text-xs font-medium text-[#1b4332]">
                    Active grassroots awareness &amp; verified sapling plantation drive
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1b4332]" />
                <div>
                  <p className="font-bold text-[#133124]">Community Ecosystem</p>
                  <p className="text-xs font-medium text-[#1b4332]">
                    Expanding across Karnataka with members, volunteers &amp; AYKON Academy
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-[#dce6de] pt-8">
          <Link
            href="/foundation/vision-mission"
            className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white"
          >
            Read Our Vision &amp; Mission <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-[#dcece3] px-6 py-3 text-xs font-bold text-[#1b4332]"
          >
            View Active Projects
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
