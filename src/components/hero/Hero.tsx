"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface HeroSlide {
  bg: string;
  peak: string;
  mobileBg: string;
  mobilePeak: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    bg: "/images/hero-slide-2-bg.jpg",
    peak: "/images/hero-slide-2-peak.webp",
    mobileBg: "/images/hero-mobile-1-bg.jpg",
    mobilePeak: "/images/hero-mobile-1-peak.webp",
    alt: "Mount Everest, Nuptse, and Ama Dablam bathed in first Himalayan morning light",
  },
  {
    bg: "/images/hero-slide-1-bg.jpg",
    peak: "/images/hero-slide-1-peak.webp",
    mobileBg: "/images/hero-mobile-2-bg.jpg",
    mobilePeak: "/images/hero-mobile-2-peak.webp",
    alt: "Mount Everest and Ama Dablam glowing under Himalayan alpenglow dawn in Nepal",
  },
  {
    bg: "/images/hero-machapuchare-bg.jpg",
    peak: "/images/hero-machapuchare-peak.webp",
    mobileBg: "/images/hero-mobile-3-bg.jpg",
    mobilePeak: "/images/hero-mobile-3-peak.webp",
    alt: "Machapuchare (Fishtail) and the Annapurna massif glowing at Himalayan dawn in Nepal",
  },
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const peakRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [extraSlidesReady, setExtraSlidesReady] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [{ activeSlide, prevSlide }, setSlideState] = useState<{
    activeSlide: number;
    prevSlide: number | null;
  }>({ activeSlide: 0, prevSlide: null });

  // Defer Slides 2 & 3 hydration/decoding until 1.2s after first paint for faster LCP
  useEffect(() => {
    const readyTimer = window.setTimeout(() => {
      setExtraSlidesReady(true);
    }, 1200);
    return () => window.clearTimeout(readyTimer);
  }, []);

  // Pause hero timers & cloud animations whenever scrolled below the fold
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(entry?.isIntersecting ?? true);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-crossfade every 5 seconds while hero is in view and reduced-motion is off
  useEffect(() => {
    if (!heroInView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setExtraSlidesReady(true);
      setSlideState((s) => ({
        activeSlide: (s.activeSlide + 1) % HERO_SLIDES.length,
        prevSlide: s.activeSlide,
      }));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, heroInView]);

  // Hide previous slide cleanly after the 1200ms crossfade settles to cut GPU overdraw
  useEffect(() => {
    if (prevSlide === null) return;
    const settleTimer = window.setTimeout(() => {
      setSlideState((s) =>
        s.prevSlide === null ? s : { ...s, prevSlide: null }
      );
    }, 1250);
    return () => window.clearTimeout(settleTimer);
  }, [prevSlide]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    let cachedOffsetTop = 0;
    let cachedViewportH = window.innerHeight;
    let cachedMaxSticky = 0;
    let cachedFlightSpan = 1;
    let lastWidth = window.innerWidth;
    let targetP = 0;
    let currentP = 0;
    let lastTime = 0;

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

    const renderProgress = (p: number) => {
      const pe = easeOut(p);
      const isDesktop = window.innerWidth >= 1024;

      if (!reducedMotion) {
        // 1. Headline glides behind the summits smoothly and responds from the first scroll tick
        if (headlineRef.current) {
          const ty = pe * cachedViewportH * (isDesktop ? 0.38 : 0.40);
          const opacity =
            p <= 0.48 ? 1 : clamp01(1 - (p - 0.48) / 0.44);
          const hidden = opacity <= 0.005;
          headlineRef.current.style.opacity = opacity.toFixed(4);
          headlineRef.current.style.visibility = hidden ? "hidden" : "visible";
          if (!hidden) {
            headlineRef.current.style.transform = `translate3d(0px, ${ty.toFixed(2)}px, 0)`;
          }
        }

        // 2. Foreground peaks glide upward via pure translate3d (zero black gap in 110vh box)
        if (peakRef.current) {
          const risePx = -pe * cachedViewportH * 0.08;
          peakRef.current.style.transform = `translate3d(0px, ${risePx.toFixed(2)}px, 0)`;
        }
      }

      // 3. CTA buttons, slide indicators & scroll cue fade cleanly as scroll begins
      if (ctaRef.current) {
        const ctaOp = clamp01(1 - p * 2.6);
        const hidden = ctaOp <= 0.005;
        ctaRef.current.style.opacity = ctaOp.toFixed(4);
        ctaRef.current.style.visibility = hidden ? "hidden" : "visible";
        if (!reducedMotion && !hidden) {
          ctaRef.current.style.transform = `translate3d(0px, ${(p * -26).toFixed(2)}px, 0)`;
        }
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      if (reducedMotion || Math.abs(targetP - currentP) < 0.0002) {
        currentP = targetP;
        renderProgress(currentP);
        raf = 0;
        lastTime = 0;
        return;
      }

      currentP += (targetP - currentP) * (1 - Math.exp(-18 * dt));
      renderProgress(currentP);
      raf = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      const top = window.scrollY - cachedOffsetTop;
      targetP = clamp01(cachedFlightSpan > 0 ? top / cachedFlightSpan : 0);
      if (!raf) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      cachedViewportH = window.innerHeight;
      cachedOffsetTop = el.offsetTop;
      cachedMaxSticky = Math.max(0, el.offsetHeight - cachedViewportH);
      cachedFlightSpan = Math.max(1, cachedMaxSticky * 0.96);
      const top = window.scrollY - cachedOffsetTop;
      targetP = clamp01(cachedFlightSpan > 0 ? top / cachedFlightSpan : 0);
      currentP = targetP;
      renderProgress(currentP);
    };

    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth;
      lastWidth = window.innerWidth;
      // Ignore mobile browser URL-bar show/hide height-only jitter mid-scroll
      if (!widthChanged && window.innerWidth < 1024) return;
      measure();
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const slideVisibilityClass = (idx: number) => {
    if (idx === activeSlide) return "opacity-100 visible";
    if (idx === prevSlide) return "opacity-0 visible";
    return "opacity-0 invisible";
  };

  return (
    <section
      id="hero"
      aria-label="Explore Brothers Holidays Adventure — Himalayan Trekking in Nepal"
      ref={sectionRef}
      className="relative z-0 h-[138svh] lg:h-[142vh] bg-[#0d1520] text-white"
    >
      <div
        id="top"
        className="sticky top-0 h-svh w-full overflow-hidden [contain:layout_paint]"
      >
        {/* LAYER 1 — Responsive Art-Directed Dawn Backdrops (9:16 Mobile, 16:9 Desktop) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[110svh] lg:h-[110vh]">
          {HERO_SLIDES.map((slide, idx) => {
            if (!extraSlidesReady && idx > 0) return null;
            return (
              <picture
                key={slide.bg}
                className={`absolute inset-0 block h-full w-full transition-opacity duration-[1200ms] ease-in-out ${slideVisibilityClass(
                  idx
                )}`}
              >
                <source media="(max-width: 767px)" srcSet={slide.mobileBg} />
                <img
                  src={slide.bg}
                  alt={slide.alt}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  loading="eager"
                  decoding={idx === 0 ? "sync" : "async"}
                  className="h-full w-full object-cover object-center md:object-[50%_54%]"
                />
              </picture>
            );
          })}
          {/* Subtle top vignette for crisp navbar legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to bottom, rgba(10, 18, 28, 0.52) 0%, rgba(10, 18, 28, 0.12) 32%, rgba(10, 18, 28, 0) 60%)",
            }}
          />
        </div>

        {/* BACK CLOUD LAYER — Rich sculpted Himalayan mist drifting behind headline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[22svh] md:top-[10vh] z-[12] h-[28svh] md:h-[46vh] overflow-hidden opacity-75"
        >
          <div
            className="flex h-full w-[200%] animate-hero-cloud-back"
            style={{ animationPlayState: heroInView ? "running" : "paused" }}
          >
            <div
              className="h-full w-1/2 bg-repeat-x bg-[length:100%_100%]"
              style={{ backgroundImage: "url('/images/hero-cloud-wisp.webp')" }}
            />
            <div
              className="h-full w-1/2 bg-repeat-x bg-[length:100%_100%]"
              style={{ backgroundImage: "url('/images/hero-cloud-wisp.webp')" }}
            />
          </div>
        </div>

        {/* LAYER 2 — Staggered Luxury Headline Positioned Behind the Mountain Peaks */}
        <div
          ref={headlineRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-[15] flex flex-col items-center justify-start px-4 sm:px-8 pt-[16svh] md:pt-[13.5vh] lg:pt-[13.5vh] text-center select-none will-change-[transform,opacity]"
          style={{ transform: "translate3d(0px, 0px, 0)", opacity: 1 }}
        >
          <div className="mb-3 sm:mb-4 flex items-center justify-center gap-3">
            <span className="animate-hero-line h-px w-6 sm:w-10 origin-right bg-[#a3cf75]/80" />
            <span className="animate-hero-eyebrow text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-[#a3cf75] [text-shadow:0_2px_12px_rgba(7,15,24,0.85)]">
              Himalayan Expeditions · Nepal
            </span>
            <span className="animate-hero-line h-px w-6 sm:w-10 origin-left bg-[#a3cf75]/80" />
          </div>
          <h1 className="font-serif font-bold uppercase tracking-[0.04em] leading-[0.98] max-w-[1220px]">
            <span className="animate-hero-explore block text-white text-[clamp(2.8rem,12.5vw,3.6rem)] md:text-[clamp(2.5rem,9.5vw,5.75rem)] [text-shadow:0_8px_32px_rgba(7,15,24,0.68)]">
              Explore
            </span>
            <span className="animate-hero-brand block mt-1 text-[#9ad65c] text-[clamp(1.65rem,7vw,2.35rem)] md:text-[clamp(1.85rem,6.6vw,4.85rem)] [text-shadow:0_8px_32px_rgba(7,15,24,0.82)]">
              Brothers Holidays Adventure
            </span>
          </h1>
        </div>

        {/* FRONT RIDGE MIST LAYER — Drifting gently across lower headline, still behind peaks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[34svh] md:top-[26vh] z-[18] h-[22svh] md:h-[34vh] overflow-hidden opacity-50"
        >
          <div
            className="flex h-full w-[200%] animate-hero-cloud-front"
            style={{ animationPlayState: heroInView ? "running" : "paused" }}
          >
            <div
              className="h-full w-1/2 bg-repeat-x bg-[length:100%_100%]"
              style={{ backgroundImage: "url('/images/hero-cloud-wisp.webp')" }}
            />
            <div
              className="h-full w-1/2 bg-repeat-x bg-[length:100%_100%]"
              style={{ backgroundImage: "url('/images/hero-cloud-wisp.webp')" }}
            />
          </div>
        </div>

        {/* LAYER 3 — Responsive Art-Directed Foreground Mountain Cutouts (9:16 Mobile, 16:9 Desktop) */}
        <div
          ref={peakRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[110svh] lg:h-[110vh] will-change-transform"
          style={{ transform: "translate3d(0px, 0px, 0)" }}
        >
          {HERO_SLIDES.map((slide, idx) => {
            if (!extraSlidesReady && idx > 0) return null;
            return (
              <picture
                key={slide.peak}
                className={`absolute inset-0 block h-full w-full transition-opacity duration-[1200ms] ease-in-out ${slideVisibilityClass(
                  idx
                )}`}
              >
                <source media="(max-width: 767px)" srcSet={slide.mobilePeak} />
                <img
                  src={slide.peak}
                  alt=""
                  loading="eager"
                  decoding={idx === 0 ? "sync" : "async"}
                  className="h-full w-full object-cover object-center md:object-[50%_54%]"
                />
              </picture>
            );
          })}
        </div>

        {/* Top navbar legibility scrim above peaks so white nav links stay crisp during handoff */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[25] h-24 bg-gradient-to-b from-[#061117]/60 via-[#061117]/20 to-transparent"
        />

        {/* Subtle Dark Alpine Bottom Grounding for CTAs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-40 sm:h-48"
          style={{
            background:
              "linear-gradient(to top, rgba(9, 16, 23, 0.86) 0%, rgba(9, 16, 23, 0.42) 52%, rgba(9, 16, 23, 0) 100%)",
          }}
        />

        {/* LAYER 4 — Website Forest-Green CTA Controls, Slide Dots & Scroll Cue */}
        <div
          ref={ctaRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[32] flex flex-col items-center px-5 pb-6 sm:pb-8 lg:pb-10 will-change-[transform,opacity]"
          style={{ transform: "translate3d(0px, 0px, 0)", opacity: 1 }}
        >
          <div className="pointer-events-auto animate-hero-cta grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full max-w-[360px] sm:max-w-[392px]">
            <Link
              href="/contact"
              className="inline-flex h-11 sm:h-12 w-full items-center justify-center rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] active:scale-[0.99] px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.45)] transition-[background-color,transform] duration-150 cursor-pointer ring-1 ring-white/20 whitespace-nowrap"
            >
              <span>Plan a trek</span>
            </Link>
            <Link
              href="/destinations/country/nepal"
              className="group inline-flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-[8px] border border-white/50 bg-[#0b1720]/65 lg:bg-[#0b1720]/45 lg:backdrop-blur-xs hover:bg-white/[0.16] hover:border-white/80 px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.35)] transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
            >
              <span>Explore treks</span>
              <ArrowRight className="h-4 w-4 stroke-[1.7] opacity-90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div
            className="pointer-events-auto mt-3.5 flex items-center gap-2"
            role="tablist"
            aria-label="Hero mountain views"
          >
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.bg}
                type="button"
                role="tab"
                aria-selected={idx === activeSlide}
                aria-label={`Show mountain view ${idx + 1}`}
                onClick={() => {
                  setExtraSlidesReady(true);
                  setSlideState((s) =>
                    s.activeSlide === idx
                      ? s
                      : { activeSlide: idx, prevSlide: s.activeSlide }
                  );
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeSlide
                    ? "w-6 bg-[#9ad65c]"
                    : "w-1.5 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-white/75 [text-shadow:0_2px_8px_rgba(0,0,0,0.75)]">
            <span>Scroll to explore</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  );
}
