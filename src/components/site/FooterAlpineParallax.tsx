"use client";

import { useEffect, useRef } from "react";

export default function FooterAlpineParallax({
  containerRef,
}: {
  containerRef?: React.RefObject<HTMLElement | null>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skylineRef = useRef<HTMLDivElement>(null);
  const scrollMistRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const observer = new IntersectionObserver(
      ([entry]) => {
        root.setAttribute(
          "data-paused",
          entry?.isIntersecting && !prefersReduced ? "false" : "true"
        );
      },
      { threshold: 0.02 }
    );
    observer.observe(root);

    if (prefersReduced) {
      if (skylineRef.current) {
        skylineRef.current.style.transform = "translate3d(0, 0px, 0) scale(1)";
      }
      if (scrollMistRef.current) {
        scrollMistRef.current.style.transform = "translate3d(0px, 0, 0)";
      }
      return () => observer.disconnect();
    }

    let rafId = 0;

    const applyParallax = () => {
      rafId = 0;
      const container =
        rootRef.current?.parentElement ?? containerRef?.current ?? null;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      const totalTravel = Math.max(rect.height * 0.72, 260);
      const raw = (viewportH - rect.top) / totalTravel;
      const progress = Math.min(Math.max(raw, 0), 1);
      const inv = 1 - progress;

      if (skylineRef.current) {
        const y = (inv * 14).toFixed(1);
        const scale = (1 + inv * 0.025).toFixed(4);
        skylineRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
      }

      if (scrollMistRef.current) {
        const mistX = (inv * -32).toFixed(1);
        scrollMistRef.current.style.transform = `translate3d(${mistX}px, 0, 0)`;
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(applyParallax);
    };

    applyParallax();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [containerRef]);

  return (
    <div
      ref={rootRef}
      data-paused="false"
      aria-hidden="true"
      className="relative w-full h-[155px] sm:h-[195px] lg:h-[225px] overflow-hidden bg-white select-none pointer-events-none"
    >
      {/* Layer 1: Seamless Edge-to-Edge Flanking Ridges in Matching Artwork Palette */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        {/* Distant Soft Alpine Snow Ridges */}
        <path
          d="M0,145 L180,98 L330,126 L490,88 L640,125 L820,96 L990,124 L1160,86 L1330,118 L1440,95 L1440,240 L0,240 Z"
          fill="#dfe9f5"
          opacity="0.72"
        />
        {/* Emerald-Green Left & Right Valley Slopes */}
        <path
          d="M0,90 C160,118 290,145 450,168 C620,192 840,188 1030,152 C1190,122 1320,98 1440,78 L1440,240 L0,240 Z"
          fill="#299450"
        />
        <path
          d="M0,136 C190,154 340,174 520,186 C710,198 940,180 1160,146 C1290,126 1380,112 1440,104 L1440,240 L0,240 Z"
          fill="#1e7a43"
          opacity="0.78"
        />
        {/* Deep Midnight-Navy Foreground Slope Blending Into Footer */}
        <path
          d="M0,210 C220,192 430,180 680,188 C920,195 1170,152 1440,112 L1440,240 L0,240 Z"
          fill="#142136"
        />
      </svg>

      {/* Layer 2: Full Uncropped Himalayan Peaks + 3 Trekkers Illustration (Centered & Edge-Feathered) */}
      <div
        ref={skylineRef}
        className="absolute inset-0 flex items-end justify-center will-change-transform transition-transform duration-150 ease-out"
      >
        <div className="h-full w-full flex items-end justify-center animate-mountain-breathe">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/footer-trekkers-skyline.jpg"
            alt=""
            className="h-[138%] w-auto max-w-none object-contain object-bottom mx-auto"
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
            }}
          />
        </div>
      </div>

      {/* Subtle Live High-Altitude Cloud Drift Over Peaks */}
      <div className="absolute inset-x-0 top-0 h-16 sm:h-20 w-[200%] flex opacity-35 animate-cloud-drift-left">
        <svg
          className="w-1/2 h-full shrink-0"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="footerCloudL" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,110 Q180,45 380,95 T780,82 Q1000,48 1200,98 L1200,180 L0,180 Z"
            fill="url(#footerCloudL)"
          />
        </svg>
        <svg
          className="w-1/2 h-full shrink-0"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
        >
          <path
            d="M0,110 Q180,45 380,95 T780,82 Q1000,48 1200,98 L1200,180 L0,180 Z"
            fill="url(#footerCloudL)"
          />
        </svg>
      </div>

      {/* Subtle Counter-Drifting Valley Mist Veil */}
      <div
        ref={scrollMistRef}
        className="absolute inset-x-0 bottom-3 sm:bottom-5 h-12 sm:h-16 will-change-transform transition-transform duration-150 ease-out"
      >
        <div className="w-[200%] h-full flex opacity-25 animate-cloud-drift-right">
          <svg
            className="w-1/2 h-full shrink-0"
            viewBox="0 0 1200 140"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="footerMistR" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="55%" stopColor="#eef3fa" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,80 Q240,28 520,76 T1040,58 Q1140,42 1200,72 L1200,140 L0,140 Z"
              fill="url(#footerMistR)"
            />
          </svg>
          <svg
            className="w-1/2 h-full shrink-0"
            viewBox="0 0 1200 140"
            preserveAspectRatio="none"
          >
            <path
              d="M0,80 Q240,28 520,76 T1040,58 Q1140,42 1200,72 L1200,140 L0,140 Z"
              fill="url(#footerMistR)"
            />
          </svg>
        </div>
      </div>

      {/* Crisp Bottom Blend Into Deep Midnight Slate-Navy Footer (#142136) */}
      <div
        className="absolute inset-x-0 bottom-0 h-8 sm:h-10 pointer-events-none"
        style={{
          background:
            "linear-gradient(to top, #142136 0%, rgba(20,33,54,0.8) 45%, rgba(20,33,54,0) 100%)",
        }}
      />
    </div>
  );
}
