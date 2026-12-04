import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import {
  VolunteerOpportunitiesClient,
  type VolunteerCampaignItem,
  type VolunteerEventItem,
} from "@/components/VolunteerOpportunitiesClient";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { Award, CalendarCheck, Sprout, Users } from "lucide-react";

async function VolunteerEventsLoader() {
  await connection();

  let upcomingEvents: VolunteerEventItem[] = [];
  let campaigns: VolunteerCampaignItem[] = [];

  if (isDatabaseConfigured()) {
    try {
      const [eventsRaw, campaignsRaw] = await Promise.all([
        prisma.event.findMany({
          where: { isPublished: true, status: { in: ["UPCOMING", "ONGOING"] } },
          include: { _count: { select: { registrations: true } } },
          orderBy: { startDate: "asc" },
        }),
        prisma.campaign.findMany({
          where: { isPublished: true },
          orderBy: { createdAt: "desc" },
        }),
      ]);

      upcomingEvents = eventsRaw.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        location: e.location,
        startDate: e.startDate.toISOString(),
        status: e.status,
        capacity: e.capacity,
        registrationsCount: e._count.registrations,
      }));

      campaigns = campaignsRaw.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        status: c.status,
        startDate: c.startDate ? c.startDate.toISOString() : null,
      }));
    } catch {
      upcomingEvents = [];
      campaigns = [];
    }
  }

  return <VolunteerOpportunitiesClient upcomingEvents={upcomingEvents} campaigns={campaigns} />;
}

export default function VolunteerPublicPage() {
  return (
    <PageShell
      badge="Volunteer With Us"
      title="Serve Nature & Community"
      subtitle="Join AYKON Foundation Trust (R) field teams for tree plantation, environmental awareness, and community welfare."
    >
      <div className="space-y-10">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
            <Sprout className="h-8 w-8 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Field Plantation Drives</h2>
            <p className="mt-2 text-sm text-[#133124]">
              Participate in sapling planting, watering schedules, and biodiversity monitoring.
            </p>
          </div>
          <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
            <CalendarCheck className="h-8 w-8 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Attendance &amp; Activity Log</h2>
            <p className="mt-2 text-sm text-[#133124]">
              Track your event participation, verified volunteer hours, and assigned activities.
            </p>
          </div>
          <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm">
            <Award className="h-8 w-8 text-[#1b4332]" />
            <h2 className="mt-4 text-xl font-bold text-[#133124]">Verified Certificates</h2>
            <p className="mt-2 text-xs text-[#133124]">
              Earn official downloadable PDF volunteer certificates upon admin verification.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-[#dcece3] bg-white p-6 text-sm text-[#1b4332]">
              Loading upcoming events &amp; campaigns...
            </div>
          }
        >
          <VolunteerEventsLoader />
        </Suspense>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-7">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-[#1b4332]" />
            <div>
              <h2 className="text-xl font-bold text-[#133124]">Volunteer Portal</h2>
              <p className="text-sm text-[#133124]">
                Register as a volunteer or sign in to view your application status and activities.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/auth/volunteer/login?mode=signup"
              className="rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white"
            >
              Register as Volunteer
            </Link>
            <Link
              href="/volunteer/dashboard"
              className="rounded-full border border-[#1b4332] px-6 py-3 text-xs font-bold text-[#1b4332]"
            >
              Open Volunteer Dashboard
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
