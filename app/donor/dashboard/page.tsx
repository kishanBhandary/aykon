"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  CheckCircle2,
  Download,
  HeartHandshake,
  History,
  LogOut,
  Menu,
  Printer,
  RefreshCw,
  Sparkles,
  Ticket,
  UserCheck,
  X,
} from "lucide-react";

type DonorDashboardData = {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    avatarUrl?: string | null;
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
  } | null;
  projects: Array<{ id: string; title: string }>;
  donations: Array<{
    id: string;
    amountInPaise: number;
    purpose: string;
    paymentType: string;
    transactionId: string | null;
    status: string;
    referenceCode: string;
    createdAt: string;
    receipt: { id: string; receiptNumber: string } | null;
    luckyDrawTicket: {
      id: string;
      ticketNumber: string;
      status: string;
      isWinner: boolean;
      luckyDraw: { title: string; drawDate: string | null };
    } | null;
    project: { id: string; title: string; location: string } | null;
  }>;
  luckyDrawTickets: Array<{
    id: string;
    ticketNumber: string;
    status: string;
    isWinner: boolean;
    issuedAt: string;
    amountInPaise: number;
    luckyDraw: { title: string; drawDate: string | null };
    donation: {
      id: string;
      amountInPaise: number;
      purpose: string;
      paymentType: string;
      referenceCode: string;
      receipt: { id: string; receiptNumber: string } | null;
    } | null;
  }>;
};

type DonorTab = "donate" | "tickets" | "history" | "profile";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

const presets = [1000, 2500, 5000, 10000, 100000];

