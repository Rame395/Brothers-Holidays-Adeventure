"use client";

import { ArrowRight, ChevronDown, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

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

// Desktop videos play in order and crossfade into each other, then loop back to the first
const DESKTOP_VIDEOS = [
  "/videos/hero-ama-dablam.mp4",
  "/videos/hero_video.mp4",
];
// Seconds before the end of a video when the next one starts fading in
const CROSSFADE_LEAD = 1;

// Small label above the headline (replace with whatever you like)
const EYEBROW_TEXT = "Kathmandu · Trekking & Expeditions";

// Scoped CSS for the desktop intro sequence (word mask reveal + staggered fades)
const HERO_DESKTOP_CSS = `
.hero-d-mask{display:inline-block;overflow:hidden;vertical-align:top;padding:.08em 0 .1em;margin:-.08em 0 -.1em}
.hero-d-word{display:inline-block;will-change:transform;animation:heroDWordUp 1100ms cubic-bezier(.16,1,.3,1) both}
.hero-d-fade{animation:heroDFadeUp 900ms cubic-bezier(.16,1,.3,1) both}
.hero-d-eyebrow{animation:heroDEyebrow 800ms cubic-bezier(.16,1,.3,1) both}
.hero-d-rule{transform-origin:left center;animation:heroDRule 900ms cubic-bezier(.16,1,.3,1) both}
@keyframes heroDWordUp{from{transform:translate3d(0,110%,0)}to{transform:translate3d(0,0,0)}}
@keyframes heroDFadeUp{from{opacity:0;transform:translate3d(0,18px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
@keyframes heroDEyebrow{from{opacity:0;transform:translate3d(-10px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}
@keyframes heroDRule{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.hero-d-word,.hero-d-fade,.hero-d-eyebrow,.hero-d-rule{animation:none!important}}
`;

// Reveals a headline line word by word, each word sliding up from behind a mask
function RevealLine({
  text,
  className,
  startDelay,
}: {
  text: string;
  className: string;
  startDelay: number;
}) {
  return (
    <span className={`block whitespace-nowrap ${className}`}>
      {text.split(" ").map((word, i, arr) => (
        <span key={`${word}-${i}`}>
          <span className="hero-d-mask">
            <span
              className="hero-d-word"
              style={{ animationDelay: `${startDelay + i * 90}ms` }}
            >
              {word}
            </span>
          </span>
          {i < arr.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const transitioningRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRafRef = useRef<number>(0);
  const headlineRef = useRef<HTMLDivElement>(null);
  const peakRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeVideo, setActiveVideo] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [extraSlidesReady, setExtraSlidesReady] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [{ activeSlide, prevSlide }, setSlideState] = useState<{
    activeSlide: number;
    prevSlide: number | null;
  }>({ activeSlide: 0, prevSlide: null });

  const fadeAudioTo = useCallback((targetVol: number, pauseAfter = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRafRef.current) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = 0;
    }
    const startVol = audio.volume;
    const startTime = performance.now();
    const duration = 450;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      audio.volume = Math.max(
        0,
        Math.min(1, startVol + (targetVol - startVol) * progress)
      );
      if (progress < 1) {
        fadeRafRef.current = window.requestAnimationFrame(step);
      } else {
        fadeRafRef.current = 0;
        if (pauseAfter && targetVol === 0) {
          audio.pause();
        }
      }
    };

    fadeRafRef.current = window.requestAnimationFrame(step);
  }, []);

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!soundOn) {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setSoundOn(true);
          fadeAudioTo(0.35);
        })
        .catch(() => {
          setSoundOn(false);
        });
    } else {
      setSoundOn(false);
      fadeAudioTo(0, true);
    }
  };

  // Fade out and pause ambient sound automatically when scrolling past the hero
  useEffect(() => {
    if (!soundOn || !isDesktop || !audioRef.current) return;
    const audio = audioRef.current;
    if (!heroInView) {
      fadeAudioTo(0, true);
    } else {
      audio.play().catch(() => {});
      fadeAudioTo(0.35);
    }
  }, [heroInView, soundOn, isDesktop, fadeAudioTo]);

  // Fade out and pause ambient sound when the browser tab is hidden
  useEffect(() => {
    if (!soundOn || !isDesktop) return;
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        fadeAudioTo(0, true);
      } else if (heroInView) {
        audio.play().catch(() => {});
        fadeAudioTo(0.35);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [soundOn, isDesktop, heroInView, fadeAudioTo]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (fadeRafRef.current) {
        window.cancelAnimationFrame(fadeRafRef.current);
      }
      audio?.pause();
    };
  }, []);

  // Track desktop (>= 1024px) so mobile devices download zero video bytes
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    const timer = window.setTimeout(sync, 0);
    mq.addEventListener("change", sync);
    return () => {
      window.clearTimeout(timer);
      mq.removeEventListener("change", sync);
    };
  }, []);

  // Defer Slides 2 & 3 hydration/decoding on mobile until 1.2s after first paint
  useEffect(() => {
    if (isDesktop) return;
    const readyTimer = window.setTimeout(() => {
      setExtraSlidesReady(true);
    }, 1200);
    return () => window.clearTimeout(readyTimer);
  }, [isDesktop]);

  // Pause hero timers, video, & cloud animations whenever scrolled below the fold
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

  // Pause/resume desktop hero video cleanly based on viewport visibility & reduced motion
  useEffect(() => {
    if (!isDesktop) return;
    const video = videoRefs.current[activeVideo];
    if (!video) return;
    if (!heroInView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [heroInView, isDesktop, activeVideo]);

  // After the crossfade finishes, stop the outgoing video and rewind it for its next turn
  useEffect(() => {
    if (!isDesktop) return;
    const timer = window.setTimeout(() => {
      videoRefs.current.forEach((v, i) => {
        if (v && i !== activeVideo) {
          v.pause();
          v.currentTime = 0;
        }
      });
      transitioningRef.current = false;
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [activeVideo, isDesktop]);

  // Start the next video slightly before the current one ends so the cut feels like a transition
  const handleVideoTimeUpdate = (index: number) => {
    if (index !== activeVideo || transitioningRef.current) return;
    const current = videoRefs.current[index];
    if (!current || !(current.duration > 0)) return;
    if (current.duration - current.currentTime > CROSSFADE_LEAD) return;

    const nextIndex = (index + 1) % DESKTOP_VIDEOS.length;
    const next = videoRefs.current[nextIndex];
    if (!next) return;

    transitioningRef.current = true;
    next.currentTime = 0;
    next.play().catch(() => {});
    setActiveVideo(nextIndex);
  };

  // Auto-crossfade mobile slides every 5 seconds while hero is in view
  useEffect(() => {
    if (!heroInView || isDesktop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setExtraSlidesReady(true);
      setSlideState((s) => ({
        activeSlide: (s.activeSlide + 1) % HERO_SLIDES.length,
        prevSlide: s.activeSlide,
      }));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, heroInView, isDesktop]);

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
      const desktopViewport = window.innerWidth >= 1024;
      if (desktopViewport) {
        if (headlineRef.current) {
          headlineRef.current.style.opacity = "1";
          headlineRef.current.style.visibility = "visible";
          headlineRef.current.style.transform = "translate3d(0px, 0px, 0)";
        }
        if (peakRef.current) {
          peakRef.current.style.transform = "translate3d(0px, 0px, 0)";
        }
        if (ctaRef.current) {
          ctaRef.current.style.opacity = "1";
          ctaRef.current.style.visibility = "visible";
          ctaRef.current.style.transform = "translate3d(0px, 0px, 0)";
        }
        return;
      }

      const pe = easeOut(p);

      if (!reducedMotion) {
        // 1. Mobile headline glides behind the summits smoothly and responds from the first scroll tick
        if (headlineRef.current) {
          const ty = pe * cachedViewportH * 0.4;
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
      className="relative z-0 h-[138svh] lg:h-screen bg-[#0d1520] text-white"
    >
      <div
        id="top"
        className="sticky top-0 h-svh lg:h-screen w-full overflow-hidden [contain:layout_paint]"
      >
        <style>{HERO_DESKTOP_CSS}</style>

        {/* DESKTOP ONLY (>= 1024px) — Full-Bleed Ama Dablam Timelapse Video */}
        <div className="pointer-events-none absolute inset-0 z-0 hidden lg:block bg-[#0a121c]">
          <picture className="absolute inset-0 block h-full w-full">
            <img
              src="/images/hero-slide-2-bg.jpg"
              alt="Ama Dablam bathed in golden Himalayan sunset light and drifting valley clouds"
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              className="h-full w-full object-cover object-center"
            />
          </picture>
          {isDesktop &&
            DESKTOP_VIDEOS.map((src, idx) => (
              <video
                key={src}
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                src={src}
                poster="/images/hero-slide-2-bg.jpg"
                autoPlay={idx === 0}
                muted
                playsInline
                preload="auto"
                onTimeUpdate={() => handleVideoTimeUpdate(idx)}
                aria-hidden={idx !== activeVideo}
                className={`absolute inset-0 z-[1] h-full w-full object-cover object-center transition-opacity duration-[1000ms] ease-in-out ${
                  idx === activeVideo ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          {isDesktop && (
            <audio
              ref={audioRef}
              src="/audio/himalayan_sound.mp3"
              loop
              preload="none"
            />
          )}
          {/* Refined dual cinematic scrim: keeps Ama Dablam peak clear while framing bottom-left text & top navbar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
            style={{
              backgroundImage:
                "linear-gradient(to bottom, rgba(7, 16, 24, 0.62) 0%, rgba(7, 16, 24, 0) 24%), linear-gradient(to top, rgba(7, 16, 24, 0.88) 0%, rgba(7, 16, 24, 0.48) 38%, rgba(7, 16, 24, 0) 68%), linear-gradient(to right, rgba(7, 16, 24, 0.52) 0%, rgba(7, 16, 24, 0.16) 44%, rgba(7, 16, 24, 0) 72%)",
            }}
          />
        </div>

        {/* MOBILE ONLY — Responsive Art-Directed Dawn Backdrops (9:16 Mobile) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[110svh] lg:hidden">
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

        {/* MOBILE ONLY — Back Cloud Layer behind headline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[22svh] md:top-[10vh] z-[12] h-[28svh] md:h-[46vh] overflow-hidden opacity-75 lg:hidden"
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

        {/* MOBILE ONLY — Luxury Headline Positioned Behind the Mountain Peaks */}
        <div
          ref={headlineRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-[15] flex flex-col items-center justify-start px-4 sm:px-8 pt-[16svh] md:pt-[13.5vh] text-center select-none will-change-[transform,opacity] lg:hidden"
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

        {/* MOBILE ONLY — Front Ridge Mist Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[34svh] md:top-[26vh] z-[18] h-[22svh] md:h-[34vh] overflow-hidden opacity-50 lg:hidden"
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

        {/* MOBILE ONLY — Foreground Mountain Cutouts (9:16 Mobile) */}
        <div
          ref={peakRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[110svh] will-change-transform lg:hidden"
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

        {/* MOBILE ONLY — Top navbar legibility scrim above peaks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[25] h-24 bg-gradient-to-b from-[#061117]/60 via-[#061117]/20 to-transparent lg:hidden"
        />

        {/* MOBILE ONLY — Subtle Dark Alpine Bottom Grounding for CTAs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-40 sm:h-48 lg:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(9, 16, 23, 0.86) 0%, rgba(9, 16, 23, 0.42) 52%, rgba(9, 16, 23, 0) 100%)",
          }}
        />

        {/* MOBILE ONLY — CTA Controls, Slide Dots & Scroll Cue */}
        <div
          ref={ctaRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[32] flex flex-col items-center px-5 pb-6 sm:pb-8 will-change-[transform,opacity] lg:hidden"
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
              className="group inline-flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-[8px] border border-white/50 bg-[#0b1720]/65 hover:bg-white/[0.16] hover:border-white/80 px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.35)] transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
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

        {/* DESKTOP ONLY (>= 1024px) — Bottom-Left Editorial Layout + Hero-Only Sound Button */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[28] hidden lg:flex items-end justify-between gap-10 px-10 xl:px-16 pb-14 xl:pb-16">
          <div className="max-w-[900px]">
            <div className="mb-4 flex items-center gap-3">
              <span
                className="hero-d-rule h-px w-10 bg-[#a3cf75]/85"
                style={{ animationDelay: "100ms" }}
              />
              <span
                className="hero-d-eyebrow text-[11px] font-medium uppercase tracking-[0.24em] text-[#a3cf75] [text-shadow:0_2px_12px_rgba(7,15,24,0.85)]"
                style={{ animationDelay: "250ms" }}
              >
                {EYEBROW_TEXT}
              </span>
            </div>

            {/* drop-shadow lives on the h1 so the word masks don't clip it */}
            <h1 className="font-serif font-bold uppercase tracking-[0.03em] leading-[1.02] select-none text-[clamp(2.6rem,4.4vw,4.25rem)] [filter:drop-shadow(0_8px_24px_rgba(7,15,24,0.7))]">
              <RevealLine text="Walk Above" className="text-white" startDelay={350} />
              <RevealLine
                text="The Himalayan Clouds"
                className="text-[#9ad65c]"
                startDelay={650}
              />
            </h1>

            <p
              className="hero-d-fade mt-5 max-w-[480px] text-[15px] leading-relaxed text-white/85 [text-shadow:0_2px_12px_rgba(7,15,24,0.8)]"
              style={{ animationDelay: "1250ms" }}
            >
              Small-group Nepal treks &amp; high-altitude expeditions led by our
              local Kathmandu team.
            </p>

            {/* Both CTAs: same height, same fixed width, same radius, same gap */}
            <div
              className="hero-d-fade pointer-events-auto mt-8 flex items-center gap-3.5"
              style={{ animationDelay: "1400ms" }}
            >
              <Link
                href="/contact"
                className="inline-flex h-12 w-[180px] items-center justify-center gap-2 rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] active:scale-[0.99] text-[14px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.45)] transition-[background-color,transform] duration-150 cursor-pointer ring-1 ring-white/20 whitespace-nowrap"
              >
                <span>Plan a trek</span>
              </Link>
              <Link
                href="/destinations/country/nepal"
                className="group inline-flex h-12 w-[180px] items-center justify-center gap-2 rounded-[8px] border border-white/50 bg-[#0b1720]/45 backdrop-blur-xs hover:bg-white/[0.16] hover:border-white/80 text-[14px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.35)] transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
              >
                <span>Explore treks</span>
                <ArrowRight className="h-4 w-4 stroke-[1.7] opacity-90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Sound button: same height + radius as the CTAs, sits on the same row */}
          <button
            type="button"
            onClick={toggleSound}
            style={{ animationDelay: "1550ms" }}
            aria-pressed={soundOn}
            aria-label={
              soundOn ? "Mute Himalayan ambient sound" : "Play Himalayan ambient sound"
            }
            className="hero-d-fade pointer-events-auto inline-flex h-12 min-w-[220px] shrink-0 items-center justify-center gap-2.5 rounded-[8px] border border-white/40 bg-[#0b1720]/45 backdrop-blur-xs hover:bg-white/[0.16] hover:border-white/80 px-5 text-[13px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.35)] transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
          >
            {soundOn ? (
              <>
                <span className="flex items-end gap-[2.5px] h-3" aria-hidden="true">
                  <span className="w-[2px] h-full rounded-full bg-[#9ad65c] animate-hero-eq-1" />
                  <span className="w-[2px] h-full rounded-full bg-[#9ad65c] animate-hero-eq-2" />
                  <span className="w-[2px] h-full rounded-full bg-[#9ad65c] animate-hero-eq-3" />
                </span>
                <span>Himalayan Sound</span>
                <Volume2 className="h-3.5 w-3.5 text-[#9ad65c]" />
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-white/75" />
                <span>Enable Himalayan Sound</span>
              </>
            )}
          </button>
        </div>

        {/* DESKTOP ONLY — Scroll cue, bottom center */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[28] hidden lg:flex justify-center">
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-white/65 [text-shadow:0_2px_8px_rgba(0,0,0,0.75)]">
            <span>Scroll to explore</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  );
}