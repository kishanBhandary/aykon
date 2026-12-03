"use client";

import React, { useState } from "react";
import Script from "next/script";
import { CheckCircle2, Download, HeartHandshake, ShieldCheck } from "lucide-react";

type ProjectOption = {
  id: string;
  title: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

const presetAmounts = [500, 1000, 2500, 5000, 10000];

export function DonateClient({
  projects,
  initialProjectId,
}: {
  projects: ProjectOption[];
  initialProjectId?: string;
}) {
  const [amountInr, setAmountInr] = useState<number>(1000);
  const [projectId, setProjectId] = useState<string>(initialProjectId || "");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorPan, setDonorPan] = useState("");
  const [purpose, setPurpose] = useState("General Fund");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifiedReceipt, setVerifiedReceipt] = useState<{
    receiptId: string | null;
    receiptNumber: string;
    referenceCode: string;
    ticketNumber?: string | null;
  } | null>(null);

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const selectedProject = projects.find((p) => p.id === projectId);
      const res = await fetch("/api/donations/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName,
          donorEmail,
          donorPhone: donorPhone || undefined,
          donorPan: donorPan || undefined,
          amountInr: Number(amountInr),
          projectId: projectId || null,
          purpose: selectedProject ? selectedProject.title : purpose,
          isAnonymous,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate payment");
        setLoading(false);
        return;
      }

      if (!window.Razorpay) {
        setError("Razorpay checkout script failed to load. Please refresh and try again.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountInPaise,
        currency: data.currency,
        name: "AYKON Foundation Trust (R)",
        description: selectedProject ? selectedProject.title : purpose,
        order_id: data.orderId,
        prefill: {
          name: donorName,
          email: donorEmail,
          contact: donorPhone,
        },
        theme: { color: "#1b4332" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/donations/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              donationId: data.donationId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setError(verifyData.error || "Server signature verification failed.");
          } else {
            setVerifiedReceipt({
              receiptId: verifyData.receiptId,
              receiptNumber: verifyData.receiptNumber,
              referenceCode: data.referenceCode,
              ticketNumber: verifyData.ticketNumber ?? null,
            });
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      rzp.on("payment.failed", (failure) => {
        setError(failure?.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });

      rzp.open();
    } catch {
      setError("Network error while creating donation order.");
      setLoading(false);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
          {verifiedReceipt ? (
            <div className="space-y-4 py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#1b4332]" />
              <h2 className="text-2xl font-bold text-[#133124]">
                Donation Verified &amp; Receipt Issued
              </h2>
              <p className="text-sm text-[#133124]">
                Receipt Number:{" "}
                <strong className="text-[#133124]">{verifiedReceipt.receiptNumber}</strong>
                <br />
                Reference: <strong>{verifiedReceipt.referenceCode}</strong>
                {verifiedReceipt.ticketNumber && (
                  <>
                    <br />
                    <span className="mt-2 inline-block rounded-xl bg-[#e9f5ec] px-3 py-1 font-mono text-xs font-extrabold text-[#1b4332]">
                      Lucky Draw Ticket: {verifiedReceipt.ticketNumber}
                    </span>
                  </>
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {verifiedReceipt.receiptId && (
                  <a
                    href={`/api/receipts/${verifiedReceipt.receiptId}/pdf?ref=${encodeURIComponent(
                      verifiedReceipt.referenceCode
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-sm font-bold text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download Official PDF Receipt
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setVerifiedReceipt(null)}
                  className="rounded-full border border-[#dcece3] px-5 py-3 text-sm font-semibold text-[#1b4332]"
                >
                  Make Another Donation
                </button>
              </div>
              <p className="pt-2 text-xs text-[#1b4332]">
                A Member &amp; Donor Portal account has been linked to{" "}
                <strong>{donorEmail}</strong>.{" "}
                <a href="/member" className="font-bold underline">
                  Open Donor Dashboard
                </a>{" "}
                or{" "}
                <a href="/auth/forgot-password" className="font-bold underline">
                  Set Password
                </a>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={handleDonate} className="space-y-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                  Select Amount (INR)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {presetAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmountInr(amt)}
                      className={`rounded-full px-4 py-2 text-sm font-bold transition ${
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
                  placeholder="Custom amount in INR (min 1)"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Project / Fund</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  >
                    <option value="">General Foundation Fund</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                {!projectId && (
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Purpose</label>
                    <select
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    >
                      <option value="General Fund">General Fund</option>
                      <option value="Tree Plantation">Tree Plantation</option>
                      <option value="AYKON Academy">AYKON Academy</option>
                      <option value="Community Welfare">Community Welfare</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Email *</label>
                  <input
                    type="email"
                    required
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Phone</label>
                  <input
                    type="tel"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">PAN (Optional for receipt)</label>
                  <input
                    type="text"
                    value={donorPan}
                    onChange={(e) => setDonorPan(e.target.value.toUpperCase())}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#133124]">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                Keep my name anonymous in public acknowledgements
              </label>

              {error && (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b4332] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
              >
                <HeartHandshake className="h-4 w-4 text-[#9fd9b6]" />
                {loading ? "Processing Securely..." : `Proceed to Donate ₹${amountInr.toLocaleString("en-IN")}`}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
            <ShieldCheck className="h-8 w-8 text-[#1b4332]" />
            <h3 className="mt-3 text-lg font-bold text-[#133124]">
              Server-Verified Razorpay Checkout
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#133124]">
              Every transaction is verified on the server using HMAC-SHA256 payment signatures and
              idempotent webhooks before an official PDF receipt is generated.
            </p>
            <p className="mt-3 border-t border-[#dcece3] pt-3 text-xs text-[#1b4332]">
              <strong>Compliance Note:</strong> Registered Trust (Reg. No: MGT-4-00268-2026-27,
              Mangalore). 12AB/80G status is currently pending; no 80G tax-exemption benefit is
              claimed at this time.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
