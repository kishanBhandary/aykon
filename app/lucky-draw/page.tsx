import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import { LuckyDrawClient } from "@/components/LuckyDrawClient";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

async function LuckyDrawLoader() {
  await connection();

  let activeDraw = null;
  if (isDatabaseConfigured()) {
    try {
      const found = await prisma.luckyDraw.findFirst({
        where: { isEnabled: true, legalReviewChecked: true },
        orderBy: { createdAt: "desc" },
      });
      if (found) {
        activeDraw = {
          id: found.id,
          title: found.title,
          description: found.description,
          ticketPriceInr: found.ticketPriceInr,
          autoIssueOnTreeDonation: found.autoIssueOnTreeDonation,
          drawDate: found.drawDate ? found.drawDate.toISOString() : null,
        };
      }
    } catch {
      activeDraw = null;
    }
  }

  return <LuckyDrawClient activeDraw={activeDraw} />;
}

export default function LuckyDrawPage() {
  return (
    <PageShell
      badge="Community Draw"
      title="Lucky Draw & Tree Donor Tickets"
      subtitle="Buy a verified Lucky Draw ticket or receive a unique ticket automatically on Tree Plantation donations."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading Lucky Draw...</p>}>
        <LuckyDrawLoader />
      </Suspense>
    </PageShell>
  );
}
