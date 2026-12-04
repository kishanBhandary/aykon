"use client";

import React, { useState } from "react";
import { CalendarDays, CheckCircle2, MapPin, Sparkles, X } from "lucide-react";

export type PublicEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string;
  status: string;
  imageUrl: string | null;
  capacity: number | null;
  registrationsCount: number;
};

export type PublicCampaign = {
  id: string;
  title: string;
  description: string;
  status: string;
};

export type PublicLuckyDraw = {
  id: string;
  title: string;
  description: string | null;
  drawDate: string | null;
};

export function EventsClient({
  upcomingEvents,
  pastEvents,
  campaigns,
  luckyDraws,
}: {
  upcomingEvents: PublicEvent[];
  pastEvents: PublicEvent[];
  campaigns: PublicCampaign[];
  luckyDraws: PublicLuckyDraw[];
}) {
  const [selectedEvent, setSelectedEvent] = useState<PublicEvent | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [roleType, setRoleType] = useState<"ATTENDEE" | "VOLUNTEER">("ATTENDEE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          name,
          email,
          phone,
          roleType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Network error while registering");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-12">
      {/* Upcoming Events */}
      <section>
        <h2 className="text-2xl font-bold text-[#133124]">Upcoming Events</h2>
        {upcomingEvents.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6 text-sm text-[#133124]">
            No upcoming events are scheduled right now. Please check back soon for our next
            community and plantation drives.
          </p>
        ) : (
          <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((ev) => (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
              >
                <div>
                  {ev.imageUrl && (
                    <img
                      src={ev.imageUrl}
                      alt={ev.title}
                      className="mb-4 h-40 w-full rounded-2xl object-cover"
                    />
                  )}
                  <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                    {ev.status}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-[#133124]">{ev.title}</h3>
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#1b4332]">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                    {new Date(ev.startDate).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                    })}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#1b4332]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {ev.location}
                  </p>
                  <p className="mt-3 text-sm text-[#133124]">{ev.description}</p>
                </div>

                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEvent(ev);
                      setSuccess(false);
                      setError(null);
                    }}
                    className="w-full rounded-full bg-[#1b4332] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#245940]"
                  >
                    Register for Event
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Active Campaigns */}
      {campaigns.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-[#133124]">Campaigns</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-[#40916c]">
                  {camp.status}
                </span>
                <h3 className="mt-2 text-xl font-bold text-[#133124]">{camp.title}</h3>
                <p className="mt-2 text-sm text-[#133124]">{camp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-[#133124]">Past Events</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {pastEvents.map((ev) => (
              <div key={ev.id} className="rounded-2xl border border-[#dcece3] bg-white p-5">
                <p className="text-xs font-bold text-[#1b4332]">
                  {new Date(ev.startDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#133124]">{ev.title}</h3>
                <p className="mt-1 text-xs text-[#1b4332]">{ev.location}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Registration Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#133124]">
                Register: {selectedEvent.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="rounded-full p-1 text-[#1b4332] hover:bg-[#f4f9f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {success ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#1b4332]" />
                <p className="mt-3 font-bold text-[#133124]">Registration Confirmed!</p>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="mt-4 rounded-full bg-[#1b4332] px-5 py-2 text-xs font-bold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                />
                <select
                  value={roleType}
                  onChange={(e) => setRoleType(e.target.value as "ATTENDEE" | "VOLUNTEER")}
                  className="w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                >
                  <option value="ATTENDEE">Attendee / Participant</option>
                  <option value="VOLUNTEER">Event Volunteer</option>
                </select>
                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-[#1b4332] py-2.5 text-sm font-bold text-white"
                >
                  {loading ? "Submitting..." : "Confirm Registration"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
