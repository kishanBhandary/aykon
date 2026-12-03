"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Activity,
  Award,
  BookOpen,
  CalendarDays,
  Download,
  FileText,
  HeartHandshake,
  Image as ImageIcon,
  LogOut,
  Megaphone,
  Menu,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  TreePine,
  Users,
  X,
} from "lucide-react";

type AdminOverview = {
  stats: {
    totalMembers: number;
    totalVolunteers: number;
    totalDonationsInr: number;
    verifiedDonationsCount: number;
    activeProjects: number;
    upcomingEvents: number;
    pendingApplications: number;
  };
  users: Array<{
    id: string;
    email: string;
    fullName: string;
    role: "ADMIN" | "MEMBER" | "VOLUNTEER";
    isActive: boolean;
  }>;
  memberships: Array<{
    id: string;
    tier: string;
    status: string;
    cardNumber: string | null;
    member: { memberCode: string; user: { fullName: string; email: string } };
  }>;
  volunteers: Array<{
    id: string;
    volunteerCode: string;
    status: string;
    totalHours: number;
    certificateReady: boolean;
    skills: string[];
    user: { fullName: string; email: string };
  }>;
  donations: Array<{
    id: string;
    donorName: string;
    donorEmail: string;
    amountInPaise: number;
    purpose: string;
    status: string;
    referenceCode: string;
    createdAt: string;
    receipt: { id: string; receiptNumber: string } | null;
  }>;
  projects: Array<{
    id: string;
    title: string;
    location: string;
    status: string;
    treesPlanted: number;
    targetTrees: number;
  }>;
  events: Array<{
    id: string;
    title: string;
    startDate: string;
    status: string;
    registrations: Array<{
      id: string;
      name: string;
      email: string;
      roleType: string;
      attendance: string;
    }>;
  }>;
  gallery: Array<{ id: string; title: string; mediaType: string; category: string }>;
  courses: Array<{
    id: string;
    title: string;
    instructor: string;
    _count: { materials: number; enrollments: number };
  }>;
  announcements: Array<{ id: string; title: string; audience: string; publishedAt: string }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    actor: { fullName: string; email: string } | null;
  }>;
  womenCases: Array<{
    id: string;
    caseCode: string;
    reporterName: string | null;
    reporterPhone: string | null;
    reporterEmail: string | null;
    location: string;
    category: string;
    urgency: string;
    description: string;
    isAnonymous: boolean;
    status: string;
    adminNotes: string | null;
    createdAt: string;
  }>;
  luckyDraws: Array<{
    id: string;
    title: string;
    description: string | null;
    ticketPriceInr: number;
    autoIssueOnTreeDonation: boolean;
    isEnabled: boolean;
    legalReviewChecked: boolean;
  }>;
  luckyDrawTickets: Array<{
    id: string;
    ticketNumber: string;
    holderName: string;
    holderEmail: string;
    holderPhone: string | null;
    sourceType: string;
    amountInPaise: number;
    isWinner: boolean;
    issuedAt: string;
    luckyDraw: { title: string };
    donation: { referenceCode: string } | null;
  }>;
};

