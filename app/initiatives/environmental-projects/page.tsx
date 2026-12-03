import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, Globe2, MapPin, Sprout } from "lucide-react";

export default function EnvironmentalProjectsPage() {
  return (
    <PageShell
      badge="Our Initiatives • Environment"
      badgeKn="ನಮ್ಮ ಉಪಕ್ರಮಗಳು • ಪರಿಸರ"
      title="Environmental Projects"
      titleKn="ಪರಿಸರ ಸಂರಕ್ಷಣಾ ಯೋಜನೆಗಳು"
      subtitle="Grassroots nature protection, conservation awareness, and sustainable practices across Mangalore and surrounding areas."
      subtitleKn="ಮಂಗಳೂರು ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಪ್ರದೇಶಗಳಲ್ಲಿ ಪ್ರಕೃತಿ ರಕ್ಷಣೆ, ಜಾಗೃತಿ ಮತ್ತು ಸುಸ್ಥಿರ ಅಭ್ಯಾಸಗಳು."
    >
      <div className="space-y-10">
        <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
            Active / Ongoing
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-[#133124]">
            Nature-Protection Drive (Mangalore &amp; Surrounding Areas)
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#133124] sm:text-base">
            Our active environmental drive focuses on building ecological awareness, partnering with
            local stakeholders and volunteers, identifying suitable plantation sites, and tracking
            sapling survival with photo and location verification.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
            >
              View Verified Plantation Records <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/volunteer"
              className="inline-flex items-center gap-2 rounded-full border border-[#dcece3] bg-white px-5 py-2.5 text-xs font-bold text-[#1b4332]"
            >
              Join Field Volunteers
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Nature Protection & Conservation",
              desc: "Protecting local ecosystems, trees, water sources, and urban biodiversity.",
              icon: Globe2,
            },
            {
              title: "Sustainable Mobility & Practices",
              desc: "Promoting low-emission practices and responsible environmental stewardship.",
              icon: Sprout,
            },
            {
              title: "Location-Verified Tracking",
              desc: "Documenting plantation coordinates, species, and survival progress.",
              icon: MapPin,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="rounded-2xl border border-[#dcece3] bg-white p-6">
                <Icon className="h-6 w-6 text-[#1b4332]" />
                <h3 className="mt-4 text-lg font-bold text-[#133124]">{card.title}</h3>
                <p className="mt-2 text-sm text-[#133124]">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
