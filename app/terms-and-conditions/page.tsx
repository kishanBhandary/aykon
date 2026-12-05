import { PageShell } from "@/components/PageShell";

export default function TermsPage() {
  return (
    <PageShell
      badge="Legal & Compliance"
      title="Terms & Conditions"
      subtitle="Terms governing the use of AYKON Foundation Trust (R) digital services, donations, memberships, and community portals."
    >
      <div className="mx-auto max-w-4xl space-y-6 text-sm leading-relaxed text-[#133124]">
        <div className="rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-5 text-xs text-[#1b4332]">
          <p className="font-bold text-[#133124]">
            AYKON Foundation Trust (R) • Reg. No: MGT-4-00268-2026-27
          </p>
          <p className="mt-1">
            Registered at Sub-Registrar Office, Mangalore, Dakshina Kannada, Karnataka, India.
            By accessing this website, making a contribution, or registering on any portal, you
            agree to be bound by these Terms &amp; Conditions.
          </p>
        </div>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            1. Donations, Contributions &amp; Official Receipts
          </h2>
          <p className="mt-2 text-[#1b4332]">
            All online contributions are processed through authorized payment gateways (including
            Razorpay) and verified server-side before an official digital receipt is issued. Cash
            or offline contributions are recorded and verified by authorized trust administrators.
            All funds are utilized solely toward approved environmental, educational, women
            safety, and social welfare initiatives of AYKON Foundation Trust (R).
          </p>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            2. Strict No-Refund &amp; Cancellation Policy
          </h2>
          <p className="mt-2 font-semibold text-[#133124]">
            All donations, membership plan payments, campaign contributions, and event-related
            payments made to AYKON Foundation Trust (R) are final and strictly non-refundable.
            Once a payment is completed and processed, money will not be refunded under any
            circumstances.
          </p>
          <p className="mt-2 text-[#1b4332]">
            Contributors are requested to review their selected amount, purpose, and personal
            details carefully before completing any transaction. In the rare case of a proven
            technical duplicate debit caused by a payment gateway error, please contact our
            support team at{" "}
            <a href="mailto:aykonfoundation.in@gmail.com" className="font-bold underline">
              aykonfoundation.in@gmail.com
            </a>{" "}
            with your transaction reference within 48 hours for gateway reconciliation.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            3. Membership, Volunteering &amp; Code of Conduct
          </h2>
          <p className="mt-2 text-[#1b4332]">
            Membership tiers and volunteer applications are subject to review and approval by the
            foundation administration. Members and volunteers agree to uphold the ethical
            standards, transparency, and community-respect values of AYKON Foundation Trust (R).
            The trust reserves the right to suspend or revoke membership or volunteer access in
            cases of misconduct, misrepresentation, or violation of trust guidelines.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            4. Events, Campaigns &amp; Lucky Draw Initiatives
          </h2>
          <p className="mt-2 text-[#1b4332]">
            Event schedules, plantation drive locations, and campaign timelines may be updated due
            to weather, local permissions, or operational requirements. Any community appreciation
            or lucky draw initiatives are conducted transparently under trust governance rules.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            5. AYKON Academy &amp; Intellectual Property
          </h2>
          <p className="mt-2 text-[#1b4332]">
            All educational materials, videos, guides, branding, logos, and completion
            certificates provided via AYKON Academy and this platform are for personal and
            community learning only and remain the exclusive intellectual property of AYKON
            Foundation Trust (R).
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            6. Limitation of Liability &amp; Governing Law
          </h2>
          <p className="mt-2 text-[#1b4332]">
            AYKON Foundation Trust (R) strives to keep all platform services accurate and
            available, but is not liable for indirect or consequential damages arising from
            temporary downtime or third-party service interruptions. These Terms &amp; Conditions
            are governed by the laws of India, with exclusive jurisdiction in the courts of
            Mangalore, Dakshina Kannada, Karnataka.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
