import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { FileText, Megaphone } from "lucide-react";

async function ReportsLoader() {
  await connection();

  const [reports, announcements] = isDatabaseConfigured()
    ? await Promise.all([
        prisma.impactReport
          .findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" } })
          .catch(() => []),
        prisma.announcement
          .findMany({
            where: { isPublished: true, audience: "ALL" },
            orderBy: { publishedAt: "desc" },
            take: 10,
          })
          .catch(() => []),
      ])
    : [[], []];

  return (
    <div className="space-y-12">
      <section>
        <h2 className="text-2xl font-bold text-[#133124]">Annual &amp; Impact Reports</h2>
        {reports.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6 text-sm text-[#133124]">
            No impact reports published yet.
          </p>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {reports.map((rep) => (
              <article
                key={rep.id}
                className="flex items-start justify-between gap-4 rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
              >
                <div>
                  <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                    {rep.year}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#133124]">{rep.title}</h3>
                  <p className="mt-2 text-sm text-[#133124]">{rep.summary}</p>
                </div>
                <a
                  href={rep.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1b4332] px-4 py-2 text-xs font-bold text-white"
                >
                  <FileText className="h-4 w-4" />
                  View PDF
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="announcements">
        <h2 className="text-2xl font-bold text-[#133124]">News &amp; Announcements</h2>
        {announcements.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#dcece3] bg-[#f7fcf8] p-6 text-sm text-[#133124]">
            No public announcements published yet.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {announcements.map((ann) => (
              <article
                key={ann.id}
                className="rounded-2xl border border-[#dcece3] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#40916c]">
                  <Megaphone className="h-4 w-4" />
                  {new Date(ann.publishedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#133124]">{ann.title}</h3>
                <p className="mt-2 text-sm text-[#133124]">{ann.body}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ImpactReportsPage() {
  return (
    <PageShell
      badge="Transparency & Updates"
      title="Impact Reports & Announcements"
      subtitle="Official foundation reports, verified ecological outcomes, and public announcements."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading reports...</p>}>
        <ReportsLoader />
      </Suspense>
    </PageShell>
  );
}
