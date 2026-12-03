"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  HeartHandshake,
  LogOut,
  Settings,
  Ticket,
  TreePine,
  UserCheck,
} from "lucide-react";

type MemberPayload = {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: string;
    preferredLang: string;
  };
  member: {
    id: string;
    memberCode: string;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    occupation: string | null;
    status: string;
    adminRemarks: string | null;
    memberships: Array<{
      id: string;
      tier: string;
      status: string;
      cardNumber: string | null;
      startDate: string | null;
    }>;
  } | null;
  donations: Array<{
    id: string;
    amountInPaise: number;
    purpose: string;
    status: string;
    referenceCode: string;
    createdAt: string;
    receipt: { id: string; receiptNumber: string } | null;
    luckyDrawTicket: { ticketNumber: string; isWinner: boolean } | null;
    project: {
      id: string;
      title: string;
      location: string;
      category: string;
      treesPlanted: number;
      targetTrees: number;
      status: string;
    } | null;
  }>;
  luckyDrawTickets: Array<{
    id: string;
    ticketNumber: string;
    sourceType: string;
    amountInPaise: number;
    isWinner: boolean;
    issuedAt: string;
    luckyDraw: { title: string; drawDate: string | null };
  }>;
  eventRegistrations: Array<{
    id: string;
    attendance: string;
    event: { id: string; title: string; startDate: string; location: string };
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>;
};

