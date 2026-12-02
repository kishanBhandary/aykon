import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, BookOpen, GraduationCap, Users } from "lucide-react";

export default function EducationInitiativePage() {
  return (
    <PageShell
      badge="Our Initiatives • Education"
      title="Education & Awareness"
      subtitle="Nurturing informed, responsible, and empowered citizens through AYKON Academy and community workshops."
    >
      <div className="space-y-10">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-7">
            <GraduationCap className="h-7 w-7 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">AYKON Academy</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Our dedicated learning and awareness platform offering courses, video lessons, and
              completion certificates.
            </p>
          </div>

          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <BookOpen className="h-7 w-7 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Environmental Literacy</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              School and college awareness sessions on biodiversity, tree care, and sustainable
              everyday habits.
            </p>
          </div>

          <div className="rounded-3xl border border-[#dcece3] bg-white p-7">
            <Users className="h-7 w-7 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">AYKON Green Leaders</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Proposed youth leadership programme preparing students and volunteers to lead local
              green drives.
            </p>
          </div>
        </div>

        <Link
          href="/academy"
          className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white"
        >
          Open AYKON Academy <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </PageShell>
  );
}
