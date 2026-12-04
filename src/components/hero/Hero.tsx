"use client";

import { ArrowRight, ChevronDown, Search, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

// Hero videos play in order and crossfade into each other, then loop back to the first
const HERO_VIDEOS = [
  "/videos/hero-ama-dablam.mp4",
  "/videos/hero_video.mp4",
];
// Seconds before the end of a video when the next one starts fading in
const CROSSFADE_LEAD = 1;

const EYEBROW_TEXT = "Kathmandu · Trekking & Expeditions";

// Scoped CSS for the hero intro sequence (word mask reveal + staggered fades)
const HERO_INTRO_CSS = `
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
    <span className={`block sm:whitespace-nowrap ${className}`}>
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

  const [activeVideo, setActiveVideo] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [heroInView, setHeroInView] = useState(true);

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

  // Pause hero video & sound whenever scrolled below the fold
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

  useEffect(() => {
    if (!soundOn || !audioRef.current) return;
    const audio = audioRef.current;
    if (!heroInView) {
      fadeAudioTo(0, true);
    } else {
      audio.play().catch(() => {});
      fadeAudioTo(0.35);
    }
  }, [heroInView, soundOn, fadeAudioTo]);

  useEffect(() => {
    if (!soundOn) return;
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
  }, [soundOn, heroInView, fadeAudioTo]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (fadeRafRef.current) {
        window.cancelAnimationFrame(fadeRafRef.current);
      }
      audio?.pause();
    };
  }, []);

  // Pause/resume active hero video based on viewport visibility & reduced motion
  useEffect(() => {
    const video = videoRefs.current[activeVideo];
    if (!video) return;
    if (
      !heroInView ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [heroInView, activeVideo]);

  const handleVideoTimeUpdate = (idx: number) => {
    if (idx !== activeVideo || transitioningRef.current) return;
    const v = videoRefs.current[idx];
    if (!v || !v.duration) return;
    if (v.duration - v.currentTime <= CROSSFADE_LEAD) {
      transitioningRef.current = true;
      const nextIdx = (idx + 1) % HERO_VIDEOS.length;
      const next = videoRefs.current[nextIdx];
      if (next) {
        next.currentTime = 0;
        next.play().catch(() => {});
      }
      setActiveVideo(nextIdx);
      window.setTimeout(() => {
        if (v !== videoRefs.current[nextIdx]) v.pause();
        transitioningRef.current = false;
      }, 1050);
    }
  };

  return (
    <section
      id="hero"
      aria-label="Explore Brothers Holidays Adventure — Himalayan Trekking in Nepal"
      ref={sectionRef}
      className="relative z-0 h-svh lg:h-screen min-h-[580px] bg-[#0a121c] text-white overflow-hidden"
    >
      <style>{HERO_INTRO_CSS}</style>

      {/* Full-Bleed Crossfading Himalayan Videos (Desktop & Mobile) */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[#0a121c]">
        {HERO_VIDEOS.map((src, idx) => (
          <video
            key={src}
            ref={(el) => {
              videoRefs.current[idx] = el;
            }}
            src={src}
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
        <audio
          ref={audioRef}
          src="/audio/himalayan_sound.mp3"
          loop
          preload="none"
        />

        {/* Subtle protective layer between video and text so copy stays crisp without hiding the peaks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[#071018]/25"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(7, 16, 24, 0.56) 0%, rgba(7, 16, 24, 0.16) 32%, rgba(7, 16, 24, 0.34) 68%, rgba(7, 16, 24, 0.72) 100%)",
          }}
        />
      </div>

      {/* Unified Centered Himalayan Stack (Desktop & Mobile) */}
      <div className="pointer-events-none relative z-[20] flex h-full flex-col items-center justify-center text-center px-5 sm:px-8 pt-12 pb-16 sm:pb-20">
        <div className="mb-3 sm:mb-3.5 flex items-center justify-center gap-2.5 sm:gap-3">
          <span
            className="hero-d-rule h-px w-6 sm:w-10 origin-right bg-[#a3cf75]/85"
            style={{ animationDelay: "100ms" }}
          />
          <span
            className="hero-d-eyebrow text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] sm:tracking-[0.24em] text-[#a3cf75] [text-shadow:0_2px_12px_rgba(7,15,24,0.85)]"
            style={{ animationDelay: "250ms" }}
          >
            {EYEBROW_TEXT}
          </span>
          <span
            className="hero-d-rule h-px w-6 sm:w-10 origin-left bg-[#a3cf75]/85"
            style={{ animationDelay: "100ms" }}
          />
        </div>

        {/* drop-shadow lives on the h1 so the word masks don't clip it */}
        <h1 className="font-serif font-bold uppercase tracking-[0.03em] leading-[1.02] select-none text-[clamp(2.25rem,8.8vw,4.45rem)] [filter:drop-shadow(0_8px_24px_rgba(7,15,24,0.75))]">
          <RevealLine text="Walk Above" className="text-white" startDelay={350} />
          <RevealLine
            text="The Himalayan Clouds"
            className="text-[#9ad65c]"
            startDelay={650}
          />
        </h1>

        <p
          className="hero-d-fade mt-3.5 sm:mt-4 max-w-[520px] text-[13.5px] sm:text-[15px] leading-relaxed text-white/90 [text-shadow:0_2px_12px_rgba(7,15,24,0.85)]"
          style={{ animationDelay: "1200ms" }}
        >
          Small-group Nepal treks &amp; high-altitude expeditions led by our
          local Kathmandu team.
        </p>

        {/* Compact Centered Search Bar (opens SearchModal) */}
        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("bha-open-search"))
          }
          style={{ animationDelay: "1320ms" }}
          aria-label="Search treks, places, or regions"
          className="hero-d-fade pointer-events-auto mt-5 sm:mt-6 flex h-11 w-full max-w-[490px] items-center justify-between gap-2.5 sm:gap-3 rounded-[8px] border border-white/30 bg-[#071018]/60 hover:bg-[#071018]/78 hover:border-white/50 backdrop-blur-xs pl-3.5 sm:pl-4 pr-1.5 text-left text-[13px] sm:text-[13.5px] text-white/85 shadow-[0_10px_28px_rgba(7,21,38,0.42)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Search className="h-4 w-4 text-[#9ad65c] shrink-0" />
            <span className="truncate">
              Search Everest, Annapurna, Manaslu, or days...
            </span>
          </span>
          <span className="rounded-[6px] bg-[#3f6e15] hover:bg-[#315710] px-3.5 sm:px-4 py-1.5 text-[12px] sm:text-[12.5px] font-medium text-white shrink-0 transition-colors">
            Search
          </span>
        </button>

        {/* Compact Centered CTA Row */}
        <div
          className="hero-d-fade pointer-events-auto mt-3.5 sm:mt-4 flex items-center justify-center gap-3 w-full max-w-[360px] sm:max-w-none"
          style={{ animationDelay: "1440ms" }}
        >
          <Link
            href="/contact"
            className="inline-flex h-10 flex-1 sm:flex-none sm:w-[160px] items-center justify-center gap-2 rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] active:scale-[0.99] text-[13px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.45)] transition-[background-color,transform] duration-150 cursor-pointer ring-1 ring-white/20 whitespace-nowrap"
          >
            <span>Plan a trek</span>
          </Link>
          <Link
            href="/destinations/country/nepal"
            className="group inline-flex h-10 flex-1 sm:flex-none sm:w-[160px] items-center justify-center gap-2 rounded-[8px] border border-white/50 bg-[#0b1720]/45 backdrop-blur-xs hover:bg-white/[0.16] hover:border-white/80 text-[13px] font-medium text-white shadow-[0_8px_24px_rgba(7,21,38,0.35)] transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
          >
            <span>Explore treks</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.7] opacity-90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      {/* Hero-Only Sound Button (Bottom Right on Desktop & Mobile) */}
      <button
        type="button"
        onClick={toggleSound}
        style={{ animationDelay: "1550ms" }}
        aria-pressed={soundOn}
        aria-label={
          soundOn ? "Mute Himalayan ambient sound" : "Play Himalayan ambient sound"
        }
        className="hero-d-fade pointer-events-auto absolute bottom-4 right-4 sm:bottom-6 sm:right-8 z-[25] inline-flex h-9 items-center justify-center gap-2 rounded-full border border-white/30 bg-[#0b1720]/55 backdrop-blur-xs hover:bg-white/[0.16] hover:border-white/70 px-3.5 text-[12px] font-medium text-white shadow-[0_6px_20px_rgba(7,21,38,0.35)] transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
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
            <span>Sound</span>
          </>
        )}
      </button>

      {/* Scroll cue, bottom center */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-[20] hidden sm:flex justify-center">
        <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-white/70 [text-shadow:0_2px_8px_rgba(0,0,0,0.75)]">
          <span>Scroll to explore</span>
          <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
