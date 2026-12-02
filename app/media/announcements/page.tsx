import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { Megaphone } from "lucide-react";

async function AnnouncementsLoader() {
  await connection();

  const announcements = isDatabaseConfigured()
    ? await prisma.announcement
        .findMany({
          where: { isPublished: true, audience: "ALL" },
          orderBy: { publishedAt: "desc" },
          take: 25,
        })
        .catch(() => [])
    : [];

  if (announcements.length === 0) {
    return (
      <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8 text-center">
        <Megaphone className="mx-auto h-10 w-10 text-[#1b4332]" />
        <h2 className="mt-3 text-xl font-bold text-[#133124]">No Announcements Published Yet</h2>
        <p className="mt-2 text-sm text-[#133124]">
          Official trust news, drive schedules, and public updates published from the Admin
          Dashboard will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {announcements.map((ann) => (
        <article
          key={ann.id}
          className="rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
        >
          <p className="flex items-center gap-2 text-xs font-bold text-[#40916c]">
            <Megaphone className="h-4 w-4" />
            {new Date(ann.publishedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#133124]">{ann.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#133124]">{ann.body}</p>
        </article>
      ))}
    </div>
  );
}

export default function AnnouncementsPage() {
  return (
    <PageShell
      badge="Media • Updates"
      title="News & Announcements"
      subtitle="Official updates, drive notices, and community announcements from AYKON FOUNDATION TRUST (R)."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading announcements...</p>}>
        <AnnouncementsLoader />
      </Suspense>
    </PageShell>
  );
}
