"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Video, X } from "lucide-react";

export type GalleryItemView = {
  id: string;
  title: string;
  category: string;
  mediaType: "PHOTO" | "VIDEO";
  mediaUrl: string;
  caption: string | null;
};

export function GalleryGridClient({ items }: { items: GalleryItemView[] }) {
  const photosOnly = items.filter((i) => i.mediaType === "PHOTO");
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activePhoto =
    activePhotoIndex !== null && photosOnly[activePhotoIndex]
      ? photosOnly[activePhotoIndex]
      : null;

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActivePhotoIndex(null);
      } else if (e.key === "ArrowLeft" && photosOnly.length > 1) {
        setActivePhotoIndex((i) =>
          i === null ? null : (i - 1 + photosOnly.length) % photosOnly.length
        );
      } else if (e.key === "ArrowRight" && photosOnly.length > 1) {
        setActivePhotoIndex((i) => (i === null ? null : (i + 1) % photosOnly.length));
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activePhotoIndex, photosOnly.length]);

  function scrollByCard(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: "smooth" });
  }

  return (
    <>
      <div className="relative">
        {/* Clean horizontal track — images & videos only, no outer box or borders */}
        <div
          ref={trackRef}
          className="flex items-center gap-6 overflow-x-auto pb-4 [scrollbar-width:thin]"
        >
          {items.map((item, idx) => {
            const photoIdx =
              item.mediaType === "PHOTO"
                ? photosOnly.findIndex((p) => p.id === item.id)
                : -1;
            const isTall = idx % 2 === 0;

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.35) }}
                className={`group relative shrink-0 overflow-hidden rounded-3xl shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${
                  isTall
                    ? "h-[380px] w-[270px] sm:h-[430px] sm:w-[310px]"
                    : "h-[280px] w-[320px] sm:h-[320px] sm:w-[420px]"
                }`}
              >
                {item.mediaType === "PHOTO" ? (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActivePhotoIndex(photoIdx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ")
                        setActivePhotoIndex(photoIdx);
                    }}
                    className="relative h-full w-full cursor-pointer overflow-hidden"
                  >
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    <div className="absolute right-3.5 top-3.5 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-[#133124] opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                      <span>View</span>
                    </div>

                    {/* Hover description overlay */}
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0d241a]/95 via-[#133124]/60 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="w-fit rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9fd9b6] backdrop-blur-sm">
                        {item.category}
                      </span>
                      <h3 className="mt-2 text-base font-extrabold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#e9f5ec]">
                        {item.caption ||
                          "Field moment captured by AYKON Foundation Trust (R)."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#133124] to-[#1b4332] text-white">
                    <a
                      href={item.mediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-bold backdrop-blur-sm transition hover:bg-white/25"
                    >
                      <Video className="h-4 w-4" />
                      Watch Video
                    </a>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9fd9b6]">
                        {item.category}
                      </span>
                      <h3 className="mt-1 text-sm font-extrabold text-white">{item.title}</h3>
                      {item.caption && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#e9f5ec]">
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>

        {items.length > 1 && (
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9f5ec] text-[#1b4332] transition hover:bg-[#1b4332] hover:text-white"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9f5ec] text-[#1b4332] transition hover:bg-[#1b4332] hover:text-white"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen Portal Lightbox (covers Navbar & Footer completely) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {activePhoto && activePhotoIndex !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] flex flex-col justify-between bg-[#07150f]/95 p-4 backdrop-blur-md sm:p-6"
                onClick={() => setActivePhotoIndex(null)}
              >
                <div
                  className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9fd9b6]">
                      {activePhoto.category}
                    </span>
                    <span className="text-xs font-semibold text-[#cfe5d7]">
                      {activePhotoIndex + 1} of {photosOnly.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIndex(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
                    aria-label="Close photo viewer"
                  >
                    <X className="h-4 w-4" />
                    <span>Close</span>
                  </button>
                </div>

                <div
                  className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center py-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <motion.img
                    key={activePhoto.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.22 }}
                    src={activePhoto.mediaUrl}
                    alt={activePhoto.title}
                    className="max-h-[72vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
                  />

                  {photosOnly.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex(
                            (activePhotoIndex - 1 + photosOnly.length) % photosOnly.length
                          )
                        }
                        className="absolute left-2 rounded-full bg-white/15 p-3 text-white backdrop-blur-sm transition hover:bg-white/30 sm:left-4"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex((activePhotoIndex + 1) % photosOnly.length)
                        }
                        className="absolute right-2 rounded-full bg-white/15 p-3 text-white backdrop-blur-sm transition hover:bg-white/30 sm:right-4"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                    </>
                  )}
                </div>

                <div
                  className="mx-auto w-full max-w-4xl rounded-2xl bg-white/5 px-6 py-4 text-center backdrop-blur-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-lg font-extrabold text-white">{activePhoto.title}</h3>
                  {activePhoto.caption && (
                    <p className="mt-1 text-sm leading-relaxed text-[#dcece3]">
                      {activePhoto.caption}
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
