"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MapPin, Megaphone, Users } from "lucide-react";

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
  return (
    <div className="space-y-10">
      {/* Live Published Events */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#40916c]">
              Live Volunteering Drives
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#133124]">
              Upcoming Events You Can Join
            </h2>
          </div>
          <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
            {upcomingEvents.length} Active {upcomingEvents.length === 1 ? "Event" : "Events"}
          </span>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6">
            <p className="text-sm font-semibold text-[#133124]">
              No upcoming events published right now.
            </p>
            <p className="mt-1 text-xs text-[#2d6a4f]">
              You can still register as a general AYKON volunteer below to be notified when new drives are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {upcomingEvents.map((ev) => (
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
                  <Link
                    href="/auth/volunteer/login?next=/volunteer/dashboard"
                    className="rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#133124]"
                  >
                    Sign In / Sign Up to Join Event
                  </Link>
                </div>
              </div>
            ))}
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
    </div>
  );
}
