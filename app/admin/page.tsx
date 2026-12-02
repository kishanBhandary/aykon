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
  ShieldCheck,
  TreePine,
  Users,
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
};

type AdminTab =
  | "overview"
  | "users"
  | "memberships"
  | "volunteers"
  | "donations"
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

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> =
    [
      { id: "overview", label: "Overview", icon: Activity },
      { id: "users", label: "Users", icon: Users },
      { id: "memberships", label: "Memberships", icon: ShieldCheck },
      { id: "volunteers", label: "Volunteers", icon: Award },
      { id: "donations", label: "Donations", icon: HeartHandshake },
      { id: "projects", label: "Projects", icon: TreePine },
      { id: "events", label: "Events", icon: CalendarDays },
      { id: "media", label: "Media", icon: ImageIcon },
      { id: "academy", label: "Academy", icon: BookOpen },
      { id: "announcements", label: "Announcements", icon: Megaphone },
      { id: "audit", label: "Audit Logs", icon: FileText },
    ];

  return (
    <div className="min-h-screen bg-[#f7fcf8] text-[#133124]">
      <header className="border-b border-[#dcece3] bg-[#133124] px-4 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9fd9b6]">
              AYKON FOUNDATION TRUST (R)
            </p>
            <h1 className="text-lg font-extrabold sm:text-xl">Administration Console</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-bold text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8">
        <div className="flex flex-wrap gap-2 border-b border-[#dcece3] pb-4">
          {tabs.map((tItem) => {
            const Icon = tItem.icon;
            return (
              <button
                key={tItem.id}
                type="button"
                onClick={() => setTab(tItem.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  tab === tItem.id
                    ? "bg-[#1b4332] text-white"
                    : "border border-[#dcece3] bg-white text-[#1b4332]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tItem.label}
              </button>
            );
          })}
        </div>

        {msg && (
          <p className="mt-4 rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
            {msg}
          </p>
        )}

        {loading || !data ? (
          <p className="mt-6 text-sm text-[#1b4332]">Loading administration data...</p>
        ) : (
          <div className="mt-6">
            {tab === "overview" && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: "Total Members", value: data.stats.totalMembers },
                  { label: "Total Volunteers", value: data.stats.totalVolunteers },
                  {
                    label: "Verified Donations",
                    value: `₹${data.stats.totalDonationsInr.toLocaleString("en-IN")} (${data.stats.verifiedDonationsCount})`,
                  },
                  { label: "Active Projects", value: data.stats.activeProjects },
                  { label: "Upcoming Events", value: data.stats.upcomingEvents },
                  { label: "Pending Applications", value: data.stats.pendingApplications },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-[#133124]">{kpi.value}</p>
                  </div>
                ))}
              </div>
            )}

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
  );
}
