import { PageShell } from "@/components/PageShell";

export default function TermsPage() {
  return (
    <PageShell
      badge="Legal"
      title="Terms & Conditions"
      subtitle="Terms governing the use of AYKON Foundation Trust (R) digital services, donations, and portals."
    >
      <div className="prose max-w-3xl space-y-5 text-sm leading-relaxed text-[#133124]">
        <h2 className="text-xl font-bold text-[#133124]">1. Donations &amp; Receipts</h2>
        <p>
          All online contributions are processed through our authorized payment gateway and verified
          server-side before an official receipt is issued. Donations are utilized toward approved
          foundation initiatives and operational trust objectives.
        </p>
        <h2 className="text-xl font-bold text-[#133124]">2. Membership &amp; Volunteering</h2>
        <p>
          Membership and volunteer applications are subject to review and approval by the foundation
          administration. Members and volunteers agree to uphold the values and code of conduct of
          AYKON Foundation Trust (R).
        </p>
        <h2 className="text-xl font-bold text-[#133124]">3. AYKON Academy</h2>
        <p>
          Educational materials and completion certificates provided via AYKON Academy are for
          personal and community learning and remain the intellectual property of AYKON Foundation
          Trust (R).
        </p>
      </div>
    </PageShell>
  );
}
