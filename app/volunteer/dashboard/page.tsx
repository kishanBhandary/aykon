"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Award, Bell, CalendarCheck, LogOut, Sprout, UserCheck } from "lucide-react";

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
    location: string;
    startDate: string;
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

export default function VolunteerDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<VolunteerPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [skillsText, setSkillsText] = useState("Tree Plantation, Community Outreach");
  const [city, setCity] = useState("");
  const [availability, setAvailability] = useState("Weekends");
  const [bio, setBio] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    const res = await fetch("/api/volunteer");
    if (res.status === 401) {
      router.push("/auth/login?next=/volunteer/dashboard");
      return;
    }
    if (res.status === 403) {
      router.push("/member");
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
      body: JSON.stringify({ skills, city, availability, bio }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("Volunteer profile saved and submitted for review.");
      await loadDashboard();
    } else {
      setMsg(json.error || "Failed to save profile");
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
    router.push("/");
  }

  return (
    <PageShell
      badge="Volunteer Portal"
      title={data ? `Volunteer Dashboard — ${data.user.fullName}` : "Volunteer Dashboard"}
      subtitle="Track your approval status, volunteering opportunities, attendance, and certificates."
    >
      {loading ? (
        <p className="text-sm text-[#1b4332]">Loading volunteer dashboard...</p>
      ) : !data ? (
        <p className="text-sm text-red-600">Unable to load volunteer dashboard.</p>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#e9f5ec] px-4 py-1.5 text-xs font-bold text-[#1b4332]">
                Status: {data.volunteer?.status || "PROFILE INCOMPLETE"}
              </span>
              {data.volunteer && (
                <span className="rounded-full border border-[#dcece3] px-4 py-1.5 text-xs font-bold text-[#133124]">
                  Code: {data.volunteer.volunteerCode} • {data.volunteer.totalHours} hrs
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dcece3] px-4 py-2 text-xs font-bold text-[#133124]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>

          {data.volunteer?.adminRemarks && (
            <div className="rounded-2xl border border-[#c6e5d3] bg-[#f7fcf8] p-4 text-xs font-medium text-[#133124]">
              <strong>Admin Feedback:</strong> {data.volunteer.adminRemarks}
            </div>
          )}

          {msg && (
            <p className="rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
              {msg}
            </p>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Volunteer Profile Form */}
            <form
              onSubmit={saveProfile}
              className="space-y-4 rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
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

            {/* Certificate & Notifications */}
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                  <Award className="h-5 w-5 text-[#40916c]" />
                  Volunteer Certificate
                </h2>
                {data.volunteer?.certificateReady && data.volunteer.certificateCode ? (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs text-[#133124]">
                      Certificate ID: <strong>{data.volunteer.certificateCode}</strong>
                    </p>
                    <a
                      href="/api/volunteer/certificate/pdf"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      Download Certificate PDF
                    </a>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#1b4332]">
                    Your certificate will become downloadable here once approved and issued by
                    administration.
                  </p>
                )}
              </div>

              <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
                <h3 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                  <Bell className="h-5 w-5 text-[#1b4332]" />
                  Volunteer Notifications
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
          </div>

          {/* Opportunities & Attendance */}
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                <Sprout className="h-5 w-5 text-[#1b4332]" />
                Volunteering Opportunities
              </h2>
              <div className="mt-4 space-y-3">
                {data.upcomingEvents.length === 0 ? (
                  <p className="text-xs text-[#1b4332]">No upcoming events available.</p>
                ) : (
                  data.upcomingEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#e9f5ec] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#133124]">{ev.title}</p>
                        <p className="text-xs text-[#1b4332]">
                          {new Date(ev.startDate).toLocaleDateString("en-IN")} • {ev.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => joinEvent(ev.id)}
                        className="shrink-0 rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                      >
                        Join
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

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
          </div>
        </div>
      )}
    </PageShell>
  );
}
