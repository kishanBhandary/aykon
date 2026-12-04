import { PageShell } from "@/components/PageShell";

export default function PrivacyPolicyPage() {
  return (
    <PageShell
      badge="Legal"
      title="Privacy Policy"
      subtitle="How AYKON Foundation Trust (R) collects, protects, and uses personal information."
    >
      <div className="prose max-w-3xl space-y-5 text-sm leading-relaxed text-[#133124]">
        <p>
          AYKON Foundation Trust (R) respects your privacy and is committed to protecting personal
          data shared by donors, members, volunteers, and learners.
        </p>
        <h2 className="text-xl font-bold text-[#133124]">1. Information We Collect</h2>
        <p>
          We collect contact details (name, email, phone), membership/volunteer application details,
          and donation transaction references required to issue official receipts and manage
          participation. Payment card and UPI credentials are processed directly by our authorized
          payment gateway partner and are not stored on our servers.
        </p>
        <h2 className="text-xl font-bold text-[#133124]">2. Security &amp; Access Control</h2>
        <p>
          Authentication is managed securely via Supabase Auth with role-based access control and
          database Row Level Security. We never sell or rent personal information to third parties.
        </p>
        <h2 className="text-xl font-bold text-[#133124]">3. Contact</h2>
        <p>
          For data access or deletion requests, contact{" "}
          <span className="font-semibold text-[#133124]">info@aykonfoundation.org</span>.
        </p>
      </div>
    </PageShell>
  );
}
