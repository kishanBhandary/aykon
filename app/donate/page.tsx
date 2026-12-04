import { PageShell } from "@/components/PageShell";
import { DonateAuthGate } from "@/components/DonateAuthGate";

export default function DonatePage() {
  return (
    <PageShell
      badge="Contribute • Donor Portal"
      title="Support AYKON Foundation Trust (R)"
      subtitle="Sign in or create your donor account to contribute securely and download official trust donation receipts."
    >
      <DonateAuthGate />
    </PageShell>
  );
}
