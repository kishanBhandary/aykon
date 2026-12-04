"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Award,
  Bell,
  CalendarCheck,
  LogOut,
  Menu,
  RefreshCw,
  Sprout,
  UserCheck,
  X,
} from "lucide-react";

type VolunteerPayload = {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
  };
  volunteer: {
    id: string;
    volunteerCode: string;
    skills: string[];
    availability: string | null;
    interests: string[];
    city: string | null;
    bio: string | null;
    status: string;
    adminRemarks: string | null;
    totalHours: number;
    certificateCode: string | null;
    certificateReady: boolean;
    treePlantations: Array<{
      id: string;
      location: string;
      plantationDate: string;
      treesCount: number;
      project: { title: string };
    }>;
  } | null;
  upcomingEvents: Array<{
    id: string;
    title: string;
    description: string;
    location: string;
    startDate: string;
    imageUrl: string | null;
    capacity: number | null;
    status: string;
    _count?: { registrations: number };
  }>;
  participations: Array<{
    id: string;
    attendance: string;
    roleType: string;
    event: { id: string; title: string; startDate: string; location: string };
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    isRead: boolean;
  }>;
};

type VolunteerTab = "profile" | "opportunities" | "attendance" | "certificates";

export default function VolunteerDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<VolunteerPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<VolunteerTab>("profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [skillsText, setSkillsText] = useState("Tree Plantation, Community Outreach");
  const [city, setCity] = useState("");
  const [availability, setAvailability] = useState("Weekends");
  const [bio, setBio] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    const res = await fetch("/api/volunteer");
    if (res.status === 401) {
      router.push("/auth/volunteer/login");
      return;
    }
    if (res.status === 403) {
      router.push("/unauthorized");
      return;
    }
    if (res.ok) {
      const json: VolunteerPayload = await res.json();
      setData(json);
      if (json.volunteer) {
        setSkillsText(json.volunteer.skills.join(", "));
        setCity(json.volunteer.city || "");
        setAvailability(json.volunteer.availability || "Weekends");
        setBio(json.volunteer.bio || "");
      }
    }
    setLoading(false);
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadDashboard();
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/volunteer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skills,
        availability,
        interests: skills,
        city,
        bio,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Volunteer profile saved.");
      await loadDashboard();
    } else {
      setMsg(json.error || "Unable to save profile");
    }
  }

  async function joinEvent(eventId: string) {
    if (!data) return;
    const res = await fetch("/api/events/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId,
        name: data.user.fullName,
        email: data.user.email,
        phone: data.user.phone || undefined,
        roleType: "VOLUNTEER",
      }),
    });
    if (res.ok) {
      setMsg("Registered as event volunteer!");
      await loadDashboard();
    }
  }

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/auth/volunteer/login");
  }

  const navItems: Array<{
    id: VolunteerTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "profile", label: "Profile & Application", icon: UserCheck },
    { id: "opportunities", label: "Upcoming Drives", icon: Sprout },
    { id: "attendance", label: "Participation & Hours", icon: CalendarCheck },
    { id: "certificates", label: "Certificates & Alerts", icon: Award },
  ];

  const activeLabel = navItems.find((n) => n.id === tab)?.label || "Volunteer Dashboard";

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
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setMsg(null);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  isActive
                    ? "border-l-4 border-[#1b4332] bg-[#e9f5ec] font-bold text-[#133124]"
                    : "text-[#1b4332] hover:bg-[#f7fcf8]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#e8ece7] pt-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#40916c]">
            Volunteer Account
          </p>
          <div className="mt-2 space-y-1">
            {data && (
              <div className="px-3 py-1.5 text-xs">
                <p className="font-bold text-[#133124]">{data.user.fullName}</p>
                <p className="truncate text-[11px] text-[#1b4332]">{data.user.email}</p>
              </div>
            )}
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

      <div className="mt-4 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-3.5 text-xs">
        <div className="flex items-center justify-between py-1">
          <span className="text-[#1b4332]">Volunteer Code</span>
          <span className="font-mono font-bold text-[#133124]">
            {data?.volunteer?.volunteerCode || "—"}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Verified Hours</span>
          <span className="font-bold text-[#133124]">{data?.volunteer?.totalHours ?? 0} hrs</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7fcf8] text-[#133124]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#dcece3] bg-white lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-[#dcece3] bg-white shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#dcece3] bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-[#dcece3] p-2 text-[#1b4332]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm font-extrabold text-[#133124]">AYKON Volunteer Portal</p>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-[#dcece3] px-3 py-1 text-xs font-bold text-[#1b4332]"
          >
            Sign Out
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#40916c]">
                AYKON FOUNDATION TRUST (R) • VOLUNTEER PORTAL
              </p>
              <h1 className="text-2xl font-extrabold text-[#133124]">{activeLabel}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {data && (
                <span className="rounded-full bg-[#e9f5ec] px-4 py-1.5 text-xs font-bold text-[#1b4332]">
                  Status: {data.volunteer?.status || "PROFILE INCOMPLETE"}
                </span>
              )}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-full border border-[#dcece3] bg-white px-4 py-2 text-xs font-bold text-[#1b4332] shadow-sm hover:bg-[#e9f5ec] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>
          </div>

          {data?.volunteer?.adminRemarks && (
            <div className="mb-4 rounded-2xl border border-[#c6e5d3] bg-white p-4 text-xs font-medium text-[#133124]">
              <strong>Admin Feedback:</strong> {data.volunteer.adminRemarks}
            </div>
          )}

          {msg && (
            <p className="mb-4 rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
              {msg}
            </p>
          )}

          {loading ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-8 text-sm text-[#1b4332]">
              Loading volunteer dashboard...
            </div>
          ) : !data ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-8 text-sm text-red-600">
              Unable to load volunteer dashboard.
            </div>
          ) : (
            <div>
              {tab === "profile" && (
                <form
                  onSubmit={saveProfile}
                  className="max-w-2xl space-y-4 rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
                >
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                    <UserCheck className="h-5 w-5 text-[#1b4332]" />
                    Volunteer Profile &amp; Application
                  </h2>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">
                      Skills (comma-separated) *
                    </label>
                    <input
                      type="text"
                      required
                      value={skillsText}
                      onChange={(e) => setSkillsText(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">City *</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Availability *</label>
                      <input
                        type="text"
                        required
                        value={availability}
                        onChange={(e) => setAvailability(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Short Bio / Motivation</label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Save Volunteer Profile
                  </button>
                </form>
              )}

              {tab === "opportunities" && (
                <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                    <Sprout className="h-5 w-5 text-[#1b4332]" />
                    Volunteering Opportunities &amp; Events
                  </h2>
                  <p className="mt-1 text-xs text-[#2d6a4f]">
                    Review full event details below and join directly from your Volunteer Dashboard.
                  </p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {data.upcomingEvents.length === 0 ? (
                      <p className="text-xs text-[#1b4332]">No upcoming events available.</p>
                    ) : (
                      data.upcomingEvents.map((ev) => {
                        const alreadyJoined = data.participations.some(
                          (p) => p.event.id === ev.id
                        );
                        const regCount = ev._count?.registrations ?? 0;
                        return (
                          <div
                            key={ev.id}
                            className="flex flex-col justify-between rounded-2xl border border-[#e9f5ec] bg-[#f7fcf8] p-4"
                          >
                            <div>
                              {ev.imageUrl && (
                                <img
                                  src={ev.imageUrl}
                                  alt={ev.title}
                                  className="mb-3 h-36 w-full rounded-xl object-cover"
                                />
                              )}
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1b4332]">
                                  {ev.status}
                                </span>
                                <span className="text-[11px] font-semibold text-[#2d6a4f]">
                                  {regCount}
                                  {ev.capacity ? ` / ${ev.capacity}` : ""} joined
                                </span>
                              </div>
                              <p className="mt-2 text-sm font-extrabold text-[#133124]">
                                {ev.title}
                              </p>
                              <p className="mt-1 text-xs font-medium text-[#1b4332]">
                                {new Date(ev.startDate).toLocaleString("en-IN", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })}{" "}
                                • {ev.location}
                              </p>
                              <p className="mt-2 text-xs leading-relaxed text-[#2d6a4f]">
                                {ev.description}
                              </p>
                            </div>
                            <div className="mt-4 pt-2">
                              {alreadyJoined ? (
                                <span className="inline-flex w-full items-center justify-center rounded-full bg-[#e9f5ec] px-4 py-2 text-xs font-bold text-[#1b4332]">
                                  Joined ✓
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => joinEvent(ev.id)}
                                  className="w-full rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#133124]"
                                >
                                  Join Event
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {tab === "attendance" && (
                <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                    <CalendarCheck className="h-5 w-5 text-[#1b4332]" />
                    Participation &amp; Attendance
                  </h2>
                  <div className="mt-4 space-y-3">
                    {data.participations.length === 0 ? (
                      <p className="text-xs text-[#1b4332]">No event participation recorded yet.</p>
                    ) : (
                      data.participations.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-2xl border border-[#e9f5ec] p-4 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#133124]">{p.event.title}</p>
                            <p className="text-[#1b4332]">{p.event.location}</p>
                          </div>
                          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-bold text-[#1b4332]">
                            {p.attendance}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {tab === "certificates" && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                      <Award className="h-5 w-5 text-[#40916c]" />
                      Volunteer Certificate
                    </h2>
                    {data.volunteer?.certificateReady && data.volunteer.certificateCode ? (
                      <div className="mt-4 space-y-3">
                        <p className="text-xs text-[#133124]">
                          Certificate ID: <strong>{data.volunteer.certificateCode}</strong>
                        </p>
                        <a
                          href="/api/volunteer/certificate/pdf"
                          className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
                        >
                          Download Volunteer Certificate PDF
                        </a>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-[#1b4332]">
                        Your downloadable PDF certificate will unlock once an administrator approves
                        your volunteer hours.
                      </p>
                    )}
                  </div>

                  <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
                    <h3 className="flex items-center gap-2 text-base font-bold text-[#133124]">
                      <Bell className="h-4 w-4 text-[#1b4332]" />
                      Notifications
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {data.notifications.length === 0 ? (
                        <p className="text-xs text-[#1b4332]">No notifications yet.</p>
                      ) : (
                        data.notifications.map((n) => (
                          <div key={n.id} className="rounded-xl bg-[#f7fcf8] p-3 text-xs">
                            <p className="font-bold text-[#133124]">{n.title}</p>
                            <p className="mt-0.5 text-[#133124]">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
