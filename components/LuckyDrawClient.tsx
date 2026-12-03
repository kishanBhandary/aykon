"use client";

import React, { useState } from "react";
import Script from "next/script";
import { CheckCircle2, Search, Sparkles, Ticket, TreePine } from "lucide-react";

type ActiveDraw = {
  id: string;
  title: string;
  description: string | null;
  ticketPriceInr: number;
  autoIssueOnTreeDonation: boolean;
  drawDate: string | null;
};

type CheckedTicket = {
  ticketNumber: string;
  holderName: string;
  sourceType: string;
  isWinner: boolean;
  issuedAt: string;
  luckyDraw: { title: string; drawDate: string | null };
};

export function LuckyDrawClient({ activeDraw }: { activeDraw: ActiveDraw | null }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issuedTicket, setIssuedTicket] = useState<{
    ticketNumber: string;
    receiptNumber: string;
  } | null>(null);

  const [lookupCode, setLookupCode] = useState("");
  const [lookupResult, setLookupResult] = useState<CheckedTicket | null>(null);
  const [lookupErr, setLookupErr] = useState<string | null>(null);

  async function handleBuyTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!activeDraw) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/donations/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName: name,
          donorEmail: email,
          donorPhone: phone || undefined,
          amountInr: activeDraw.ticketPriceInr,
          purpose: `Lucky Draw Ticket — ${activeDraw.title}`,
          isAnonymous: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create ticket order");
        setLoading(false);
        return;
      }

      if (!window.Razorpay) {
        setError("Razorpay checkout failed to load. Please refresh.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountInPaise,
        currency: data.currency,
        name: "AYKON Foundation Trust (R)",
        description: `Lucky Draw Ticket: ${activeDraw.title}`,
        order_id: data.orderId,
        prefill: { name, email, contact: phone },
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
              donationId: data.donationId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          const vData = await vRes.json();
          if (!vRes.ok) {
            setError(vData.error || "Payment verification failed");
          } else {
            setIssuedTicket({
              ticketNumber: vData.ticketNumber || "Issued",
              receiptNumber: vData.receiptNumber,
            });
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      rzp.on("payment.failed", (f) => {
        setError(f?.error?.description || "Payment failed");
        setLoading(false);
      });

      rzp.open();
    } catch {
      setError("Network error while purchasing ticket.");
      setLoading(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLookupErr(null);
    setLookupResult(null);
    const res = await fetch(
      `/api/lucky-draw?ticketNumber=${encodeURIComponent(lookupCode.trim())}`
    );
    const data = await res.json();
    if (!res.ok) {
      setLookupErr(data.error || "Ticket not found");
    } else {
      setLookupResult(data.ticket);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
          {!activeDraw ? (
            <div className="py-8 text-center">
              <Ticket className="mx-auto h-10 w-10 text-[#1b4332]" />
              <h2 className="mt-3 text-xl font-bold text-[#133124]">
                No Active Lucky Draw Right Now
              </h2>
              <p className="mt-2 text-sm text-[#1b4332]">
                Administrators can enable a legally reviewed Lucky Draw campaign from the Admin
                Dashboard.
              </p>
            </div>
          ) : issuedTicket ? (
            <div className="space-y-4 py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#1b4332]" />
              <h2 className="text-2xl font-bold text-[#133124]">Ticket Issued Successfully</h2>
              <p className="inline-block rounded-2xl bg-[#e9f5ec] px-5 py-3 font-mono text-lg font-extrabold text-[#133124]">
                {issuedTicket.ticketNumber}
              </p>
              <p className="text-xs text-[#1b4332]">
                Receipt Reference: <strong>{issuedTicket.receiptNumber}</strong>
              </p>
              <button
                type="button"
                onClick={() => setIssuedTicket(null)}
                className="rounded-full border border-[#dcece3] px-5 py-2 text-xs font-bold text-[#1b4332]"
              >
                Buy Another Ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleBuyTicket} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {activeDraw.title}
                </span>
                <span className="text-sm font-extrabold text-[#133124]">
                  ₹{activeDraw.ticketPriceInr} / Ticket
                </span>
              </div>
              {activeDraw.description && (
                <p className="text-sm text-[#1b4332]">{activeDraw.description}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] py-3.5 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
              >
                <Ticket className="h-4 w-4" />
                {loading
                  ? "Processing..."
                  : `Buy Ticket Now — ₹${activeDraw.ticketPriceInr}`}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-6">
          {activeDraw?.autoIssueOnTreeDonation && (
            <div className="rounded-3xl bg-[#133124] p-6 text-white">
              <div className="flex items-center gap-2 text-[#9fd9b6]">
                <TreePine className="h-5 w-5" />
                <h3 className="text-base font-bold">Automatic Tree Donation Ticket</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#cfe5d7]">
                When you donate towards any approved Tree Plantation project, a unique Lucky Draw
                ticket number is automatically issued to your name upon server payment verification.
              </p>
            </div>
          )}

          <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#133124]">
              <Search className="h-4 w-4 text-[#1b4332]" />
              Verify Your Ticket
            </h3>
            <form onSubmit={handleLookup} className="mt-3 flex gap-2">
              <input
                type="text"
                required
                placeholder="AYK-LKY-..."
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs outline-none focus:border-[#1b4332]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
              >
                Verify
              </button>
            </form>
            {lookupErr && <p className="mt-2 text-xs font-semibold text-red-600">{lookupErr}</p>}
            {lookupResult && (
              <div className="mt-4 rounded-2xl border border-[#dcece3] bg-white p-4 text-xs">
                <p className="font-mono font-bold text-[#133124]">{lookupResult.ticketNumber}</p>
                <p className="mt-1 text-[#1b4332]">
                  Holder: <strong>{lookupResult.holderName}</strong>
                </p>
                <p className="text-[#1b4332]">
                  Campaign: {lookupResult.luckyDraw.title} •{" "}
                  {lookupResult.isWinner ? "WINNER!" : "Active Entry"}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
