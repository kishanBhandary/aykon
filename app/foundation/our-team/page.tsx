import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { BookOpen, Sprout, Users } from "lucide-react";

const teamPillars = [
  {
    title: "Field & Plantation Coordinators",
    desc: "Organizing local Nature-Protection Drives, site identification, and sapling survival verification across Mangalore and surrounding areas.",
    icon: Sprout,
  },
  {
    title: "Verified Volunteers & Youth",
    desc: "Community members, students, and professionals contributing time, skills, and grassroots outreach.",
    icon: Users,
  },
  {
    title: "AYKON Academy Educators",
    desc: "Facilitators and subject-matter contributors developing sustainability and leadership learning modules.",
    icon: BookOpen,
  },
];

export default function OurTeamPage() {
  return (
    <PageShell
      badge="The Foundation • 04"
      badgeKn="ಸಂಸ್ಥೆಯ ಬಗ್ಗೆ • 04"
      title="Our Team & Community"
      titleKn="ನಮ್ಮ ತಂಡ ಮತ್ತು ಸಮುದಾಯ"
      subtitle="People-led action powered by coordinators, members, educators, and verified volunteers."
      subtitleKn="ಸಂಯೋಜಕರು, ಸದಸ್ಯರು, ಶಿಕ್ಷಕರು ಮತ್ತು ದೃಢೀಕೃತ ಸ್ವಯಂಸೇವಕರಿಂದ ನಡೆಯುವ ಜನ-ಕೇಂದ್ರಿತ ಕಾರ್ಯ."
    >
      <div className="space-y-10">
        <div className="grid gap-6 md:grid-cols-3">
          {teamPillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-[#dcece3] bg-white p-7 shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e9f5ec] text-[#1b4332]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#133124]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#133124]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#133124] p-8 text-white">
          <div>
            <h2 className="text-xl font-bold">Become Part of the AYKON Team</h2>
            <p className="mt-1 text-sm text-[#cfe5d7]">
              Join as a verified volunteer or apply for foundation membership.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/volunteer"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#133124]"
            >
              Volunteer With Us
            </Link>
            <Link
              href="/membership"
              className="rounded-full border border-white/30 px-5 py-2.5 text-xs font-bold text-white"
            >
              Become a Member
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
