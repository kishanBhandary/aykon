import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { Image as ImageIcon, Video } from "lucide-react";

async function GalleryLoader({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const mediaType = sp.type === "VIDEO" ? "VIDEO" : sp.type === "PHOTO" ? "PHOTO" : undefined;

  const items = isDatabaseConfigured()
    ? await prisma.gallery
        .findMany({
          where: { isPublished: true, ...(mediaType ? { mediaType } : {}) },
          orderBy: { createdAt: "desc" },
        })
        .catch(() => [])
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Link
          href="/media/gallery"
          className={`rounded-full px-4 py-2 text-xs font-bold ${
            !mediaType ? "bg-[#1b4332] text-white" : "border border-[#dcece3] text-[#1b4332]"
          }`}
        >
          All Media
        </Link>
        <Link
          href="/media/gallery?type=PHOTO"
          className={`rounded-full px-4 py-2 text-xs font-bold ${
            mediaType === "PHOTO"
              ? "bg-[#1b4332] text-white"
              : "border border-[#dcece3] text-[#1b4332]"
          }`}
        >
          Photos
        </Link>
        <Link
          href="/media/gallery?type=VIDEO"
          className={`rounded-full px-4 py-2 text-xs font-bold ${
            mediaType === "VIDEO"
              ? "bg-[#1b4332] text-white"
              : "border border-[#dcece3] text-[#1b4332]"
          }`}
        >
          Videos
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8 text-center text-sm text-[#133124]">
          No published media items yet. Administrators can upload photos and videos in the Admin
          Dashboard.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-3xl border border-[#dcece3] bg-white shadow-sm"
            >
              {item.mediaType === "PHOTO" ? (
                <img
                  src={item.mediaUrl}
                  alt={item.title}
                  className="h-52 w-full object-cover"
                />
              ) : (
                <div className="flex h-52 items-center justify-center bg-[#133124] text-white">
                  <a
                    href={item.mediaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold"
                  >
                    <Video className="h-4 w-4" />
                    Watch Video
                  </a>
                </div>
              )}
              <div className="p-5">
                <div className="flex items-center justify-between text-xs font-bold text-[#40916c]">
                  <span>{item.category}</span>
                  {item.mediaType === "PHOTO" ? (
                    <ImageIcon className="h-3.5 w-3.5" />
                  ) : (
                    <Video className="h-3.5 w-3.5" />
                  )}
                </div>
                <h2 className="mt-2 font-bold text-[#133124]">{item.title}</h2>
                {item.caption && <p className="mt-1 text-xs text-[#1b4332]">{item.caption}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  return (
    <PageShell
      badge="Media"
      title="Photo & Video Gallery"
      subtitle="Field moments from tree plantation drives, community welfare, and AYKON Academy."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading gallery...</p>}>
        <GalleryLoader searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
