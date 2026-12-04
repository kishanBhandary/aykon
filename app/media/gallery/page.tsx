import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { GalleryGridClient } from "@/components/GalleryGridClient";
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
          Our field photos and event highlights will be published here soon.
        </div>
      ) : (
        <GalleryGridClient
          items={items.map((item) => ({
            id: item.id,
            title: item.title,
            category: item.category,
            mediaType: item.mediaType,
            mediaUrl: item.mediaUrl,
            caption: item.caption,
          }))}
        />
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
