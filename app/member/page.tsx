"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  HeartHandshake,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  TreePine,
  UserCheck,
  X,
} from "lucide-react";

type MemberPayload = {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    avatarUrl?: string | null;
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
    paymentType?: string;
    transactionId?: string | null;
    status: string;
    referenceCode: string;
    createdAt: string;
    receipt: { id: string; receiptNumber: string } | null;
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

type MemberTab = "overview" | "apply" | "donations" | "events" | "settings";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

type MemberPlanTier =
  | "NATUREPRENEUR"
  | "GREEN_PATRON"
  | "EARTH_GUARDIAN"
  | "LEGACY_AMBASSADOR"
  | "GLOBAL_NATURE_LEADER";

const MEMBER_PLANS: Array<{
  tier: MemberPlanTier;
  title: string;
  priceLabel: string;
  minAmount: number;
  subtitle: string;
}> = [
  {
    tier: "NATUREPRENEUR",
    title: "AYKON Naturepreneur",
    priceLabel: "₹1,000",
    minAmount: 1000,
    subtitle: "Entry membership tier supporting community plantation & awareness.",
  },
  {
    tier: "GREEN_PATRON",
    title: "AYKON Green Patron",
    priceLabel: "₹10,000",
    minAmount: 10000,
    subtitle: "Active patron tier supporting tree plantation & welfare drives.",
  },
  {
    tier: "EARTH_GUARDIAN",
    title: "AYKON Earth Guardian",
    priceLabel: "₹1,00,000",
    minAmount: 100000,
    subtitle: "Dedicated earth guardian fellowship with AYKON Foundation Trust (R).",
  },
  {
    tier: "LEGACY_AMBASSADOR",
    title: "AYKON Legacy Ambassador",
    priceLabel: "₹10,00,000",
    minAmount: 1000000,
    subtitle: "Senior legacy ambassador supporting major environmental initiatives.",
  },
  {
    tier: "GLOBAL_NATURE_LEADER",
    title: "AYKON Global Nature Leader",
    priceLabel: "₹1,00,00,000 (1 Crore)",
    minAmount: 10000000,
    subtitle: "Founding global leadership tier driving flagship nature conservation.",
  },
];

export default function MemberDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<MemberPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<MemberTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Membership application state
  const [tier, setTier] = useState<MemberPlanTier>("NATUREPRENEUR");
  const [planAmountInr, setPlanAmountInr] = useState<number>(1000);
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "CASH">("RAZORPAY");
  const [payingPlan, setPayingPlan] = useState(false);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [pincode, setPincode] = useState("");
  const [occupation, setOccupation] = useState("");

  // Settings state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setStatusMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload/profile-photo", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok) {
        setStatusMsg("Profile photo uploaded & saved!");
        await loadPortal();
      } else {
        setStatusMsg(json.error || "Failed to upload photo");
      }
    } catch {
      setStatusMsg("Network error while uploading photo");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function loadPortal() {
    setLoading(true);
    const res = await fetch("/api/member");
    if (res.status === 401) {
      router.push("/auth/member/login");
      return;
    }
    if (res.status === 403) {
      router.push("/unauthorized");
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

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await loadPortal();
      setStatusMsg("Dashboard refreshed.");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadPortal();
  }, []);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setStatusMsg(null);
    setPayingPlan(true);

    try {
      const res = await fetch("/api/member/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          amountInr: planAmountInr,
          address,
          city,
          state: stateVal,
          pincode,
          occupation,
          paymentMethod,
        }),
      });
      const orderData = await res.json();
      if (!res.ok) {
        setStatusMsg(orderData.error || "Unable to initiate membership payment");
        setPayingPlan(false);
        return;
      }

      if (paymentMethod === "CASH") {
        setStatusMsg(
          `Membership submitted with Pay Later (Cash)! Payment pending admin collection & approval (Ref: ${orderData.referenceCode}).`
        );
        await loadPortal();
        setTab("overview");
        setPayingPlan(false);
        return;
      }

      if (!window.Razorpay) {
        setStatusMsg("Payment checkout failed to load. Refresh and try again.");
        setPayingPlan(false);
        return;
      }

      let paymentSettled = false;

      const cancelPendingPlan = async (reason: string) => {
        if (paymentSettled) return;
        paymentSettled = true;
        await fetch("/api/member/cancel-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            donationId: orderData.donationId,
            reason,
          }),
        }).catch(() => {});
        setStatusMsg(`Payment cancelled: ${reason}`);
        await loadPortal();
        setPayingPlan(false);
      };

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: orderData.currency,
        name: "AYKON Foundation Trust (R)",
        description: `Membership Plan (${tier})`,
        order_id: orderData.orderId,
        prefill: {
          name: data.user.fullName,
          email: data.user.email,
          contact: data.user.phone || undefined,
        },
        theme: { color: "#1b4332" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          paymentSettled = true;
          const verifyRes = await fetch("/api/member/verify-plan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              donationId: orderData.donationId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              tier,
              address,
              city,
              state: stateVal,
              pincode,
              occupation,
            }),
          });
          const verifyJson = await verifyRes.json();
          if (verifyRes.ok) {
            setStatusMsg(
              `Membership activated! Card: ${verifyJson.cardNumber} • Receipt: ${verifyJson.receiptNumber}`
            );
            await loadPortal();
            setTab("overview");
          } else {
            setStatusMsg(verifyJson.error || "Membership payment verification failed.");
          }
          setPayingPlan(false);
        },
        modal: {
          ondismiss: () => {
            void cancelPendingPlan("Cancelled by user at Razorpay checkout");
          },
        },
      });
      rzp.on("payment.failed", (resp: { error?: { description?: string } }) => {
        void cancelPendingPlan(resp?.error?.description || "Payment failed at Razorpay");
      });
      rzp.open();
    } catch {
      setStatusMsg("Unexpected error during membership payment.");
      setPayingPlan(false);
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
    router.push("/auth/member/login");
  }

  const latestMembership = data?.member?.memberships?.[0];

  const navItems: Array<{
    id: MemberTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", label: "Overview & Card", icon: CreditCard },
    { id: "apply", label: "Membership Plans", icon: UserCheck },
    { id: "donations", label: "Donations & Plants", icon: HeartHandshake },
    { id: "events", label: "My Events", icon: CalendarDays },
    { id: "settings", label: "Account Settings", icon: Settings },
  ];

  const activeLabel = navItems.find((n) => n.id === tab)?.label || "Member Dashboard";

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
                  setStatusMsg(null);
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
            Member Account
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
          <span className="text-[#1b4332]">Member Code</span>
          <span className="font-mono font-bold text-[#133124]">
            {data?.member?.memberCode || "—"}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Status</span>
          <span className="font-bold text-[#133124]">{data?.member?.status || "PENDING"}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7fcf8] text-[#133124]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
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
          <p className="text-sm font-extrabold text-[#133124]">AYKON Member Portal</p>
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
                AYKON FOUNDATION TRUST (R) • MEMBER PORTAL
              </p>
              <h1 className="text-2xl font-extrabold text-[#133124]">{activeLabel}</h1>
            </div>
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

          {statusMsg && (
            <p className="mb-4 rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-bold text-[#1b4332]">
              {statusMsg}
            </p>
          )}

          {loading ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-8 text-sm text-[#1b4332]">
              Loading member dashboard...
            </div>
          ) : !data ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-8 text-sm text-red-600">
              Unable to load member dashboard.
            </div>
          ) : (
            <div>
              {tab === "overview" && (
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Digital Membership Card */}
                  <div className="rounded-3xl bg-[#133124] p-7 text-white shadow-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9fd9b6]">
                          AYKON Foundation Trust (R)
                        </p>
                        <h2 className="mt-1 text-xl font-extrabold">Digital Membership Card</h2>
                      </div>
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                        {latestMembership?.status || data.member?.status || "NOT APPLIED"}
                      </span>
                    </div>

                    <div className="mt-8 space-y-1">
                      <p className="text-lg font-bold">{data.user.fullName}</p>
                      <p className="text-xs text-[#cfe5d7]">{data.user.email}</p>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
                      <div>
                        <p className="text-[#9fd9b6]">Member Code</p>
                        <p className="mt-0.5 font-mono font-bold">
                          {data.member?.memberCode || "Pending"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#9fd9b6]">Card / Tier</p>
                        <p className="mt-0.5 font-mono font-bold">
                          {latestMembership
                            ? `${latestMembership.tier}${
                                latestMembership.cardNumber
                                  ? ` • ${latestMembership.cardNumber}`
                                  : ""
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

                  {/* Membership Plans (Members Only) */}
                  <div className="rounded-3xl border border-[#dcece3] bg-white p-6 lg:col-span-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#133124]">
                        AYKON Membership Plans
                      </h3>
                      <p className="text-xs text-[#2d6a4f]">
                        Select and pay for one of the 4 membership plans below to activate your
                        official AYKON Foundation Trust (R) Membership Card.
                      </p>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {MEMBER_PLANS.map((plan) => (
                        <div
                          key={plan.tier}
                          className="flex flex-col justify-between rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-5"
                        >
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#40916c]">
                              {plan.title}
                            </p>
                            <p className="mt-2 text-2xl font-extrabold text-[#133124]">
                              {plan.priceLabel}
                            </p>
                            <p className="mt-2 text-xs text-[#2d6a4f]">{plan.subtitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setTier(plan.tier);
                              setPlanAmountInr(plan.minAmount);
                              setTab("apply");
                            }}
                            className="mt-4 w-full rounded-full bg-[#1b4332] py-2 text-xs font-bold text-white transition hover:bg-[#133124]"
                          >
                            Select &amp; Pay
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "apply" && (
                <form
                  onSubmit={handleApply}
                  className="max-w-2xl space-y-4 rounded-3xl border border-[#dcece3] bg-white p-6"
                >
                  <h2 className="text-xl font-bold text-[#133124]">Membership Application</h2>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Select Membership Plan</label>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      {MEMBER_PLANS.map((plan) => (
                        <button
                          key={plan.tier}
                          type="button"
                          onClick={() => {
                            setTier(plan.tier);
                            setPlanAmountInr(plan.minAmount);
                          }}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            tier === plan.tier
                              ? "border-[#1b4332] bg-[#e9f5ec]"
                              : "border-[#dcece3] bg-[#f7fcf8] hover:border-[#40916c]"
                          }`}
                        >
                          <p className="text-xs font-bold text-[#1b4332]">{plan.title}</p>
                          <p className="mt-0.5 text-lg font-extrabold text-[#133124]">
                            {plan.priceLabel}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">
                      Membership Contribution Amount (INR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={MEMBER_PLANS.find((p) => p.tier === tier)?.minAmount ?? 1000}
                      value={planAmountInr}
                      onChange={(e) => setPlanAmountInr(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm font-bold"
                    />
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
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Occupation</label>
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Payment Option *</label>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("RAZORPAY")}
                        className={`rounded-2xl border p-3.5 text-left transition ${
                          paymentMethod === "RAZORPAY"
                            ? "border-[#1b4332] bg-[#e9f5ec]"
                            : "border-[#dcece3] bg-[#f7fcf8] hover:border-[#40916c]"
                        }`}
                      >
                        <p className="text-xs font-bold text-[#1b4332]">Pay Online (Razorpay)</p>
                        <p className="mt-0.5 text-[11px] text-[#2d6a4f]">
                          Instant activation via UPI, Card, or NetBanking.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("CASH")}
                        className={`rounded-2xl border p-3.5 text-left transition ${
                          paymentMethod === "CASH"
                            ? "border-amber-600 bg-amber-50"
                            : "border-[#dcece3] bg-[#f7fcf8] hover:border-[#40916c]"
                        }`}
                      >
                        <p className="text-xs font-bold text-[#133124]">Pay Later (Cash)</p>
                        <p className="mt-0.5 text-[11px] text-amber-800">
                          Submit now &amp; pay cash later. Admin activates after collection.
                        </p>
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={payingPlan}
                    className="rounded-full bg-[#1b4332] px-6 py-3 text-xs font-bold text-white disabled:opacity-60"
                  >
                    {payingPlan
                      ? "Processing..."
                      : paymentMethod === "CASH"
                      ? `Submit Membership (Pay ₹${planAmountInr.toLocaleString("en-IN")} Cash Later)`
                      : `Pay ₹${planAmountInr.toLocaleString("en-IN")} & Activate Membership`}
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
                    <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#133124]">
                      No donations recorded under your account yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {data.donations.map((d) => {
                        const isCancelled = d.status === "FAILED";
                        const isCashPending =
                          d.status === "PENDING" &&
                          d.paymentType?.toLowerCase().includes("cash");
                        return (
                          <div
                            key={d.id}
                            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
                              isCancelled
                                ? "border-red-200 bg-red-50/40"
                                : "border-[#dcece3] bg-white"
                            }`}
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-bold text-[#133124]">
                                  ₹{(d.amountInPaise / 100).toLocaleString("en-IN")} — {d.purpose}
                                </p>
                                {isCancelled && (
                                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                                    Payment Cancelled
                                  </span>
                                )}
                                {isCashPending && (
                                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                    Cash Payment Pending
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-[#1b4332]">
                                Ref: {d.referenceCode} • Status:{" "}
                                <strong className={isCancelled ? "text-red-700" : undefined}>
                                  {isCancelled ? "CANCELLED / FAILED" : d.status}
                                </strong>{" "}
                                • {new Date(d.createdAt).toLocaleDateString("en-IN")}
                              </p>
                              {isCancelled && (
                                <p className="mt-1.5 rounded-lg bg-red-100/70 px-2.5 py-1 text-xs font-medium text-red-800">
                                  Reason: {d.transactionId || "Payment was cancelled before completion."}
                                </p>
                              )}
                              {d.project && (
                                <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-[#f7fcf8] px-2.5 py-1 text-xs font-semibold text-[#1b4332]">
                                  <TreePine className="h-3.5 w-3.5" />
                                  <span>
                                    Plant/Project: {d.project.title} ({d.project.location} •{" "}
                                    {d.project.treesPlanted} trees planted)
                                  </span>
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
                        );
                      })}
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
                    <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#133124]">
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
                  <h2 className="text-xl font-bold text-[#133124]">Member Profile &amp; Settings</h2>
                  <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#e5f0e8] bg-[#f7fcf8] p-4">
                    {data.user.avatarUrl ? (
                      <img
                        src={data.user.avatarUrl}
                        alt={data.user.fullName}
                        className="h-16 w-16 rounded-full border-2 border-[#1b4332] object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1b4332] text-lg font-extrabold text-white">
                        {data.user.fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#133124]">Profile Photo</p>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1b4332] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#133124]">
                        {uploadingPhoto ? "Uploading..." : "Upload Photo"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingPhoto}
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[11px] text-[#2d6a4f]">
                        JPG, PNG, or WebP (max 5 MB).
                      </p>
                    </div>
                  </div>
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
        </main>
      </div>
    </div>
  );
}
