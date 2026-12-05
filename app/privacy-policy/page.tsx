import { PageShell } from "@/components/PageShell";

export default function PrivacyPolicyPage() {
  return (
    <PageShell
      badge="Legal & Privacy"
      title="Privacy Policy"
      subtitle="How AYKON Foundation Trust (R) collects, protects, uses, and safeguards your personal information."
    >
      <div className="mx-auto max-w-4xl space-y-6 text-sm leading-relaxed text-[#133124]">
        <div className="rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-5 text-xs text-[#1b4332]">
          <p className="font-bold text-[#133124]">
            AYKON Foundation Trust (R) • Reg. No: MGT-4-00268-2026-27
          </p>
          <p className="mt-1">
            Registered at Sub-Registrar Office, Mangalore, Dakshina Kannada, Karnataka, India.
            We are committed to protecting the privacy, dignity, and personal data of our donors,
            members, volunteers, learners, and community members.
          </p>
        </div>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">1. Information We Collect</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[#1b4332]">
            <li>
              <strong>Identity &amp; Contact Information:</strong> Full name, email address, phone
              number, city, state, postal address, pincode, and occupation when you register as a
              member, volunteer, donor, or submit a contact inquiry.
            </li>
            <li>
              <strong>Donation &amp; Receipt Records:</strong> Contribution amounts, purpose,
              optional PAN details (if provided for tax documentation), payment mode, and
              server-verified transaction/receipt reference numbers.
            </li>
            <li>
              <strong>Membership, Volunteer &amp; Academy Data:</strong> Membership tier, event
              registrations, attendance records, volunteering hours, and AYKON Academy course
              progress or certificate records.
            </li>
            <li>
              <strong>Women Safety &amp; Support Cases:</strong> Information voluntarily submitted
              through our Women Empowerment / Safety portal, including optional anonymous reports,
              handled with strict confidentiality.
            </li>
            <li>
              <strong>Technical &amp; Cookie Data:</strong> Essential session cookies for
              authentication and security, plus optional preference and analytics cookies if
              accepted by you.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            2. How We Use Your Information
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[#1b4332]">
            <li>To verify donations, issue official digital receipts, and maintain transparent trust accounting.</li>
            <li>To process membership applications, issue membership cards, and coordinate volunteer drives and events.</li>
            <li>To provide access to AYKON Academy learning materials and generate completion certificates.</li>
            <li>To respond to inquiries submitted via the Contact Us page and provide timely support for Women Safety cases.</li>
            <li>To comply with applicable Indian trust, tax, and regulatory obligations.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            3. Payment Security &amp; Data Protection
          </h2>
          <p className="mt-2 text-[#1b4332]">
            All online payments are processed securely through authorized payment gateways (such as
            Razorpay). AYKON Foundation Trust (R) <strong>does not store</strong> your credit/debit
            card numbers, CVV, net-banking passwords, or UPI PINs on our servers.
          </p>
          <p className="mt-2 text-[#1b4332]">
            Platform access is protected using encrypted HTTPS transport, Supabase Auth,
            server-side role-based access control (RBAC), CSRF origin verification, database Row
            Level Security, and timed administrative session cookies. Administrative audit logs are
            automatically purged after 48 hours.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            4. Cookies &amp; Consent Preferences
          </h2>
          <p className="mt-2 text-[#1b4332]">
            We use essential cookies to keep your login session secure and protect forms against
            unauthorized requests. Optional Preference and Analytics cookies are only used if you
            enable them. You can review, accept, reject, or customize your cookie choices at any
            time by clicking <strong>Cookie Settings</strong> in the website footer.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            5. Data Sharing &amp; Third-Party Services
          </h2>
          <p className="mt-2 text-[#1b4332]">
            We <strong>never sell, rent, or trade</strong> your personal information to third
            parties. Data is shared only with essential infrastructure providers (authentication,
            cloud database, media storage, and payment gateway processors) strictly as needed to
            deliver our services, or when required by law.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dcece3] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#133124]">
            6. Your Rights &amp; Data Deletion Requests
          </h2>
          <p className="mt-2 text-[#1b4332]">
            You may request access to, correction of, or deletion of your personal account
            information at any time (subject to statutory financial/donation record-keeping
            requirements). To submit a privacy request, please contact us:
          </p>
          <div className="mt-3 rounded-xl bg-[#f7fcf8] p-4 text-xs text-[#133124]">
            <p>
              <strong>Email:</strong>{" "}
              <a href="mailto:aykonfoundation.in@gmail.com" className="font-bold underline">
                aykonfoundation.in@gmail.com
              </a>
            </p>
            <p className="mt-1">
              <strong>Phone:</strong> +91 76766 95686
            </p>
            <p className="mt-1">
              <strong>Address:</strong> Mangalore, Dakshina Kannada, Karnataka, India
            </p>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
