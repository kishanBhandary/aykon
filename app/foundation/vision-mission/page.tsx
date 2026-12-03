import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, Compass, Eye } from "lucide-react";

export default function VisionMissionPage() {
  return (
    <PageShell
      badge="The Foundation • 02"
      badgeKn="ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ • 02"
      title="Vision & Mission"
      titleKn="ದೃಷ್ಟಿ ಮತ್ತು ಧ್ಯೇಯ"
      subtitle="Our guiding purpose: One Earth • One Family • One Future."
      subtitleKn="ನಮ್ಮ ಮಾರ್ಗದರ್ಶಿ ಉದ್ದೇಶ: ಒಂದು ಭೂಮಿ • ಒಂದು ಕುಟುಂಬ • ಒಂದು ಭವಿಷ್ಯ."
    >
      <div className="space-y-12">
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1b4332] text-white">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold text-[#133124]">Our Vision</h2>
            <p className="mt-3 text-lg leading-relaxed text-[#133124]">
              To contribute to a greener, healthier and more compassionate world where people and
              nature can thrive together.
            </p>
          </section>

          <section className="rounded-3xl border border-[#dcece3] bg-white p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold text-[#133124]">Our Mission</h2>
            <p className="mt-3 text-lg leading-relaxed text-[#133124]">
              To promote nature protection, environmental awareness, sustainable practices and
              community-led initiatives through participation, partnerships and responsible action.
            </p>
          </section>
        </div>

        <section className="rounded-3xl bg-[#133124] p-8 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9fd9b6]">
            How We Measure Progress
          </p>
          <h2 className="mt-2 text-2xl font-bold">Transparent, Verified Impact</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#cfe5d7]">
            We distinguish clearly between <strong>Planned</strong> concepts,{" "}
            <strong>Underway</strong> drives, and <strong>Verified Completed</strong> outcomes—so
            donors, volunteers, and communities always have an honest view of our work.
          </p>
          <Link
            href="/foundation/our-values"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-[#133124]"
          >
            Explore Our 6 Core Values <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
