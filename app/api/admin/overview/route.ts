import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const currentAdmin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const [
      totalMembers,
      totalVolunteers,
      verifiedDonationsAgg,
      activeProjects,
      upcomingEvents,
      pendingMembers,
      pendingVolunteers,
      users,
      members,
      memberships,
      volunteers,
      donations,
      projects,
      events,
      campaigns,
      gallery,
      courses,
      announcements,
      auditLogs,
      luckyDraws,
      womenCases,
      luckyDrawTickets,
      donorUsersRaw,
    ] = await Promise.all([
      prisma.member.count(),
      prisma.volunteer.count(),
      prisma.donation.aggregate({
        where: { status: "VERIFIED" },
        _sum: { amountInPaise: true },
        _count: true,
      }),
      prisma.project.count({ where: { status: "ACTIVE" } }),
      prisma.event.count({ where: { status: "UPCOMING" } }),
      prisma.membership.count({ where: { status: "PENDING" } }),
      prisma.volunteer.count({ where: { status: "PENDING" } }),
      prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.member.findMany({
        include: {
          user: { select: { fullName: true, email: true, phone: true, isActive: true } },
          memberships: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.membership.findMany({
        include: { member: { include: { user: { select: { fullName: true, email: true } } } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.volunteer.findMany({
        include: { user: { select: { fullName: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.donation.findMany({
        include: {
          receipt: true,
          project: { select: { title: true } },
          luckyDrawTicket: { select: { ticketNumber: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.project.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.event.findMany({
        include: { registrations: true },
        orderBy: { startDate: "desc" },
        take: 30,
      }),
      prisma.campaign.findMany({
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.gallery.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
      prisma.course.findMany({
        include: { _count: { select: { materials: true, enrollments: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.announcement.findMany({ orderBy: { publishedAt: "desc" }, take: 20 }),
      prisma.auditLog.findMany({
        include: { actor: { select: { fullName: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
      prisma.luckyDraw.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.womenSafetyCase.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.luckyDrawTicket.findMany({
        include: {
          luckyDraw: { select: { title: true } },
          donation: { select: { referenceCode: true } },
        },
        orderBy: { issuedAt: "desc" },
        take: 100,
      }),
      prisma.user.findMany({
        where: {
          OR: [{ role: UserRole.MEMBER }, { donations: { some: {} } }],
        },
        include: {
          member: true,
          luckyDrawTickets: {
            select: { id: true, ticketNumber: true, status: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
    ]);

    const donorMembers = donorUsersRaw.map((u) => {
      const userEmail = u.email.toLowerCase();
      const userDonations = donations.filter(
        (d) => d.userId === u.id || d.donorEmail.toLowerCase() === userEmail
      );
      const totalDonatedInr = userDonations
        .filter((d) => d.status === "VERIFIED")
        .reduce((sum, d) => sum + Math.round(d.amountInPaise / 100), 0);

      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt,
        member: u.member,
        luckyDrawTickets: u.luckyDrawTickets,
        totalDonatedInr,
        donationsCount: userDonations.length,
        donations: userDonations,
      };
    });

    return NextResponse.json({
      currentAdmin,
      stats: {
        totalMembers,
        totalVolunteers,
        totalDonationsInr: Math.round((verifiedDonationsAgg._sum.amountInPaise ?? 0) / 100),
        verifiedDonationsCount: verifiedDonationsAgg._count,
        activeProjects,
        upcomingEvents,
        pendingApplications: pendingMembers + pendingVolunteers,
      },
      users,
      members,
      memberships,
      volunteers,
      donations,
      projects,
      events,
      campaigns,
      gallery,
      courses,
      announcements,
      auditLogs,
      luckyDraws,
      womenCases,
      luckyDrawTickets,
      donorMembers,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin overview error:", err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