export default function MemberDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<MemberPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<
    "overview" | "apply" | "donations" | "tickets" | "events" | "settings"
  >("overview");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Membership application state
  const [tier, setTier] = useState<"ANNUAL" | "LIFETIME" | "PATRON" | "STUDENT">("ANNUAL");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [pincode, setPincode] = useState("");
  const [occupation, setOccupation] = useState("");

  // Settings state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  async function loadPortal() {
    setLoading(true);
    const res = await fetch("/api/member");
    if (res.status === 401) {
      router.push("/auth/login?next=/member");
      return;
    }
    if (res.status === 403) {
      router.push("/volunteer/dashboard");
      return;
    }
    if (res.ok) {
      const json: MemberPayload = await res.json();
      setData(json);
      setFullName(json.user.fullName);
      setPhone(json.user.phone || "");
      if (json.member) {
        setAddress(json.member.address || "");
        setCity(json.member.city || "");
        setStateVal(json.member.state || "");
        setPincode(json.member.pincode || "");
        setOccupation(json.member.occupation || "");
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPortal();
  }, []);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/member", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier, address, city, state: stateVal, pincode, occupation }),
    });
    const json = await res.json();
    if (res.ok) {
      setStatusMsg("Membership application submitted for admin review.");
      await loadPortal();
      setTab("overview");
    } else {
      setStatusMsg(json.error || "Failed to submit application");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/member", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone }),
    });
    if (res.ok) {
      setStatusMsg("Account settings updated.");
      await loadPortal();
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    await loadPortal();
  }

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/");
  }

  const latestMembership = data?.member?.memberships?.[0];

  return (
    <PageShell
      badge="Member Portal"
      title={data ? `Welcome, ${data.user.fullName}` : "Member Portal"}
      subtitle="Manage your membership, digital card, verified donation receipts, and event registrations."
    >
      {loading ? (
        <p className="text-sm text-[#1b4332]">Loading member portal...</p>
      ) : !data ? (
        <p className="text-sm text-red-600">Unable to load member portal.</p>
      ) : (
        <div className="space-y-8">
          {/* Top Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5f0e8] pb-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "overview", label: "Overview & Card", icon: CreditCard },
                { id: "apply", label: "Membership Application", icon: UserCheck },
                { id: "donations", label: "Donations & Plants", icon: HeartHandshake },
                { id: "tickets", label: "Lucky Draw Tickets", icon: Ticket },
                { id: "events", label: "My Events", icon: CalendarDays },
                { id: "settings", label: "Account Settings", icon: Settings },
              ].map((tItem) => {
                const Icon = tItem.icon;
                return (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setTab(tItem.id as typeof tab)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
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
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dcece3] px-4 py-2 text-xs font-bold text-[#133124] hover:bg-[#f7fcf8]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>

          {statusMsg && (
            <p className="rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
              {statusMsg}
            </p>
          )}

          {tab === "overview" && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Digital Membership Card */}
              <div className="rounded-3xl bg-gradient-to-br from-[#133124] via-[#1b4332] to-[#245940] p-7 text-white shadow-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9fd9b6]">
                      AYKON FOUNDATION TRUST (R)
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold">Digital Membership Card</h2>
                  </div>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                    {data.member?.status || "NOT APPLIED"}
                  </span>
                </div>
                <div className="mt-8 space-y-2">
                  <p className="text-lg font-bold">{data.user.fullName}</p>
                  <p className="text-xs text-[#d3ecd8]">{data.user.email}</p>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
                  <div>
                    <p className="text-[#9fd9b6]">Member Code</p>
                    <p className="mt-0.5 font-bold">{data.member?.memberCode || "Pending"}</p>
                  </div>
                  <div>
                    <p className="text-[#9fd9b6]">Tier / Card No.</p>
                    <p className="mt-0.5 font-bold">
                      {latestMembership
                        ? `${latestMembership.tier}${
                            latestMembership.cardNumber ? ` • ${latestMembership.cardNumber}` : ""
                          }`
                        : "Apply to Activate"}
                    </p>
                  </div>
                </div>
                {data.member?.adminRemarks && (
                  <p className="mt-4 rounded-xl bg-white/10 p-3 text-xs text-[#ebf7ee]">
                    Admin Note: {data.member.adminRemarks}
                  </p>
                )}
              </div>

              {/* Notifications */}
              <div className="rounded-3xl border border-[#dcece3] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-[#133124]">
                    <Bell className="h-5 w-5 text-[#1b4332]" />
                    Notifications
                  </h3>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-bold text-[#1b4332] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {data.notifications.length === 0 ? (
                    <p className="text-xs text-[#1b4332]">No notifications yet.</p>
                  ) : (
                    data.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-2xl border p-3.5 text-xs ${
                          n.isRead
                            ? "border-[#e9f5ec] bg-white"
                            : "border-[#b7dfc5] bg-[#f7fcf8]"
                        }`}
                      >
                        <p className="font-bold text-[#133124]">{n.title}</p>
                        <p className="mt-1 text-[#133124]">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === "apply" && (
            <form
              onSubmit={handleApply}
              className="max-w-xl space-y-4 rounded-3xl border border-[#dcece3] bg-white p-6"
            >
              <h2 className="text-xl font-bold text-[#133124]">Membership Application</h2>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Membership Tier</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as typeof tier)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="ANNUAL">Annual Member</option>
                  <option value="LIFETIME">Lifetime Member</option>
                  <option value="PATRON">Patron Member</option>
                  <option value="STUDENT">Student Member</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="State *"
                  value={stateVal}
                  onChange={(e) => setStateVal(e.target.value)}
                  className="rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Pincode *"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Occupation (Optional)"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white"
              >
                Submit Application
              </button>
            </form>
          )}

          {tab === "donations" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#133124]">Donation History</h2>
                <Link
                  href="/donate"
                  className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                >
                  New Donation
                </Link>
              </div>
              {data.donations.length === 0 ? (
                <p className="rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6 text-sm text-[#133124]">
                  No donations recorded under your account yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.donations.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dcece3] bg-white p-5"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#133124]">
                          ₹{(d.amountInPaise / 100).toLocaleString("en-IN")} — {d.purpose}
                        </p>
                        <p className="text-xs text-[#1b4332]">
                          Ref: {d.referenceCode} • Status: {d.status} •{" "}
                          {new Date(d.createdAt).toLocaleDateString("en-IN")}
                        </p>
                        {d.project && (
                          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-[#f7fcf8] px-2.5 py-1 text-xs font-semibold text-[#1b4332]">
                            <TreePine className="h-3.5 w-3.5" />
                            <span>
                              Plant/Project: {d.project.title} ({d.project.location} •{" "}
                              {d.project.treesPlanted} trees planted)
                            </span>
                          </p>
                        )}
                        {d.luckyDrawTicket && (
                          <p className="mt-1.5 ml-1.5 inline-flex items-center gap-1 rounded-lg bg-[#e9f5ec] px-2.5 py-1 font-mono text-xs font-bold text-[#133124]">
                            <Ticket className="h-3.5 w-3.5" />
                            {d.luckyDrawTicket.ticketNumber}
                            {d.luckyDrawTicket.isWinner ? " (WINNER)" : ""}
                          </p>
                        )}
                      </div>
                      {d.receipt && d.status === "VERIFIED" && (
                        <a
                          href={`/api/receipts/${d.receipt.id}/pdf`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Receipt PDF ({d.receipt.receiptNumber})
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "tickets" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#133124]">My Lucky Draw Tickets</h2>
                <Link
                  href="/lucky-draw"
                  className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                >
                  Buy / Verify Ticket
                </Link>
              </div>
              {data.luckyDrawTickets.length === 0 ? (
                <p className="rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6 text-sm text-[#1b4332]">
                  No Lucky Draw tickets issued under your account yet.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.luckyDrawTickets.map((tk) => (
                    <div
                      key={tk.id}
                      className="rounded-2xl border border-[#dcece3] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-extrabold text-[#133124]">
                          {tk.ticketNumber}
                        </span>
                        <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                          {tk.isWinner ? "WINNER" : "ACTIVE"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[#1b4332]">
                        {tk.luckyDraw.title}
                      </p>
                      <p className="mt-1 text-xs text-[#1b4332]">
                        Source: {tk.sourceType} • ₹
                        {Math.round(tk.amountInPaise / 100).toLocaleString("en-IN")} •{" "}
                        {new Date(tk.issuedAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "events" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#133124]">Registered Events</h2>
                <Link
                  href="/events"
                  className="rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                >
                  Browse Events
                </Link>
              </div>
              {data.eventRegistrations.length === 0 ? (
                <p className="rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6 text-sm text-[#133124]">
                  You have not registered for any events yet.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.eventRegistrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-2xl border border-[#dcece3] bg-white p-5"
                    >
                      <p className="font-bold text-[#133124]">{reg.event.title}</p>
                      <p className="mt-1 text-xs text-[#1b4332]">
                        {new Date(reg.event.startDate).toLocaleDateString("en-IN")} •{" "}
                        {reg.event.location}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {reg.attendance}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-md space-y-4 rounded-3xl border border-[#dcece3] bg-white p-6"
            >
              <h2 className="text-xl font-bold text-[#133124]">Account Settings</h2>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#1b4332] px-6 py-2.5 text-xs font-bold text-white"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>
      )}
    </PageShell>
  );
}
