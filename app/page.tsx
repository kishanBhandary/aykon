import { Suspense } from "react";
import { connection } from "next/server";
import {
  HomeClient,
  type FeaturedProject,
  type HomeStats,
  type HomeSupporter,
} from "@/components/HomeClient";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

async function HomeDataLoader() {
  await connection();

  let stats: HomeStats = {
    treesPlanted: 0,
    approvedProjects: 0,
    upcomingEvents: 0,
    activeVolunteers: 0,
    dbConnected: false,
  };
  let featuredProjects: FeaturedProject[] = [];
  let supporters: HomeSupporter[] = [];

  if (isDatabaseConfigured()) {
    try {
      const [
        projectAgg,
        projectCount,
        eventCount,
        volunteerCount,
        projects,
        recentDonations,
        approvedMembers,
      ] = await Promise.all([
        prisma.project.aggregate({
          where: { isApproved: true },
          _sum: { treesPlanted: true },
        }),
        prisma.project.count({ where: { isApproved: true } }),
        prisma.event.count({ where: { isPublished: true, status: "UPCOMING" } }),
        prisma.volunteer.count({ where: { status: "APPROVED" } }),
        prisma.project.findMany({
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 3,
          select: {
            id: true,
            slug: true,
            title: true,
            titleKn: true,
            location: true,
            treesPlanted: true,
            targetTrees: true,
            category: true,
          },
        }),
        prisma.donation.findMany({
          where: { status: "VERIFIED", isAnonymous: false },
          include: { user: { select: { avatarUrl: true } } },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
        prisma.member.findMany({
          where: { status: "APPROVED" },
          include: {
            user: { select: { fullName: true, avatarUrl: true } },
            memberships: {
              where: { status: "APPROVED" },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
          orderBy: { joinedAt: "desc" },
          take: 20,
        }),
      ]);

      stats = {
        treesPlanted: projectAgg._sum.treesPlanted ?? 0,
        approvedProjects: projectCount,
        upcomingEvents: eventCount,
        activeVolunteers: volunteerCount,
        dbConnected: true,
      };
      featuredProjects = projects;

      const donorItems: HomeSupporter[] = recentDonations.map((d) => ({
        id: `don-${d.id}`,
        name: d.donorName,
        avatarUrl: d.user?.avatarUrl ?? null,
        badge: "DONOR",
        detail: `₹${Math.round(d.amountInPaise / 100).toLocaleString("en-IN")}`,
        subtext: d.purpose,
      }));

      const memberItems: HomeSupporter[] = approvedMembers.map((m) => ({
        id: `mem-${m.id}`,
        name: m.user.fullName,
        avatarUrl: m.user.avatarUrl ?? null,
        badge: "MEMBER",
        detail: m.memberships[0]?.tier ? `${m.memberships[0].tier} MEMBER` : m.memberCode,
        subtext: m.city || "AYKON Member",
      }));

      supporters = [...memberItems, ...donorItems];
    } catch {
      // Database unreachable; render honest zeroed state
    }
  }

  return (
    <HomeClient
      stats={stats}
      featuredProjects={featuredProjects}
      supporters={supporters}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <HomeClient
          stats={{
            treesPlanted: 0,
            approvedProjects: 0,
            upcomingEvents: 0,
            activeVolunteers: 0,
            dbConnected: false,
          }}
          featuredProjects={[]}
          supporters={[]}
        />
      }
    >
      <HomeDataLoader />
    </Suspense>
  );
}
