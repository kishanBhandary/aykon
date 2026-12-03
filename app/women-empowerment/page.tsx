"use client";

import React, { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { CheckCircle2, Lock, PhoneCall, Search, ShieldAlert } from "lucide-react";

type TrackedCase = {
  caseCode: string;
  category: string;
  urgency: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
};

export default function WomenEmpowermentPage() {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Public Safety");
  const [urgency, setUrgency] = useState<"NORMAL" | "HIGH" | "EMERGENCY">("NORMAL");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const [trackCode, setTrackCode] = useState("");
  const [tracked, setTracked] = useState<TrackedCase | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/women-safety", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isAnonymous,
          reporterName,
          reporterPhone,
          reporterEmail,
          location,
          category,
          urgency,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit safety case.");
      } else {
        setSubmittedCode(data.caseCode);
        setDescription("");
        setLocation("");
      }
    } catch {
      setError("Network error while submitting case.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setTrackError(null);
    setTracked(null);
    const res = await fetch(`/api/women-safety?caseCode=${encodeURIComponent(trackCode.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      setTrackError(data.error || "Case not found");
    } else {
      setTracked(data.caseRecord);
    }
  }

  return (
    <PageShell
      badge="Women Empowerment & Safety"
      title="Women Safety & Support Desk"
      subtitle="A confidential channel by AYKON FOUNDATION TRUST (R) where women can raise safety complaints, request assistance, and track case progress."
    >
      <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Raise a Case Form */}
        <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2.5 text-[#1b4332]">
            <ShieldAlert className="h-6 w-6" />
            <h2 className="text-xl font-extrabold text-[#133124]">
              Raise a Safety Case / Complaint
            </h2>
          </div>

          {submittedCode ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#1b4332]" />
              <h3 className="mt-3 text-xl font-bold text-[#133124]">Case Submitted Safely</h3>
              <p className="mt-2 text-sm text-[#1b4332]">
                Save your confidential Case Reference Code:
              </p>
              <p className="mt-2 inline-block rounded-xl bg-[#e9f5ec] px-4 py-2 font-mono text-base font-extrabold text-[#133124]">
                {submittedCode}
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setSubmittedCode(null)}
                  className="rounded-full border border-[#dcece3] px-5 py-2 text-xs font-bold text-[#1b4332]"
                >
                  Submit Another Case
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <label className="flex items-center gap-2 rounded-2xl bg-[#f7fcf8] px-4 py-3 text-xs font-bold text-[#1b4332]">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <Lock className="h-3.5 w-3.5" />
                Submit anonymously (do not record my name, phone, or email)
              </label>

              {!isAnonymous && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Your Name</label>
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Phone Number</label>
                    <input
                      type="tel"
                      value={reporterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1b4332]">Email (Optional)</label>
                    <input
                      type="email"
                      value={reporterEmail}
                      onChange={(e) => setReporterEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Location / Area *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mangalore"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  >
                    <option value="Public Safety">Public Safety</option>
                    <option value="Workplace Safety">Workplace Safety</option>
                    <option value="Domestic Support">Domestic Support</option>
                    <option value="Harassment">Harassment</option>
                    <option value="Legal Aid & Counseling">Legal Aid &amp; Counseling</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1b4332]">Urgency *</label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as "NORMAL" | "HIGH" | "EMERGENCY")}
                    className="mt-1 w-full rounded-xl border border-[#dcece3] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High Priority</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1b4332]">
                  Describe the Incident or Support Needed *
                </label>
                <textarea
                  rows={5}
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#245940] disabled:opacity-60"
              >
                <ShieldAlert className="h-4 w-4" />
                {loading ? "Submitting..." : "Submit Confidential Case"}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Emergency Helplines + Case Tracker */}
        <aside className="space-y-6">
          <div className="rounded-3xl bg-[#133124] p-6 text-white">
            <div className="flex items-center gap-2 text-[#9fd9b6]">
              <PhoneCall className="h-5 w-5" />
              <h3 className="text-base font-bold">Immediate Emergency Helplines</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#cfe5d7]">
              If you are in immediate physical danger, please call emergency services right away:
            </p>
            <ul className="mt-3 space-y-1.5 text-sm font-bold">
              <li>• Emergency Police: 112</li>
              <li>• Women Helpline (India): 181 / 1091</li>
              <li>• AYKON Trust Desk: +91 76766 95686</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#133124]">
              <Search className="h-4 w-4 text-[#1b4332]" />
              Track Case Status
            </h3>
            <form onSubmit={handleTrack} className="mt-3 flex gap-2">
              <input
                type="text"
                required
                placeholder="Enter AYK-WSC-..."
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                className="w-full rounded-xl border border-[#dcece3] bg-white px-3 py-2 text-xs outline-none focus:border-[#1b4332]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
              >
                Check
              </button>
            </form>
            {trackError && <p className="mt-2 text-xs font-semibold text-red-600">{trackError}</p>}
            {tracked && (
              <div className="mt-4 rounded-2xl border border-[#dcece3] bg-white p-4 text-xs">
                <p className="font-bold text-[#133124]">
                  {tracked.caseCode} — {tracked.status}
                </p>
                <p className="mt-1 text-[#1b4332]">
                  {tracked.category} • Urgency: {tracked.urgency}
                </p>
                {tracked.adminNotes && (
                  <p className="mt-2 rounded-lg bg-[#f7fcf8] p-2 text-[#133124]">
                    <strong>Response:</strong> {tracked.adminNotes}
                  </p>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
