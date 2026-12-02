import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import { EventsClient } from "@/components/EventsClient";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

async function EventsLoader() {
  await connection();

  if (!isDatabaseConfigured()) {
    return (
      <EventsClient upcomingEvents={[]} pastEvents={[]} campaigns={[]} luckyDraws={[]} />
    );
  }

  try {
    const [events, campaigns, luckyDraws] = await Promise.all([
      prisma.event.findMany({
        where: { isPublished: true },
        include: { _count: { select: { registrations: true } } },
        orderBy: { startDate: "asc" },
      }),
      prisma.campaign.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.luckyDraw.findMany({
        where: { isEnabled: true, legalReviewChecked: true },
      }),
    ]);

    const mapped = events.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      location: e.location,
      startDate: e.startDate.toISOString(),
      status: e.status,
      imageUrl: e.imageUrl,
      capacity: e.capacity,
      registrationsCount: e._count.registrations,
    }));

    return (
      <EventsClient
        upcomingEvents={mapped.filter((e) => e.status === "UPCOMING" || e.status === "ONGOING")}
        pastEvents={mapped.filter((e) => e.status === "COMPLETED")}
        campaigns={campaigns.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          status: c.status,
        }))}
        luckyDraws={luckyDraws.map((l) => ({
          id: l.id,
          title: l.title,
          description: l.description,
          drawDate: l.drawDate ? l.drawDate.toISOString() : null,
        }))}
      />
    );
  } catch {
    return (
      <EventsClient upcomingEvents={[]} pastEvents={[]} campaigns={[]} luckyDraws={[]} />
    );
  }
}

export default function EventsPage() {
  return (
    <PageShell
      badge="Events & Campaigns"
      title="Events & Green Campaigns"
      subtitle="Join upcoming plantation drives, workshops, and community welfare events."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading events...</p>}>
        <EventsLoader />
      </Suspense>
    </PageShell>
  );
}