export default function DonorDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DonorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<DonorTab>("donate");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [amountInr, setAmountInr] = useState<number>(1000);
  const [cause, setCause] = useState("Tree Plantation");
  const [projectId, setProjectId] = useState("");
  const [paymentType, setPaymentType] = useState<"Online" | "UPI">("Online");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [profName, setProfName] = useState("");
  const [profPhone, setProfPhone] = useState("");
  const [profAddress, setProfAddress] = useState("");
  const [profCity, setProfCity] = useState("");
  const [profState, setProfState] = useState("");
  const [profPincode, setProfPincode] = useState("");
  const [profOccupation, setProfOccupation] = useState("");
  const [profMsg, setProfMsg] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setProfMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload/profile-photo", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok) {
        setProfMsg("Profile photo uploaded & saved!");
        await loadDashboard();
      } else {
        setProfMsg(json.error || "Failed to upload photo");
      }
    } catch {
      setProfMsg("Network error while uploading photo");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  const [latestReward, setLatestReward] = useState<{
    receiptId: string | null;
    receiptNumber: string;
    referenceCode: string;
    ticketNumber: string | null;
  } | null>(null);

  async function loadDashboard() {
    setLoading(true);
    const res = await fetch("/api/donor/dashboard");
    if (res.status === 401 || res.status === 403) {
      router.push("/donate");
      return;
    }
    if (res.ok) {
      const json: DonorDashboardData = await res.json();
      setData(json);
      setProfName(json.user.fullName);
      setProfPhone(json.user.phone || "");
      setProfAddress(json.member?.address || "");
      setProfCity(json.member?.city || "");
      setProfState(json.member?.state || "");
      setProfPincode(json.member?.pincode || "");
      setProfOccupation(json.member?.occupation || "");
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
    setProfMsg(null);
    const res = await fetch("/api/donor/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: profName,
        phone: profPhone,
        address: profAddress,
        city: profCity,
        state: profState,
        pincode: profPincode,
        occupation: profOccupation,
      }),
    });
    if (res.ok) {
      setProfMsg("Donor profile details saved.");
      await loadDashboard();
    } else {
      setProfMsg("Failed to update donor profile.");
    }
  }

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setError(null);
    setBusy(true);

    try {
      const selectedProj = data.projects.find((p) => p.id === projectId);
      const res = await fetch("/api/donations/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName: data.user.fullName,
          donorEmail: data.user.email,
          donorPhone: data.user.phone || undefined,
          amountInr: Number(amountInr),
          projectId: projectId || null,
          purpose: selectedProj ? selectedProj.title : cause,
          paymentType,
          isAnonymous: false,
        }),
      });
      const orderData = await res.json();
      if (!res.ok) {
        setError(orderData.error || "Unable to initiate payment order");
        setBusy(false);
        return;
      }

      if (!window.Razorpay) {
        setError("Payment checkout failed to load. Refresh and try again.");
        setBusy(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: orderData.currency,
        name: "AYKON Foundation Trust (R)",
        description: selectedProj ? selectedProj.title : cause,
        order_id: orderData.orderId,
        prefill: {
          name: data.user.fullName,
          email: data.user.email,
          contact: data.user.phone || "",
        },
        theme: { color: "#1b4332" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const vRes = await fetch("/api/donations/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              donationId: orderData.donationId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          const vData = await vRes.json();
          if (!vRes.ok) {
            setError(vData.error || "Signature verification failed.");
          } else {
            setLatestReward({
              receiptId: vData.receiptId,
              receiptNumber: vData.receiptNumber,
              referenceCode: orderData.referenceCode,
              ticketNumber: vData.ticketNumber ?? null,
            });
            await loadDashboard();
          }
          setBusy(false);
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      });

      rzp.on("payment.failed", (f) => {
        setError(f?.error?.description || "Payment failed.");
        setBusy(false);
      });

      rzp.open();
    } catch {
      setError("Network error during payment.");
      setBusy(false);
    }
  }

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/donate");
  }

  const totalVerifiedInr = (data?.donations ?? [])
    .filter((d) => d.status === "VERIFIED")
    .reduce((sum, d) => sum + Math.round(d.amountInPaise / 100), 0);

  const navItems: Array<{
    id: DonorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "donate", label: "Make a Donation", icon: HeartHandshake },
    { id: "history", label: "Donation History", icon: History },
    { id: "profile", label: "Donor Profile", icon: UserCheck },
  ];

  const activeLabel = navItems.find((n) => n.id === tab)?.label || "Donor Dashboard";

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
            Donor Account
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
          <span className="text-[#1b4332]">Donations</span>
          <span className="font-bold text-[#133124]">{data?.donations.length ?? 0}</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#e5f0e8] py-1">
          <span className="text-[#1b4332]">Total Contributed</span>
          <span className="font-bold text-[#133124]">
            ₹{totalVerifiedInr.toLocaleString("en-IN")}
          </span>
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
          <div
            className="fixed inset-0 bg-[#133124]/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-dvh w-64 border-r border-[#dcece3] bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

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
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dcece3] bg-[#f7fcf8] px-3 py-1.5 text-xs font-bold text-[#1b4332]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#40916c]">
                AYKON FOUNDATION TRUST (R) • DONOR PORTAL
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

          {loading || !data ? (
            <div className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-base font-bold text-[#133124]">Loading donor dashboard...</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2 border-b border-[#f0f7f2] pb-4">
                    <div className="h-3 w-24 animate-pulse rounded bg-[#e9f5ec]" />
                    <div className="h-4 w-44 animate-pulse rounded bg-[#f0f7f2]" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              {tab === "donate" && (
                <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                  <div className="rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#133124]">
                      <HeartHandshake className="h-5 w-5 text-[#1b4332]" />
                      Make a Contribution
                    </h2>

                    {latestReward && (
                      <div className="mt-5 rounded-2xl border border-[#c6e5d3] bg-[#f7fcf8] p-5">
                        <div className="flex items-center gap-2 text-[#1b4332]">
                          <CheckCircle2 className="h-5 w-5" />
                          <span className="text-sm font-bold">
                            Donation Verified • Official Receipt Issued
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[#133124]">
                          Receipt: <strong>{latestReward.receiptNumber}</strong>
                        </p>
                        {latestReward.receiptId && (
                          <a
                            href={`/api/receipts/${latestReward.receiptId}/pdf`}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download Receipt PDF
                          </a>
                        )}
                      </div>
                    )}

                    <form onSubmit={handleDonate} className="mt-5 space-y-4">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                          Select Amount (INR)
                        </label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {presets.map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setAmountInr(amt)}
                              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                                amountInr === amt
                                  ? "bg-[#1b4332] text-white"
                                  : "border border-[#dcece3] bg-[#f7fcf8] text-[#1b4332]"
                              }`}
                            >
                              ₹{amt.toLocaleString("en-IN")}
                            </button>
                          ))}
                        </div>
                        <input
                          type="number"
                          min={1}
                          required
                          value={amountInr}
                          onChange={(e) => setAmountInr(Number(e.target.value))}
                          className="mt-3 w-full rounded-xl border border-[#dcece3] px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#1b4332]"
                          placeholder="Custom amount in INR"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-bold text-[#1b4332]">Cause / Project</label>
                          <select
                            value={projectId || cause}
                            onChange={(e) => {
                              const val = e.target.value;
                              const isProj = data.projects.some((p) => p.id === val);
                              if (isProj) {
                                setProjectId(val);
                              } else {
                                setProjectId("");
                                setCause(val);
                              }
                            }}
                            className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm"
                          >
                            <option value="Tree Plantation">Tree Plantation</option>
                            <option value="Education">Education (AYKON Academy)</option>
                            <option value="General Welfare">General Welfare</option>
                            {data.projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                Project: {p.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-bold text-[#1b4332]">Payment Type</label>
                          <select
                            value={paymentType}
                            onChange={(e) => setPaymentType(e.target.value as "Online" | "UPI")}
                            className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm"
                          >
                            <option value="Online">Online (Card / NetBanking)</option>
                            <option value="UPI">UPI</option>
                          </select>
                        </div>
                      </div>

                      {error && (
                        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] py-3.5 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
                      >
                        <Sparkles className="h-4 w-4" />
                        {busy
                          ? "Processing..."
                          : `Contribute ₹${amountInr.toLocaleString("en-IN")}`}
                      </button>
                    </form>
                  </div>

                  <div className="rounded-2xl bg-[#133124] p-7 text-white shadow-sm">
                    <HeartHandshake className="h-8 w-8 text-[#9fd9b6]" />
                    <h3 className="mt-4 text-xl font-bold">Verified Trust Receipts</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#cfe5d7]">
                      Every verified contribution generates an official{" "}
                      <strong>AYKON Foundation Trust (R)</strong> PDF receipt in your donor account
                      for transparent record-keeping.
                    </p>
                    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
                      <div>
                        <p className="text-[#9fd9b6]">Total Donations</p>
                        <p className="mt-1 text-2xl font-extrabold">{data.donations.length}</p>
                      </div>
                      <div>
                        <p className="text-[#9fd9b6]">Verified Total</p>
                        <p className="mt-1 text-2xl font-extrabold">
                          ₹{totalVerifiedInr.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === "tickets" && (
                <div>
                  {data.luckyDrawTickets.length === 0 ? (
                    <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#1b4332]">
                      Complete a donation to earn your first Lucky Draw ticket.
                    </p>
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                      {data.luckyDrawTickets.map((tk) => (
                        <div
                          key={tk.id}
                          className="rounded-2xl border-2 border-[#52b788] bg-[#133124] p-6 text-white shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9fd9b6]">
                                AYKON FOUNDATION TRUST (R)
                              </p>
                              <p className="mt-1 text-sm font-bold text-white">
                                {tk.luckyDraw.title}
                              </p>
                            </div>
                            <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#9fd9b6]">
                              1 Ticket Issued • {tk.isWinner ? "Winner" : tk.status}
                            </span>
                          </div>

                          <p className="mt-5 font-mono text-2xl font-extrabold tracking-wider text-white">
                            {tk.ticketNumber}
                          </p>

                          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 text-xs">
                            <div>
                              <p className="text-[#9fd9b6]">Donor</p>
                              <p className="font-bold">{data.user.fullName}</p>
                            </div>
                            <div>
                              <p className="text-[#9fd9b6]">Amount</p>
                              <p className="font-bold">
                                ₹{Math.round(tk.amountInPaise / 100).toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#9fd9b6]">Receipt No.</p>
                              <p className="font-mono font-bold">
                                {tk.donation?.receipt?.receiptNumber ||
                                  tk.donation?.referenceCode ||
                                  "—"}
                              </p>
                            </div>
                            <div>
                              <p className="text-[#9fd9b6]">Issued Date</p>
                              <p className="font-bold">
                                {new Date(tk.issuedAt).toLocaleDateString("en-IN")}
                              </p>
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#133124]"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              Print Ticket
                            </button>
                            {tk.donation?.receipt && (
                              <a
                                href={`/api/receipts/${tk.donation.receipt.id}/pdf`}
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-bold text-white"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Download Receipt
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "history" && (
                <div>
                  {data.donations.length === 0 ? (
                    <p className="rounded-2xl border border-[#dcece3] bg-white p-6 text-sm text-[#1b4332]">
                      No donations recorded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-[#dcece3] bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#dcece3] bg-[#f7fcf8] font-bold text-[#1b4332]">
                          <tr>
                            <th className="p-3.5">Date</th>
                            <th className="p-3.5">Receipt No.</th>
                            <th className="p-3.5">Amount</th>
                            <th className="p-3.5">Payment Type</th>
                            <th className="p-3.5">Cause</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.donations.map((d) => (
                            <tr key={d.id} className="border-b border-[#f0f7f2]">
                              <td className="p-3.5">
                                {new Date(d.createdAt).toLocaleDateString("en-IN")}
                              </td>
                              <td className="p-3.5 font-mono font-bold">
                                {d.receipt?.receiptNumber || d.referenceCode}
                              </td>
                              <td className="p-3.5 font-bold">
                                ₹{Math.round(d.amountInPaise / 100).toLocaleString("en-IN")}
                              </td>
                              <td className="p-3.5">
                                <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 font-bold text-[#1b4332]">
                                  {d.paymentType}
                                </span>
                              </td>
                              <td className="p-3.5">{d.project?.title || d.purpose}</td>
                              <td className="p-3.5 font-bold">{d.status}</td>
                              <td className="p-3.5">
                                <div className="flex flex-wrap gap-2">
                                  {d.receipt && d.status === "VERIFIED" ? (
                                    <a
                                      href={`/api/receipts/${d.receipt.id}/pdf`}
                                      className="font-bold text-[#1b4332] underline"
                                    >
                                      Receipt PDF
                                    </a>
                                  ) : (
                                    "—"
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {tab === "profile" && (
                <form
                  onSubmit={saveProfile}
                  className="max-w-2xl space-y-4 rounded-2xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-[#133124]">
                      Donor Profile &amp; Contact Details
                    </h2>
                    {data.member?.memberCode && (
                      <span className="rounded-full bg-[#e9f5ec] px-3 py-1 font-mono text-xs font-bold text-[#1b4332]">
                        ID: {data.member.memberCode}
                      </span>
                    )}
                  </div>

                  {profMsg && (
                    <p className="rounded-xl bg-[#e9f5ec] px-4 py-2 text-xs font-bold text-[#1b4332]">
                      {profMsg}
                    </p>
                  )}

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
                        JPG, PNG, or WebP (max 5 MB). Displayed on our Supporters Wall.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Email</label>
                      <input
                        type="email"
                        disabled
                        value={data.user.email}
                        className="mt-1 w-full rounded-xl border border-[#e5f0e8] bg-[#f7fcf8] px-3.5 py-2.5 text-sm text-[#1b4332]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Phone</label>
                      <input
                        type="tel"
                        value={profPhone}
                        onChange={(e) => setProfPhone(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Occupation</label>
                      <input
                        type="text"
                        value={profOccupation}
                        onChange={(e) => setProfOccupation(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Address</label>
                    <input
                      type="text"
                      value={profAddress}
                      onChange={(e) => setProfAddress(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">City</label>
                      <input
                        type="text"
                        value={profCity}
                        onChange={(e) => setProfCity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">State</label>
                      <input
                        type="text"
                        value={profState}
                        onChange={(e) => setProfState(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1b4332]">Pincode</label>
                      <input
                        type="text"
                        value={profPincode}
                        onChange={(e) => setProfPincode(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="rounded-full bg-[#1b4332] px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Save Donor Details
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
