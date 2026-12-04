import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

/**
 * Reusable REST endpoint for both web and future Android/iOS mobile apps.
 */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      projects: [],
      events: [],
      campaigns: [],
      announcements: [],
    });
  }

  try {
    const [projects, events, campaigns, announcements] = await Promise.all([
      prisma.project.findMany({
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.event.findMany({
        where: { isPublished: true, status: { in: ["UPCOMING", "ONGOING"] } },
        orderBy: { startDate: "asc" },
        take: 10,
      }),
      prisma.campaign.findMany({
        where: { isPublished: true, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.announcement.findMany({
        where: { isPublished: true, audience: "ALL" },
        orderBy: { publishedAt: "desc" },
        take: 10,
      }),
    ]);

    return NextResponse.json({
      configured: true,
      projects,
      events,
      campaigns,
      announcements,
    });
  } catch (err) {
    console.error("Public overview error:", err);
    return NextResponse.json({ error: "Failed to load public overview" }, { status: 500 });
  }
}
