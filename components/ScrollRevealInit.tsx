"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollRevealInit() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const animated = new WeakSet<HTMLElement>();
    const vh = window.innerHeight || 800;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          if (animated.has(el)) continue;
          animated.add(el);
          if (typeof el.animate === "function") {
            el.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 550,
              easing: "ease-out",
            });
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    const observeTargets = () => {
      const targets = document.querySelectorAll<HTMLElement>(
        "main section, main article, footer"
      );
      targets.forEach((el, idx) => {
        if (animated.has(el)) return;
        const rect = el.getBoundingClientRect();
        if (idx === 0 || rect.top < vh * 0.92) {
          animated.add(el);
          return;
        }
        observer.observe(el);
      });
    };

    const rafId = window.requestAnimationFrame(observeTargets);
    const mutationObserver = new MutationObserver(() => observeTargets());
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
