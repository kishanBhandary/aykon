"use client";

import React from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Sparkles } from "lucide-react";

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
                  <Link
                    href="/auth/volunteer/login?next=/volunteer/dashboard"
                    className="block w-full rounded-full bg-[#1b4332] px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#245940]"
                  >
                    Sign In / Sign Up to Join
                  </Link>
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
    </div>
  );
}
