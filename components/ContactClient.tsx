"use client";

import React, { useState } from "react";
import { CheckCircle2, Instagram, Mail, MessageCircle, Phone, Send } from "lucide-react";

export function ContactClient({ defaultTopic }: { defaultTopic?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState(
    defaultTopic === "partner" ? "Partnership Inquiry" : ""
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917676695686";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending message");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm sm:p-8">
        {sent ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#1b4332]" />
            <h2 className="mt-3 text-2xl font-bold text-[#133124]">Message Received</h2>
            <p className="mt-2 text-sm text-[#133124]">
              Thank you for reaching out to AYKON Foundation Trust (R). Our team will respond soon.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-5 rounded-full border border-[#dcece3] px-5 py-2 text-xs font-bold text-[#1b4332]"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Your Name *</label>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#1b4332]">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dcece3] px-3.5 py-2.5 text-sm outline-none focus:border-[#1b4332]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-[#1b4332]">Message *</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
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
              <Send className="h-4 w-4" />
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>

      <aside className="space-y-5">
        <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-6">
          <h3 className="text-lg font-bold text-[#133124]">Direct Channels</h3>
          <div className="mt-4 space-y-3 text-sm text-[#133124]">
            <a href="tel:+917676695686" className="flex items-center gap-2.5 hover:text-[#1b4332]">
              <Phone className="h-4 w-4 shrink-0 text-[#1b4332]" />
              +91 76766 95686
            </a>
            <a
              href="mailto:aykonfoundation.in@gmail.com"
              className="flex items-center gap-2.5 hover:text-[#1b4332]"
            >
              <Mail className="h-4 w-4 shrink-0 text-[#1b4332]" />
              aykonfoundation.in@gmail.com
            </a>
            <p className="pt-2 text-xs leading-relaxed text-[#1b4332]">
              <strong>Reg. No:</strong> MGT-4-00268-2026-27
              <br />
              Sub-Registrar Office, Mangalore, Dakshina Kannada, Karnataka
              <br />
              <strong>Founder &amp; CEO:</strong> Ajay Kumar
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                "Hello AYKON Foundation Trust (R), I would like to connect."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#133124]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
            <a
              href="https://www.instagram.com/aykonfoundation/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#1b4332] bg-white px-5 py-2.5 text-xs font-bold text-[#1b4332] transition hover:bg-[#e9f5ec]"
            >
              <Instagram className="h-4 w-4" />
              Instagram
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
