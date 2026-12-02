import { Suspense } from "react";
import { connection } from "next/server";
import { HomeClient, type FeaturedProject, type HomeStats } from "@/components/HomeClient";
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

  if (isDatabaseConfigured()) {
    try {
      const [projectAgg, projectCount, eventCount, volunteerCount, projects] = await Promise.all([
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
      ]);

      stats = {
        treesPlanted: projectAgg._sum.treesPlanted ?? 0,
        approvedProjects: projectCount,
        upcomingEvents: eventCount,
        activeVolunteers: volunteerCount,
        dbConnected: true,
      };
      featuredProjects = projects;
    } catch {
      // Database unreachable; render honest zeroed state
    }
  }

  return <HomeClient stats={stats} featuredProjects={featuredProjects} />;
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
        />
      }
    >
      <HomeDataLoader />
    </Suspense>
  );
}
