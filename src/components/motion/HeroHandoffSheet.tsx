"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

interface HeroHandoffSheetProps {
  children: ReactNode;
}

/**
 * Seamless full-bleed atmospheric reveal for the homepage content following
 * the 3D Himalayan drone flight. Caches offsetTop/viewport height so scrolling
 * triggers zero forced synchronous layouts (no getBoundingClientRect per frame).
 */
export function HeroHandoffSheet({ children }: HeroHandoffSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    const content = contentRef.current;
    if (!sheet || !content) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      content.style.opacity = "1";
      content.style.transform = "none";
      content.style.willChange = "auto";
      return;
    }

    let raf = 0;
    let cachedTop = 0;
    let cachedVh = window.innerHeight;
    let lastWidth = window.innerWidth;
    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

    const measure = () => {
      cachedVh = window.innerHeight;
      cachedTop = sheet.getBoundingClientRect().top + window.scrollY;
    };

    const update = () => {
      raf = 0;
      const rectTop = cachedTop - window.scrollY;
      const startTop = cachedVh * 0.86;
      const settleTop = cachedVh * 0.28;

      if (rectTop <= settleTop) {
        if (content.style.opacity !== "1" || content.style.transform !== "none") {
          content.style.opacity = "1";
          content.style.transform = "none";
          content.style.willChange = "auto";
        }
        return;
      }

      if (rectTop >= startTop) {
        if (content.style.opacity !== "0") {
          content.style.opacity = "0";
          content.style.transform = "translate3d(0px, 34px, 0) scale(0.985)";
          content.style.willChange = "auto";
        }
        return;
      }

      const t = clamp01((startTop - rectTop) / (startTop - settleTop));
      const eased = t * t * (3 - 2 * t);
      const ty = (1 - eased) * 34;
      const scale = 0.985 + eased * 0.015;

      content.style.willChange = "transform, opacity";
      content.style.opacity = eased.toFixed(4);
      content.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const schedule = () => {
      if (!raf) {
        raf = window.requestAnimationFrame(update);
      }
    };

    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth;
      lastWidth = window.innerWidth;
      // Ignore mobile browser URL-bar height-only jitter mid-scroll
      if (!widthChanged && window.innerWidth < 1024) return;
      measure();
      update();
    };

    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      id="hero-handoff-sheet"
      ref={sheetRef}
      className="relative z-30 w-full -mt-[100svh] lg:-mt-[100vh] bg-white"
    >
      {/* Feathery sunlit mist apron — eliminates any visible horizontal seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-44 sm:-top-56 h-44 sm:h-56 z-30"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 42%, rgba(255,255,255,0.9) 76%, #ffffff 100%)",
        }}
      />

      {/* Suspenseful full-bleed content emergence out of the bright alpine mist */}
      <div ref={contentRef} className="w-full origin-top">
        {children}
      </div>
    </div>
  );
}
