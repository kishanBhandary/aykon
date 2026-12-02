import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import { DonateClient } from "@/components/DonateClient";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

async function DonateLoader({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  let projects: Array<{ id: string; title: string }> = [];

  if (isDatabaseConfigured()) {
    try {
      projects = await prisma.project.findMany({
        where: { isApproved: true },
        select: { id: true, title: true },
        orderBy: { title: "asc" },
      });
    } catch {
      projects = [];
    }
  }

  return <DonateClient projects={projects} initialProjectId={sp.projectId} />;
}

export default function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  return (
    <PageShell
      badge="Contribute"
      title="Support AYKON Foundation Trust (R)"
      subtitle="Your verified contribution powers tree plantation, environmental restoration, education, and community welfare."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading donation form...</p>}>
        <DonateLoader searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
