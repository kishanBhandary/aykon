import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, Building2, Sprout, Users } from "lucide-react";

export default function CommunityDevelopmentPage() {
  return (
    <PageShell
      badge="Our Initiatives • Community"
      title="Community Development"
      subtitle="Strengthening local participation, youth leadership, and civic partnerships across Karnataka."
    >
      <div className="space-y-10">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <Users className="h-7 w-7 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Youth Participation</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Engaging students and young professionals in hands-on environmental stewardship and
              community service.
            </p>
          </div>
          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <Sprout className="h-7 w-7 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Local Stakeholder Drives</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Collaborating with residents, civic bodies, and institutions to build lasting green
              spaces.
            </p>
          </div>
          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <Building2 className="h-7 w-7 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Institutional Alliances</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Partnering with colleges, local organizations, and community groups for sustained
              regional impact.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/volunteer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white"
          >
            Volunteer With Us <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/partners"
            className="inline-flex items-center gap-2 rounded-full border border-[#dcece3] px-6 py-3 text-xs font-bold text-[#1b4332]"
          >
            Become a Partner
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