type AdminTab =
  | "overview"
  | "users"
  | "memberships"
  | "volunteers"
  | "womenSafety"
  | "donations"
  | "luckyDraw"
  | "projects"
  | "events"
  | "media"
  | "academy"
  | "announcements"
  | "audit";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Forms state
  const [projTitle, setProjTitle] = useState("");
  const [projSlug, setProjSlug] = useState("");
  const [projCategory, setProjCategory] = useState("Tree Plantation");
  const [projLocation, setProjLocation] = useState("");
  const [projTargetTrees, setProjTargetTrees] = useState(500);
  const [projDesc, setProjDesc] = useState("");

  const [evTitle, setEvTitle] = useState("");
  const [evSlug, setEvSlug] = useState("");
  const [evLocation, setEvLocation] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evDesc, setEvDesc] = useState("");

  const [galTitle, setGalTitle] = useState("");
  const [galCategory, setGalCategory] = useState("Plantation");
  const [galType, setGalType] = useState<"PHOTO" | "VIDEO">("PHOTO");
  const [galUrl, setGalUrl] = useState("");

  const [courseTitle, setCourseTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseInstructor, setCourseInstructor] = useState("");
  const [courseCategory, setCourseCategory] = useState("Environment");
  const [courseDesc, setCourseDesc] = useState("");

  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annAudience, setAnnAudience] = useState<"ALL" | "MEMBERS" | "VOLUNTEERS">("ALL");

  const [drawTitle, setDrawTitle] = useState("");
  const [drawPrice, setDrawPrice] = useState(100);
  const [drawDesc, setDrawDesc] = useState("");
  const [drawLegalChecked, setDrawLegalChecked] = useState(false);
  const [drawAutoTree, setDrawAutoTree] = useState(true);

  async function loadOverview() {
    setLoading(true);
    const res = await fetch("/api/admin/overview");
    if (res.status === 401 || res.status === 403) {
      router.push("/admin/login");
      return;
    }
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function updateUser(userId: string, patch: { role?: string; isActive?: boolean }) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    if (res.ok) {
      setMsg("User updated.");
      await loadOverview();
    }
  }

  async function decideApplication(
    kind: "MEMBERSHIP" | "VOLUNTEER",
    id: string,
    status: "APPROVED" | "REJECTED" | "INFO_REQUESTED",
    extra?: { issueCertificate?: boolean; addHours?: number; remarks?: string }
  ) {
    const res = await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, status, ...extra }),
    });
    if (res.ok) {
      setMsg(`${kind} updated to ${status}.`);
      await loadOverview();
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projTitle,
        slug: projSlug || projTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: projCategory,
        location: projLocation,
        targetTrees: Number(projTargetTrees),
        description: projDesc,
        status: "ACTIVE",
        isApproved: true,
      }),
    });
    if (res.ok) {
      setMsg("Project created.");
      setProjTitle("");
      setProjSlug("");
      setProjDesc("");
      await loadOverview();
    }
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: evTitle,
        slug: evSlug || evTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        location: evLocation,
        startDate: evDate,
        description: evDesc,
        status: "UPCOMING",
        isPublished: true,
      }),
    });
    if (res.ok) {
      setMsg("Event created.");
      setEvTitle("");
      setEvSlug("");
      setEvDesc("");
      await loadOverview();
    }
  }

  async function markAttendance(registrationId: string, attendance: "PRESENT" | "ABSENT") {
    const res = await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationId, attendance }),
    });
    if (res.ok) {
      setMsg("Attendance updated.");
      await loadOverview();
    }
  }

  async function addGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: galTitle,
        category: galCategory,
        mediaType: galType,
        mediaUrl: galUrl,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setMsg("Media item added.");
      setGalTitle("");
      setGalUrl("");
      await loadOverview();
    }
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/academy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: courseTitle,
        slug: courseSlug || courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        instructor: courseInstructor,
        category: courseCategory,
        description: courseDesc,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setMsg("Course created.");
      setCourseTitle("");
      setCourseSlug("");
      setCourseDesc("");
      await loadOverview();
    }
  }

  async function publishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: annTitle,
        body: annBody,
        audience: annAudience,
        sendInAppNotification: true,
      }),
    });
    if (res.ok) {
      setMsg("Announcement published & notifications sent.");
      setAnnTitle("");
      setAnnBody("");
      await loadOverview();
    }
  }

  async function updateSafetyCase(
    id: string,
    status: "UNDER_REVIEW" | "IN_PROGRESS" | "RESOLVED" | "CLOSED",
    adminNotes?: string
  ) {
    const res = await fetch("/api/admin/women-safety", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, adminNotes }),
    });
    if (res.ok) {
      setMsg(`Safety case updated to ${status}.`);
      await loadOverview();
    }
  }

  async function createLuckyDraw(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/lucky-draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: drawTitle,
        description: drawDesc,
        ticketPriceInr: Number(drawPrice),
        autoIssueOnTreeDonation: drawAutoTree,
        legalReviewChecked: drawLegalChecked,
        isEnabled: drawLegalChecked,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Lucky Draw campaign created.");
      setDrawTitle("");
      setDrawDesc("");
      await loadOverview();
    } else {
      setMsg(json.error || "Failed to create Lucky Draw");
    }
  }

  async function patchLuckyDraw(payload: {
    action: "TOGGLE" | "MARK_WINNER" | "PICK_RANDOM_WINNER";
    drawId?: string;
    ticketId?: string;
    isEnabled?: boolean;
  }) {
    const res = await fetch("/api/admin/lucky-draw", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Lucky Draw updated.");
      await loadOverview();
    } else {
      setMsg(json.error || "Action failed");
    }
  }

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
  }

  const primaryTabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> =
    [
      { id: "overview", label: "Overview", icon: Activity },
      { id: "users", label: "All Users", icon: Users },
      { id: "memberships", label: "Memberships", icon: ShieldCheck },
      { id: "volunteers", label: "Volunteers", icon: Award },
      { id: "womenSafety", label: "Women Safety", icon: ShieldAlert },
      { id: "donations", label: "Donations", icon: HeartHandshake },
      { id: "luckyDraw", label: "Lucky Draw", icon: Ticket },
      { id: "projects", label: "Projects", icon: TreePine },
      { id: "events", label: "Events", icon: CalendarDays },
      { id: "media", label: "Media", icon: ImageIcon },
      { id: "academy", label: "AYKON Academy", icon: BookOpen },
      { id: "announcements", label: "Announcements", icon: Megaphone },
    ];

  const activeLabel =
    primaryTabs.find((t) => t.id === tab)?.label ||
    (tab === "audit" ? "Audit Logs" : "Overview");

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-5">
      <div className="space-y-5 overflow-y-auto">
        <div className="flex items-center justify-between px-2">
          <img
            src="/logo.png"
            alt="AYKON Foundation Trust (R)"
            className="mx-auto h-24 w-auto object-contain"
          />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#1b4332] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {primaryTabs.map((tItem) => {
            const Icon = tItem.icon;
            const isActive = tab === tItem.id;
            return (
              <button
                key={tItem.id}
                type="button"
                onClick={() => {
                  setTab(tItem.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  isActive
                    ? "border-l-4 border-[#1b4332] bg-[#e9f5ec] font-bold text-[#133124]"
                    : "text-[#1b4332] hover:bg-[#f7fcf8]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tItem.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#e8ece7] pt-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#40916c]">
            Governance
          </p>
          <div className="mt-2 space-y-1">
            <button
              type="button"
              onClick={() => {
                setTab("audit");
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                tab === "audit"
                  ? "border-l-4 border-[#1b4332] bg-[#e9f5ec] font-bold text-[#133124]"
                  : "text-[#1b4332] hover:bg-[#f7fcf8]"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>Audit Log</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#1b4332] transition hover:bg-[#f7fcf8]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Summary Card (matching reference sidebar) */}
      <div className="mt-4 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-3.5 text-xs">
        <div className="flex items-center justify-between py-1">
          <span className="text-[#1b4332]">Members</span>
          <span className="font-bold text-[#133124]">{data?.stats.totalMembers ?? 0}</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Volunteers</span>
          <span className="font-bold text-[#133124]">{data?.stats.totalVolunteers ?? 0}</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Pending</span>
          <span className="font-bold text-[#133124]">
            {data?.stats.pendingApplications ?? 0}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7fcf8] text-[#133124]">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#dcece3] bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#133124]/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-dvh w-64 border-r border-[#dcece3] bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#e5f0e8] bg-white px-4 py-3.5 sm:px-8 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dcece3] px-3 py-2 text-xs font-bold text-[#133124]"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
          <span className="text-sm font-extrabold text-[#133124]">{activeLabel}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-bold text-[#1b4332]"
          >
            Sign Out
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-8">
          <div className="mb-6 hidden items-center justify-between lg:flex">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#40916c]">
                AYKON FOUNDATION TRUST (R)
              </p>
              <h1 className="text-2xl font-extrabold text-[#133124]">{activeLabel}</h1>
            </div>
          </div>

          {msg && (
            <p className="mb-4 rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
              {msg}
            </p>
          )}

          {loading || !data ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-base font-bold text-[#133124]">
                Loading AYKON administration database...
              </p>
              <p className="mt-1 text-xs text-[#1b4332]">
                Preparing members, volunteers, donations, and project records
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-2 border-b border-[#f0f7f2] pb-4">
                    <div className="h-3 w-24 animate-pulse rounded bg-[#e9f5ec]" />
                    <div className="h-4 w-44 animate-pulse rounded bg-[#f0f7f2]" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
            {tab === "overview" && (() => {
              const barMetrics = [
                { label: "Members", value: data.stats.totalMembers, color: "bg-[#133124]" },
                { label: "Volunteers", value: data.stats.totalVolunteers, color: "bg-[#1b4332]" },
                { label: "Projects", value: data.stats.activeProjects, color: "bg-[#2d6a4f]" },
                { label: "Events", value: data.stats.upcomingEvents, color: "bg-[#40916c]" },
                { label: "Pending", value: data.stats.pendingApplications, color: "bg-[#52b788]" },
                { label: "Safety Cases", value: data.womenCases.length, color: "bg-[#74c69d]" },
              ];
              const maxMetric = Math.max(1, ...barMetrics.map((m) => m.value));
              const totalDonCount = data.donations.length;
              const verifiedPct =
                totalDonCount > 0
                  ? Math.round((data.stats.verifiedDonationsCount / totalDonCount) * 100)
                  : 0;

              return (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      { label: "Total Members", value: data.stats.totalMembers, icon: Users },
                      { label: "Total Volunteers", value: data.stats.totalVolunteers, icon: Award },
                      {
                        label: "Verified Donations",
                        value: `₹${data.stats.totalDonationsInr.toLocaleString("en-IN")} (${data.stats.verifiedDonationsCount})`,
                        icon: HeartHandshake,
                      },
                      { label: "Active Projects", value: data.stats.activeProjects, icon: TreePine },
                      { label: "Upcoming Events", value: data.stats.upcomingEvents, icon: CalendarDays },
                      { label: "Pending Applications", value: data.stats.pendingApplications, icon: ShieldCheck },
                    ].map((kpi) => {
                      const Icon = kpi.icon;
                      return (
                        <div
                          key={kpi.label}
                          className="flex items-start justify-between rounded-2xl border border-[#dcece3] bg-white p-5 shadow-sm"
                        >
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                              {kpi.label}
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-[#133124] sm:text-3xl">
                              {kpi.value}
                            </p>
                          </div>
                          <div className="rounded-xl bg-[#e9f5ec] p-2.5 text-[#1b4332]">
                            <Icon className="h-5 w-5" />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Graphs Row */}
                  <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                    {/* Vertical Bar Graph */}
                    <div className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-extrabold text-[#133124]">
                            Platform Activity Overview
                          </h2>
                          <p className="text-xs text-[#1b4332]">
                            Live counts across members, volunteers, projects, events, and cases
                          </p>
                        </div>
                        <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold text-[#1b4332]">
                          Live DB
                        </span>
                      </div>

                      <div className="mt-8 grid h-52 grid-cols-6 items-end gap-3 border-b border-[#dcece3] pb-2 sm:gap-5">
                        {barMetrics.map((m) => {
                          const heightPct = m.value > 0 ? Math.max(12, Math.round((m.value / maxMetric) * 100)) : 4;
                          return (
                            <div key={m.label} className="flex h-full flex-col items-center justify-end gap-2">
                              <span className="text-xs font-extrabold text-[#133124]">{m.value}</span>
                              <div className="flex h-36 w-full max-w-[44px] items-end rounded-t-xl bg-[#f4f9f4] p-1">
                                <div
                                  className={`w-full rounded-t-lg transition-all duration-500 ${m.color}`}
                                  style={{ height: `${heightPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-2.5 grid grid-cols-6 gap-3 text-center sm:gap-5">
                        {barMetrics.map((m) => (
                          <span
                            key={m.label}
                            className="truncate text-[11px] font-semibold text-[#1b4332]"
                          >
                            {m.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Donations & Verification Summary */}
                    <div className="flex flex-col justify-between rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm">
                      <div>
                        <h2 className="text-base font-extrabold text-[#133124]">
                          Donations &amp; Tickets
                        </h2>
                        <p className="text-xs text-[#1b4332]">
                          Server-verified Razorpay &amp; Lucky Draw summary
                        </p>

                        <div className="mt-6 flex items-center gap-4">
                          <div
                            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                            style={{
                              background: `conic-gradient(#1b4332 ${verifiedPct * 3.6}deg, #e9f5ec 0deg)`,
                            }}
                          >
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#133124]">
                              {verifiedPct}%
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1b4332]">Verified Ratio</p>
                            <p className="text-lg font-extrabold text-[#133124]">
                              ₹{data.stats.totalDonationsInr.toLocaleString("en-IN")}
                            </p>
                            <p className="text-[11px] text-[#1b4332]">
                              {data.stats.verifiedDonationsCount} verified of {totalDonCount} total
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 space-y-2 border-t border-[#e9f5ec] pt-4 text-xs">
                          <div className="flex justify-between">
                            <span className="text-[#1b4332]">Lucky Draw Tickets Issued</span>
                            <span className="font-bold text-[#133124]">
                              {data.luckyDrawTickets.length}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#1b4332]">Women Safety Cases</span>
                            <span className="font-bold text-[#133124]">
                              {data.womenCases.length}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setTab("donations")}
                          className="rounded-full bg-[#1b4332] px-3.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          View Donations
                        </button>
                        <button
                          type="button"
                          onClick={() => setTab("luckyDraw")}
                          className="rounded-full border border-[#dcece3] px-3.5 py-1.5 text-[11px] font-bold text-[#1b4332]"
                        >
                          Manage Tickets
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {tab === "users" && (
              <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold text-[#1b4332]">
                    <tr>
                      <th className="p-3">Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.users.map((u) => (
                      <tr key={u.id} className="border-b border-[#f0f7f2]">
                        <td className="p-3 font-semibold">{u.fullName}</td>
                        <td className="p-3">{u.email}</td>
                        <td className="p-3">
                          <select
                            value={u.role}
                            onChange={(e) => updateUser(u.id, { role: e.target.value })}
                            className="rounded-lg border border-[#dcece3] px-2 py-1"
                          >
                            <option value="MEMBER">MEMBER</option>
                            <option value="VOLUNTEER">VOLUNTEER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="p-3">{u.isActive ? "Active" : "Deactivated"}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                            className="rounded-full border border-[#dcece3] px-3 py-1 font-bold"
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "memberships" && (
              <div className="space-y-3">
                {data.memberships.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dcece3] bg-white p-5 text-xs"
                  >
                    <div>
                      <p className="text-sm font-bold">
                        {m.member.user.fullName} ({m.member.memberCode})
                      </p>
                      <p className="text-[#1b4332]">
                        {m.member.user.email} • Tier: {m.tier} • Status: <strong>{m.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => decideApplication("MEMBERSHIP", m.id, "APPROVED")}
                        className="rounded-full bg-[#1b4332] px-4 py-1.5 font-bold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          decideApplication("MEMBERSHIP", m.id, "INFO_REQUESTED", {
                            remarks: "Please update your address/pincode details.",
                          })
                        }
                        className="rounded-full border border-[#40916c] px-4 py-1.5 font-bold text-[#40916c]"
                      >
                        Request Info
                      </button>
                      <button
                        type="button"
                        onClick={() => decideApplication("MEMBERSHIP", m.id, "REJECTED")}
                        className="rounded-full border border-red-300 px-4 py-1.5 font-bold text-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "volunteers" && (
              <div className="space-y-3">
                {data.volunteers.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dcece3] bg-white p-5 text-xs"
                  >
                    <div>
                      <p className="text-sm font-bold">
                        {v.user.fullName} ({v.volunteerCode})
                      </p>
                      <p className="text-[#1b4332]">
                        Skills: {v.skills.join(", ")} • Hours: {v.totalHours} • Status:{" "}
                        <strong>{v.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => decideApplication("VOLUNTEER", v.id, "APPROVED")}
                        className="rounded-full bg-[#1b4332] px-4 py-1.5 font-bold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          decideApplication("VOLUNTEER", v.id, "APPROVED", {
                            issueCertificate: true,
                            addHours: 4,
                          })
                        }
                        className="rounded-full bg-[#40916c] px-4 py-1.5 font-bold text-white"
                      >
                        +4h &amp; Issue Certificate
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          decideApplication("VOLUNTEER", v.id, "INFO_REQUESTED", {
                            remarks: "Please share your weekend availability.",
                          })
                        }
                        className="rounded-full border border-[#dcece3] px-4 py-1.5 font-bold"
                      >
                        Request Info
                      </button>
                      <button
                        type="button"
                        onClick={() => decideApplication("VOLUNTEER", v.id, "REJECTED")}
                        className="rounded-full border border-red-300 px-4 py-1.5 font-bold text-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "womenSafety" && (
              <div className="space-y-4">
                {data.womenCases.length === 0 ? (
                  <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#1b4332]">
                    No women safety cases submitted yet.
                  </p>
                ) : (
                  data.womenCases.map((wc) => (
                    <div
                      key={wc.id}
                      className="rounded-2xl border border-[#dcece3] bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-[#133124]">
                              {wc.caseCode}
                            </span>
                            <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 font-bold text-[#1b4332]">
                              {wc.status}
                            </span>
                            <span className="rounded-full border border-[#dcece3] px-2.5 py-0.5 font-bold text-[#133124]">
                              Urgency: {wc.urgency}
                            </span>
                          </div>
                          <p className="mt-2 text-sm font-bold text-[#133124]">
                            {wc.category} — {wc.location}
                          </p>
                          <p className="mt-1 text-xs text-[#1b4332]">
                            Reporter:{" "}
                            {wc.isAnonymous
                              ? "Anonymous"
                              : `${wc.reporterName || "N/A"} (${wc.reporterPhone || "No phone"}${
                                  wc.reporterEmail ? `, ${wc.reporterEmail}` : ""
                                })`}
                          </p>
                          <p className="mt-2 text-sm text-[#133124]">{wc.description}</p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              updateSafetyCase(
                                wc.id,
                                "UNDER_REVIEW",
                                "Case received and under review by our support desk."
                              )
                            }
                            className="rounded-full border border-[#dcece3] px-3.5 py-1.5 font-bold text-[#1b4332]"
                          >
                            Under Review
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSafetyCase(
                                wc.id,
                                "IN_PROGRESS",
                                "Support coordinator assigned and assistance in progress."
                              )
                            }
                            className="rounded-full bg-[#40916c] px-3.5 py-1.5 font-bold text-white"
                          >
                            In Progress
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSafetyCase(
                                wc.id,
                                "RESOLVED",
                                "Case resolved and follow-up completed."
                              )
                            }
                            className="rounded-full bg-[#1b4332] px-3.5 py-1.5 font-bold text-white"
                          >
                            Mark Resolved
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "donations" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <a
                    href="/api/admin/donations/export"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Download className="h-4 w-4" />
                    Export Donations CSV
                  </a>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold">
                      <tr>
                        <th className="p-3">Reference</th>
                        <th className="p-3">Donor</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Purpose</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.donations.map((d) => (
                        <tr key={d.id} className="border-b border-[#f0f7f2]">
                          <td className="p-3 font-mono">{d.referenceCode}</td>
                          <td className="p-3">
                            {d.donorName} ({d.donorEmail})
                          </td>
                          <td className="p-3 font-bold">
                            ₹{Math.round(d.amountInPaise / 100).toLocaleString("en-IN")}
                          </td>
                          <td className="p-3">{d.purpose}</td>
                          <td className="p-3">{d.status}</td>
                          <td className="p-3">
                            {d.receipt ? (
                              <a
                                href={`/api/receipts/${d.receipt.id}/pdf`}
                                className="font-bold text-[#1b4332] underline"
                              >
                                {d.receipt.receiptNumber}
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "luckyDraw" && (
              <div className="space-y-8">
                <div className="grid gap-6 lg:grid-cols-2">
                  <form
                    onSubmit={createLuckyDraw}
                    className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                  >
                    <h2 className="font-bold">Create / Enable Lucky Draw</h2>
                    <input
                      required
                      placeholder="Campaign Title *"
                      value={drawTitle}
                      onChange={(e) => setDrawTitle(e.target.value)}
                      className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min={10}
                      required
                      placeholder="Ticket Price (INR)"
                      value={drawPrice}
                      onChange={(e) => setDrawPrice(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder="Description / Prize Details"
                      value={drawDesc}
                      onChange={(e) => setDrawDesc(e.target.value)}
                      className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={drawAutoTree}
                        onChange={(e) => setDrawAutoTree(e.target.checked)}
                      />
                      Auto-issue unique ticket on verified Tree Plantation donations
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={drawLegalChecked}
                        onChange={(e) => setDrawLegalChecked(e.target.checked)}
                      />
                      Confirm legal &amp; compliance review completed
                    </label>
                    <button
                      type="submit"
                      className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                    >
                      Save Lucky Draw
                    </button>
                  </form>

                  <div className="space-y-3">
                    {data.luckyDraws.map((ld) => (
                      <div
                        key={ld.id}
                        className="rounded-2xl border border-[#dcece3] bg-white p-5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold">{ld.title}</p>
                          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-bold text-[#1b4332]">
                            {ld.isEnabled ? "ACTIVE" : "DISABLED"} • ₹{ld.ticketPriceInr}
                          </span>
                        </div>
                        {ld.description && <p className="mt-1 text-[#1b4332]">{ld.description}</p>}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              patchLuckyDraw({
                                action: "TOGGLE",
                                drawId: ld.id,
                                isEnabled: !ld.isEnabled,
                              })
                            }
                            className="rounded-full border border-[#dcece3] px-3.5 py-1.5 font-bold"
                          >
                            {ld.isEnabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              patchLuckyDraw({
                                action: "PICK_RANDOM_WINNER",
                                drawId: ld.id,
                              })
                            }
                            className="rounded-full bg-[#1b4332] px-3.5 py-1.5 font-bold text-white"
                          >
                            Pick Random Winner
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-base font-bold text-[#133124]">
                    Issued Lucky Draw Tickets ({data.luckyDrawTickets.length})
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold">
                        <tr>
                          <th className="p-3">Ticket No.</th>
                          <th className="p-3">Holder Name</th>
                          <th className="p-3">Contact</th>
                          <th className="p-3">Source</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Donation Ref</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.luckyDrawTickets.map((tk) => (
                          <tr key={tk.id} className="border-b border-[#f0f7f2]">
                            <td className="p-3 font-mono font-bold">{tk.ticketNumber}</td>
                            <td className="p-3 font-semibold">{tk.holderName}</td>
                            <td className="p-3">
                              {tk.holderEmail}
                              {tk.holderPhone ? ` • ${tk.holderPhone}` : ""}
                            </td>
                            <td className="p-3">{tk.sourceType}</td>
                            <td className="p-3">
                              ₹{Math.round(tk.amountInPaise / 100).toLocaleString("en-IN")}
                            </td>
                            <td className="p-3 font-mono">
                              {tk.donation?.referenceCode || "—"}
                            </td>
                            <td className="p-3">
                              {tk.isWinner ? (
                                <span className="rounded-full bg-[#1b4332] px-2.5 py-1 font-bold text-white">
                                  WINNER
                                </span>
                              ) : (
                                "Active"
                              )}
                            </td>
                            <td className="p-3">
                              {!tk.isWinner && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    patchLuckyDraw({ action: "MARK_WINNER", ticketId: tk.id })
                                  }
                                  className="rounded-full border border-[#dcece3] px-3 py-1 font-bold"
                                >
                                  Mark Winner
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === "projects" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={createProject}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Create Approved Project</h2>
                  <input
                    required
                    placeholder="Project Title *"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Slug (optional)"
                    value={projSlug}
                    onChange={(e) => setProjSlug(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Category"
                      value={projCategory}
                      onChange={(e) => setProjCategory(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Location *"
                      value={projLocation}
                      onChange={(e) => setProjLocation(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="number"
                    placeholder="Target Trees"
                    value={projTargetTrees}
                    onChange={(e) => setProjTargetTrees(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Description *"
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish Project
                  </button>
                </form>

                <div className="space-y-3">
                  {data.projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-[#dcece3] bg-white p-4 text-xs"
                    >
                      <p className="text-sm font-bold">{p.title}</p>
                      <p className="text-[#1b4332]">
                        {p.location} • {p.treesPlanted}/{p.targetTrees} trees • {p.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "events" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={createEvent}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Create Event</h2>
                  <input
                    required
                    placeholder="Event Title *"
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Location *"
                    value={evLocation}
                    onChange={(e) => setEvLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <input
                    type="datetime-local"
                    required
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Description *"
                    value={evDesc}
                    onChange={(e) => setEvDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Create Event
                  </button>
                </form>

                <div className="space-y-4">
                  {data.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border border-[#dcece3] bg-white p-4 text-xs"
                    >
                      <p className="text-sm font-bold">{ev.title}</p>
                      <p className="text-[#1b4332]">
                        {new Date(ev.startDate).toLocaleString("en-IN")} • {ev.registrations.length}{" "}
                        registrations
                      </p>
                      {ev.registrations.map((r) => (
                        <div
                          key={r.id}
                          className="mt-2 flex items-center justify-between rounded-xl bg-[#f7fcf8] p-2"
                        >
                          <span>
                            {r.name} ({r.roleType}) — {r.attendance}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => markAttendance(r.id, "PRESENT")}
                              className="rounded-full bg-[#1b4332] px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => markAttendance(r.id, "ABSENT")}
                              className="rounded-full border border-[#dcece3] px-2.5 py-1 text-[11px] font-bold"
                            >
                              Absent
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "media" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={addGalleryItem}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Add Gallery Media</h2>
                  <input
                    required
                    placeholder="Title *"
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Category *"
                      value={galCategory}
                      onChange={(e) => setGalCategory(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <select
                      value={galType}
                      onChange={(e) => setGalType(e.target.value as "PHOTO" | "VIDEO")}
                      className="rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-sm"
                    >
                      <option value="PHOTO">PHOTO</option>
                      <option value="VIDEO">VIDEO</option>
                    </select>
                  </div>
                  <input
                    type="url"
                    required
                    placeholder="Media URL *"
                    value={galUrl}
                    onChange={(e) => setGalUrl(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish Media
                  </button>
                </form>
                <div className="space-y-2">
                  {data.gallery.map((g) => (
                    <div key={g.id} className="rounded-xl border border-[#dcece3] bg-white p-3 text-xs">
                      <strong>{g.title}</strong> ({g.mediaType} • {g.category})
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "academy" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={createCourse}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Create AYKON Academy Course</h2>
                  <input
                    required
                    placeholder="Course Title *"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Instructor *"
                      value={courseInstructor}
                      onChange={(e) => setCourseInstructor(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                    <input
                      required
                      placeholder="Category *"
                      value={courseCategory}
                      onChange={(e) => setCourseCategory(e.target.value)}
                      className="rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Course Description *"
                    value={courseDesc}
                    onChange={(e) => setCourseDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish Course
                  </button>
                </form>
                <div className="space-y-2">
                  {data.courses.map((c) => (
                    <div key={c.id} className="rounded-xl border border-[#dcece3] bg-white p-4 text-xs">
                      <p className="text-sm font-bold">{c.title}</p>
                      <p className="text-[#1b4332]">
                        {c.instructor} • {c._count.materials} lessons • {c._count.enrollments}{" "}
                        enrolled
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "announcements" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={publishAnnouncement}
                  className="space-y-3 rounded-2xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="font-bold">Publish Announcement &amp; Notification</h2>
                  <input
                    required
                    placeholder="Announcement Title *"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <select
                    value={annAudience}
                    onChange={(e) =>
                      setAnnAudience(e.target.value as "ALL" | "MEMBERS" | "VOLUNTEERS")
                    }
                    className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">All Users &amp; Public</option>
                    <option value="MEMBERS">Members Only</option>
                    <option value="VOLUNTEERS">Volunteers Only</option>
                  </select>
                  <textarea
                    required
                    rows={4}
                    placeholder="Message *"
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    className="w-full rounded-xl border border-[#dcece3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Publish &amp; Notify
                  </button>
                </form>
                <div className="space-y-2">
                  {data.announcements.map((a) => (
                    <div key={a.id} className="rounded-xl border border-[#dcece3] bg-white p-4 text-xs">
                      <p className="font-bold">{a.title}</p>
                      <p className="text-[#1b4332]">Audience: {a.audience}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "audit" && (
              <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold">
                    <tr>
                      <th className="p-3">Time</th>
                      <th className="p-3">Actor</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Entity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.auditLogs.map((log) => (
                      <tr key={log.id} className="border-b border-[#f0f7f2]">
                        <td className="p-3">{new Date(log.createdAt).toLocaleString("en-IN")}</td>
                        <td className="p-3">{log.actor?.email || "System"}</td>
                        <td className="p-3 font-bold">{log.action}</td>
                        <td className="p-3">{log.entityType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        </main>
      </div>
    </div>
  );
}
