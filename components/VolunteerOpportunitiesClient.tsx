"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, MapPin, Megaphone, Users, X } from "lucide-react";

export type VolunteerEventItem = {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string;
  status: string;
  capacity: number | null;
  registrationsCount: number;
};

export type VolunteerCampaignItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: string;
  startDate: string | null;
};

export function VolunteerOpportunitiesClient({
  upcomingEvents,
  campaigns,
}: {
  upcomingEvents: VolunteerEventItem[];
  campaigns: VolunteerCampaignItem[];
}) {
  const [selectedEvent, setSelectedEvent] = useState<VolunteerEventItem | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [joinedIds, setJoinedIds] = useState<Record<string, boolean>>({});

  async function handleVolunteerSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          notes: notes.trim() || undefined,
          roleType: "VOLUNTEER",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to register as volunteer.");
      } else {
        setJoinedIds((prev) => ({ ...prev, [selectedEvent.id]: true }));
        setSuccessMsg(
          `You are registered as a volunteer for "${selectedEvent.title}"! Check your Volunteer Dashboard for attendance and certificates.`
        );
        setName("");
        setEmail("");
        setPhone("");
        setNotes("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* Upcoming Events */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
              Live Opportunities
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#133124]">
              Upcoming Events &amp; Volunteering Drives
            </h2>
            <p className="mt-1 text-sm text-[#2d6a4f]">
              Choose an upcoming AYKON event below and sign up as a field volunteer.
            </p>
          </div>
          <Link
            href="/events"
            className="text-xs font-bold text-[#1b4332] underline hover:text-[#40916c]"
          >
            View All Events
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8 text-center">
            <p className="text-sm font-semibold text-[#133124]">
              No upcoming events published right now.
            </p>
            <p className="mt-1 text-xs text-[#2d6a4f]">
              You can still register as a general AYKON volunteer below to be notified when new drives are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {upcomingEvents.map((ev) => {
              const isJoined = Boolean(joinedIds[ev.id]);
              return (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-[11px] font-bold uppercase text-[#1b4332]">
                        {ev.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d6a4f]">
                        <Users className="h-3.5 w-3.5" />
                        {ev.registrationsCount}
                        {ev.capacity ? ` / ${ev.capacity}` : ""} joined
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-extrabold text-[#133124]">{ev.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-[#2d6a4f]">{ev.description}</p>

                    <div className="mt-4 space-y-1.5 text-xs text-[#1b4332]">
                      <p className="flex items-center gap-2 font-medium">
                        <Calendar className="h-4 w-4 text-[#40916c]" />
                        {new Date(ev.startDate).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                      <p className="flex items-center gap-2 font-medium">
                        <MapPin className="h-4 w-4 text-[#40916c]" />
                        {ev.location}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEvent(ev);
                        setError(null);
                        setSuccessMsg(null);
                      }}
                      className="rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#133124]"
                    >
                      {isJoined ? "Registered as Volunteer ✓" : "Become Volunteer for this Event"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Campaigns */}
      {campaigns.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#1b4332]" />
            <h2 className="text-xl font-extrabold text-[#133124]">
              Active Campaigns
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6"
              >
                <div>
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase text-[#1b4332]">
                    {camp.status}
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-[#133124]">{camp.title}</h3>
                  <p className="mt-2 text-sm text-[#2d6a4f]">{camp.description}</p>
                </div>
                <div className="mt-5">
                  <Link
                    href={`/auth/volunteer/login?mode=signup&campaign=${encodeURIComponent(camp.slug)}`}
                    className="inline-block rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#133124]"
                  >
                    Become Volunteer for this Campaign
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Volunteer Registration Modal for Selected Event */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#c6e5d3] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#40916c]">
                  Event Volunteer Registration
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#133124]">
                  {selectedEvent.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#2d6a4f]">
                  {new Date(selectedEvent.startDate).toLocaleDateString("en-IN")} •{" "}
                  {selectedEvent.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-lg p-1 text-[#1b4332] hover:bg-[#e9f5ec]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {successMsg ? (
              <div className="mt-5 space-y-4 rounded-2xl bg-[#f7fcf8] p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#1b4332]" />
                <p className="text-sm font-bold text-[#133124]">{successMsg}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Link
                    href="/volunteer/dashboard"
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                  >
                    Open Volunteer Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="rounded-full border border-[#1b4332] px-5 py-2 text-xs font-bold text-[#1b4332]"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleVolunteerSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1 w-full rounded-xl border border-[#c6e5d3] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-[#c6e5d3] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full rounded-xl border border-[#c6e5d3] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">
                    Skills / Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Plantation logistics, first-aid, photography..."
                    className="mt-1 w-full rounded-xl border border-[#c6e5d3] px-3.5 py-2.5 text-sm"
                  />
                </div>

                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="rounded-full border border-[#c6e5d3] px-4 py-2 text-xs font-bold text-[#1b4332]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Confirm Volunteer Signup"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
