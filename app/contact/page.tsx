import { Suspense } from "react";
import { PageShell } from "@/components/PageShell";
import { ContactClient } from "@/components/ContactClient";

async function ContactLoader({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const sp = await searchParams;
  return <ContactClient defaultTopic={sp.topic} />;
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  return (
    <PageShell
      badge="Connect"
      title="Contact AYKON Foundation Trust (R)"
      subtitle="Reach out for partnerships, volunteering, donations, or general inquiries."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading contact form...</p>}>
        <ContactLoader searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
