"use client";

import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { altitudeFor, heroState } from "./heroStore";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function canRunSmoothWebGL(isDesktop: boolean) {
  try {
    const c = document.createElement("canvas");
    const gl =
      (c.getContext("webgl2") as WebGL2RenderingContext | null) ||
      (c.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return false;

    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      const renderer = String(
        gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ""
      );
      if (
        /swiftshader|llvmpipe|software|microsoft basic render|mesa offscreen/i.test(
          renderer
        )
      ) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return false;
      }
    }

    gl.getExtension("WEBGL_lose_context")?.loseContext();

    if (!isDesktop) {
      const nav = navigator as Navigator & { deviceMemory?: number };
      if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 1.5) {
        return false;
      }
      if (
        typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 1
      ) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export function Hero() {

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const altRef = useRef<HTMLSpanElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const bgWrapRef = useRef<HTMLDivElement>(null);
  const bgScrimRef = useRef<HTMLDivElement>(null);
  const vignetteScrimRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const handoffVeilRef = useRef<HTMLDivElement>(null);
  const bottomScrimRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const telemetryRef = useRef<HTMLDivElement>(null);
  const sceneActiveRef = useRef(false);
  const perfFallbackRef = useRef(false);

  const [inView, setInView] = useState(true);
  const [scene, setScene] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [videoAllowed, setVideoAllowed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handlePerformanceDrop = useCallback(() => {
    perfFallbackRef.current = true;
    setScene(false);
    setSceneReady(false);
  }, []);

  useEffect(() => {
    sceneActiveRef.current = scene;
  }, [scene]);

  useEffect(() => {
    heroState.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let idleHandle = 0;
    let timerHandle = 0;
    let sceneScheduled = false;
    let gestureAttached = false;

    const activateOnGesture = () => {
      cancelDeferredScene();
      setScene(true);
    };

    const detachGestureListeners = () => {
      if (!gestureAttached) return;
      gestureAttached = false;
      window.removeEventListener("touchstart", activateOnGesture);
      window.removeEventListener("wheel", activateOnGesture);
    };

    const cancelDeferredScene = () => {
      detachGestureListeners();
      if (idleHandle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
        idleHandle = 0;
      }
      if (timerHandle) {
        window.clearTimeout(timerHandle);
        timerHandle = 0;
      }
    };

    const checkViewport = (immediateScene = false) => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isBot =
        /bot|crawl|spider|lighthouse|pagespeed|gtmetrix|headless/i.test(
          navigator.userAgent
        );
      const isDesktop = window.innerWidth >= 1024;
      const compactNow = !isDesktop;
      setIsCompact(compactNow);
      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      };
      const saveData = Boolean(nav.connection?.saveData);
      const slowNet =
        nav.connection?.effectiveType === "slow-2g" ||
        nav.connection?.effectiveType === "2g";
      if (perfFallbackRef.current || isBot || slowNet) {
        cancelDeferredScene();
        sceneScheduled = false;
        setScene(false);
        setVideoAllowed(false);
        return;
      }
      const webglAvailable =
        !reduced && !saveData && canRunSmoothWebGL(isDesktop);
      setVideoAllowed(isDesktop && !reduced && !saveData && !webglAvailable);

      if (!webglAvailable) {
        cancelDeferredScene();
        sceneScheduled = false;
        setScene(false);
        return;
      }

      if (immediateScene || sceneScheduled) {
        cancelDeferredScene();
        setScene(true);
        return;
      }

      sceneScheduled = true;
      let loaderActive = false;
      try {
        loaderActive =
          isDesktop &&
          window.location.pathname === "/" &&
          sessionStorage.getItem("bha_intro_seen") !== "1";
      } catch {
        loaderActive = false;
      }
      const delay = loaderActive ? 800 : isDesktop ? 350 : 180;
      if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(
          () => {
            idleHandle = 0;
            detachGestureListeners();
            setScene(true);
          },
          { timeout: delay }
        );
      } else {
        timerHandle = window.setTimeout(() => {
          timerHandle = 0;
          detachGestureListeners();
          setScene(true);
        }, delay);
      }

      if (!gestureAttached) {
        gestureAttached = true;
        window.addEventListener("touchstart", activateOnGesture, {
          passive: true,
          once: true,
        });
        window.addEventListener("wheel", activateOnGesture, {
          passive: true,
          once: true,
        });
      }
    };

    checkViewport(false);

    const el = sectionRef.current;
    if (!el) return cancelDeferredScene;

    let raf = 0;
    let running = false;
    let lastFrameTime = performance.now();
    let lastWidth = window.innerWidth;
    let cachedTotal = 0;
    let cachedMaxSticky = 0;
    let cachedHandoffStart = 0;
    let cachedOffsetTop = 0;
    let cachedViewportH = window.innerHeight;
    let isDesktopViewport = window.innerWidth >= 1024;
    const sm = { x: 0, y: 0, p: 0, h: 0 };
    let lastDrawnP = -1;
    let lastAlt = -1;

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smoothstep = (t: number) => t * t * (3 - 2 * t);

    const applyVisuals = (mx: number, my: number, p: number, h: number) => {
      const he = smoothstep(clamp01(h));

      // Keep desktop vista pushing forward into sunlit clouds; on mobile avoid CSS
      // scaling a live WebGL canvas container (prevents full-screen compositor thrashing).
      if (stageRef.current) {
        if (!isDesktopViewport || heroState.reducedMotion || he <= 0.002) {
          stageRef.current.style.transform = "translate3d(0px, 0px, 0) scale(1)";
          stageRef.current.style.willChange = "auto";
        } else {
          const pushScale = 1 + he * 0.065;
          stageRef.current.style.willChange = "transform";
          stageRef.current.style.transform = `translate3d(0px, 0px, 0) scale(${pushScale.toFixed(4)})`;
        }
      }

      // Luminous sunlit Himalayan cloud bloom: envelopes the peaks seamlessly into
      // pure daylight white right before Explore Nepal Adventures materializes.
      if (handoffVeilRef.current) {
        const mistT = smoothstep(clamp01((h - 0.05) / 0.48));
        if (mistT <= 0.002) {
          handoffVeilRef.current.style.opacity = "0";
          handoffVeilRef.current.style.visibility = "hidden";
          handoffVeilRef.current.style.willChange = "auto";
        } else {
          handoffVeilRef.current.style.visibility = "visible";
          handoffVeilRef.current.style.willChange = "opacity";
          handoffVeilRef.current.style.opacity = mistT.toFixed(4);
        }
      }

      // Post-bridge brand showcase: appears right after bursting through the bridge
      // railing/prayer-flag gap, then dissolves cleanly BEFORE the sunlit cloud bloom.
      if (brandRef.current) {
        const enter = smoothstep(clamp01((p - 0.54) / 0.14));
        const exitByProgress = 1 - smoothstep(clamp01((p - 0.72) / 0.14));
        const exitByHandoff = 1 - smoothstep(clamp01((h - 0.02) / 0.18));
        const exit = Math.min(exitByProgress, exitByHandoff);
        const brandOpacity = enter * exit;
        const hidden = brandOpacity <= 0.005;
        brandRef.current.style.opacity = brandOpacity.toFixed(4);
        brandRef.current.style.visibility = hidden ? "hidden" : "visible";
        brandRef.current.style.willChange = hidden
          ? "auto"
          : "transform, opacity";
        if (!hidden) {
          const liftY =
            (1 - enter) * (isDesktopViewport ? 18 : 14) -
            (1 - exit) * (isDesktopViewport ? 32 : 24);
          const scale = 0.96 + enter * 0.04 + (1 - exit) * 0.04;
          brandRef.current.style.transform = `translate3d(0px, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        }
      }

      const zCurve = smoothstep(p);
      const scrimFade = clamp01(p / 0.45);

      if (bgWrapRef.current) {
        if (!isDesktopViewport && sceneActiveRef.current) {
          if (bgWrapRef.current.style.willChange !== "auto") {
            bgWrapRef.current.style.willChange = "auto";
          }
        } else {
          const scale = 1.02 + zCurve * (isDesktopViewport ? 0.36 : 0.3);
          const txPx = isDesktopViewport ? mx * -10 : 0;
          const tyPx =
            zCurve * cachedViewportH * 0.03 + (isDesktopViewport ? my * 7 : 0);
          const animatingBg = p > 0.002 && p < 0.998;
          bgWrapRef.current.style.willChange = animatingBg ? "transform" : "auto";
          bgWrapRef.current.style.transform = `translate3d(${txPx.toFixed(2)}px, ${tyPx.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        }
      }
      if (bgScrimRef.current && !sceneActiveRef.current) {
        bgScrimRef.current.style.opacity = (0.88 - scrimFade * 0.76).toFixed(4);
      }
      if (vignetteScrimRef.current) {
        vignetteScrimRef.current.style.opacity = (1 - scrimFade * 0.85).toFixed(4);
      }
      if (bottomScrimRef.current) {
        const op = clamp01(1 - p * 1.45);
        bottomScrimRef.current.style.opacity = op.toFixed(4);
        bottomScrimRef.current.style.visibility =
          op <= 0.005 ? "hidden" : "visible";
      }
      if (heroTextRef.current) {
        const textOpacity = clamp01(1 - p * 3);
        const hidden = textOpacity <= 0.005;
        heroTextRef.current.style.opacity = textOpacity.toFixed(4);
        heroTextRef.current.style.visibility = hidden ? "hidden" : "visible";
        heroTextRef.current.style.willChange = hidden ? "auto" : "transform";
        if (!hidden) {
          const textTx = isDesktopViewport ? mx * 5 : 0;
          heroTextRef.current.style.transform = `translate3d(${textTx.toFixed(2)}px, ${(p * -0.2 * cachedViewportH).toFixed(2)}px, 0)`;
        }
      }
      if (telemetryRef.current) {
        const op = clamp01(1 - p * 1.45);
        telemetryRef.current.style.opacity = op.toFixed(4);
        telemetryRef.current.style.visibility =
          op <= 0.005 ? "hidden" : "visible";
      }
    };

    const tick = (now: number) => {
      if (!heroState.inView) {
        running = false;
        raf = 0;
        return;
      }

      const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0.001), 0.05);
      lastFrameTime = now;
      const alphaM = 1 - Math.exp(-7 * dt);
      const alphaP = isDesktopViewport
        ? 1 - Math.exp(-16 * dt)
        : 1 - Math.exp(-13 * dt);
      const alphaH = isDesktopViewport
        ? 1 - Math.exp(-18 * dt)
        : 1 - Math.exp(-16 * dt);

      const dmx = heroState.mouseX - sm.x;
      const dmy = heroState.mouseY - sm.y;
      const dp = heroState.progress - sm.p;
      const dh = heroState.handoff - sm.h;

      sm.x += dmx * alphaM;
      sm.y += dmy * alphaM;
      sm.p += dp * alphaP;
      sm.h += dh * alphaH;

      applyVisuals(sm.x, sm.y, sm.p, sm.h);

      if (Math.abs(sm.p - lastDrawnP) > 0.0005) {
        lastDrawnP = sm.p;
        if (altRef.current) {
          const rawAlt = altitudeFor(sm.p);
          const step = isDesktopViewport ? 10 : 50;
          const nextAlt =
            sm.p > 0 && sm.p < 0.99
              ? Math.round(rawAlt / step) * step
              : rawAlt;
          if (nextAlt !== lastAlt) {
            lastAlt = nextAlt;
            altRef.current.textContent = nextAlt.toLocaleString("en-US");
          }
        }
        if (meterRef.current) {
          meterRef.current.style.transform = `scaleX(${(0.08 + sm.p * 0.92).toFixed(4)})`;
        }
      }

      const settled =
        Math.abs(dmx) < 0.0003 &&
        Math.abs(dmy) < 0.0003 &&
        Math.abs(dp) < 0.0002 &&
        Math.abs(dh) < 0.0002;

      if (settled) {
        running = false;
        raf = 0;
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!running && heroState.inView) {
        running = true;
        lastFrameTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const updateScrollTargets = (top: number) => {
      heroState.progress = clamp01(cachedTotal > 0 ? top / cachedTotal : 0);
      const handoffRange = cachedMaxSticky - cachedHandoffStart;
      heroState.handoff =
        handoffRange > 0
          ? clamp01((top - cachedHandoffStart) / handoffRange)
          : 0;
    };

    const syncMetrics = () => {
      isDesktopViewport = window.innerWidth >= 1024;
      cachedViewportH = window.innerHeight;
      cachedMaxSticky = Math.max(0, el.offsetHeight - cachedViewportH);
      const flightScroll = cachedViewportH * (isDesktopViewport ? 1.1 : 0.78);
      cachedTotal = Math.min(cachedMaxSticky, flightScroll);
      cachedHandoffStart = Math.max(0, cachedMaxSticky - cachedViewportH);
      cachedOffsetTop = el.offsetTop;
      const top = window.scrollY - cachedOffsetTop;
      updateScrollTargets(top);
      heroState.lastActivityAt = performance.now();
      applyVisuals(sm.x, sm.y, sm.p, sm.h);
      wake();
    };

    const onScroll = () => {
      const top = window.scrollY - cachedOffsetTop;
      updateScrollTargets(top);
      heroState.lastActivityAt = performance.now();
      wake();
    };

    const onTouchMove = () => {
      heroState.lastActivityAt = performance.now();
    };

    const onMove = (e: PointerEvent) => {
      if (!isDesktopViewport || e.pointerType === "touch") return;
      heroState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      heroState.mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
      heroState.lastActivityAt = performance.now();
      wake();
    };

    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth;
      lastWidth = window.innerWidth;
      // Ignore mobile browser URL-bar show/hide height-only resizes mid-scroll
      if (!widthChanged && window.innerWidth < 1024) return;
      syncMetrics();
      if (widthChanged) {
        checkViewport(true);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        heroState.inView = visible;
        setInView(visible);
        if (visible) {
          heroState.lastActivityAt = performance.now();
          wake();
        }
      },
      { rootMargin: "0px" }
    );
    observer.observe(el);

    syncMetrics();
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", onResize);
    if (!isCoarsePointer) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      cancelDeferredScene();
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      if (!isCoarsePointer) {
        window.removeEventListener("pointermove", onMove);
      }
    };
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoAllowed) return;
    if (inView) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [inView, videoAllowed]);

  return (
    <section
      id="hero"
      aria-label="Himalayan Trekking and Mountaineering in Nepal"
      ref={sectionRef}
      className="relative z-0 h-[265svh] lg:h-[275vh] bg-[#081318] text-white"
    >
      <div
        id="top"
        className="sticky top-0 h-svh w-full overflow-hidden [contain:layout_paint]"
      >
        {/* Depth-receding Himalayan Stage (poster/video + live 3D peaks + legibility scrims) */}
        <div
          ref={stageRef}
          className="absolute inset-0 origin-[50%_38%]"
          style={{ transform: "translate3d(0px, 0px, 0) scale(1)" }}
        >
          {/* 1 — Crisp High-Priority Himalayan Mountains Focused on the Twin-Peak Saddle Gap */}
          <div
            ref={bgWrapRef}
            className="absolute inset-0"
            style={{
              transform: "translate3d(0px, 0px, 0) scale(1.02)",
              transformOrigin: "49.5% 27%",
            }}
          >
            <Image
              src="/images/himalaya-poster.jpg"
              alt="High Himalayan peaks under early light in Nepal"
              fill
              priority
              fetchPriority="high"
              quality={80}
              sizes="100vw"
              className="object-cover object-[49.5%_27%]"
            />
            {videoAllowed && (
              <video
                ref={videoRef}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  videoReady ? "opacity-100" : "opacity-0"
                }`}
                src="/videos/himalaya-flight.mp4"
                preload="none"
                autoPlay
                muted
                loop
                playsInline
                onCanPlay={() => setVideoReady(true)}
                aria-hidden="true"
              />
            )}
          </div>

          {/* Consolidated background gradient + bottom-left scrim behind 3D scene */}
          <div
            ref={bgScrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              opacity: 0.9,
              backgroundImage:
                "radial-gradient(ellipse 64% 58% at 22% 72%, rgba(6, 13, 20, 0.82) 0%, rgba(6, 13, 20, 0.42) 48%, transparent 78%), linear-gradient(to bottom, rgba(8, 19, 24, 0.72), rgba(8, 19, 24, 0.16) 50%, rgba(8, 19, 24, 0.86))",
            }}
          />

          {/* 3 — Live 3D Himalayan Range & Cloud Sea (pauses when scrolled out of view) */}
          {scene && (
            <div
              data-scene
              className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                sceneReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <HeroScene
                active={inView}
                compact={isCompact}
                onReady={handleSceneReady}
                onPerformanceDrop={handlePerformanceDrop}
              />
            </div>
          )}

          {/* Consolidated Legibility Vignette + Localized Editorial Scrim Above 3D Scene */}
          <div
            ref={vignetteScrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5]"
            style={{
              opacity: 1,
              backgroundImage:
                "radial-gradient(ellipse 66% 58% at 21% 74%, rgba(6, 13, 20, 0.82) 0%, rgba(6, 13, 20, 0.46) 50%, transparent 80%), radial-gradient(ellipse at center, transparent 48%, rgba(8, 19, 24, 0.58) 100%)",
            }}
          />
          <div
            ref={bottomScrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-[5] bg-gradient-to-t from-[#081318]/65 via-[#081318]/25 to-transparent"
            style={{ opacity: 1 }}
          />
        </div>

        {/* 4 — Foreground Editorial Interface */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-5 sm:px-8 md:px-12 pb-[72px] sm:pb-24 lg:pb-[14vh]">
          <div
            ref={heroTextRef}
            className="pointer-events-auto mx-auto w-full max-w-[1440px]"
            style={{
              transform: "translate3d(0px, 0px, 0)",
              opacity: 1,
            }}
          >
            <div className="max-w-2xl">
              {/* Single semantic H1 per page for strong SEO & crisp hierarchy */}
              <h1
                className="animate-rise font-serif text-[clamp(2rem,8.4vw,3.25rem)] sm:text-5xl lg:text-[62px] font-medium leading-[1.06] tracking-[-0.02em] text-white [text-shadow:0_4px_26px_rgba(0,0,0,0.78)]"
                style={{ animationDelay: "0.08s" }}
              >
                Walk the high passes
                <br />
                of the Himalayas
              </h1>

              <div
                className="animate-rise mt-5 sm:mt-6 grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full max-w-md sm:max-w-[372px]"
                style={{ animationDelay: "0.14s" }}
              >
                <Link
                  href="/contact"
                  className="inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] active:scale-[0.99] px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium text-white transition-[background-color,transform] duration-150 cursor-pointer ring-1 ring-white/15 whitespace-nowrap"
                >
                  <span>Plan a trek</span>
                </Link>
                <Link
                  href="/destinations/country/nepal"
                  className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-white/45 bg-black/35 lg:bg-black/25 lg:backdrop-blur-xs hover:bg-white/[0.16] hover:border-white/75 px-4 sm:px-5 text-[13.5px] sm:text-[14px] font-medium text-white transition-[background-color,border-color] duration-150 cursor-pointer whitespace-nowrap"
                >
                  <span>Explore treks</span>
                  <ArrowRight className="h-4 w-4 stroke-[1.6] opacity-90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </div>

              <ul
                className="animate-rise mt-4 sm:mt-5 hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-x-2.5 text-[11.5px] sm:text-[13px] font-medium text-white/85 [text-shadow:0_2px_10px_rgba(0,0,0,0.88)]"
                style={{ animationDelay: "0.26s" }}
              >
                <li className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8bc34a]" />
                  <span>TAAN &amp; NMA Registered</span>
                </li>
                <li className="hidden sm:inline text-white/45" aria-hidden="true">
                  ·
                </li>
                <li className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8bc34a] sm:hidden" />
                  <span>100% Local Sherpa Guides</span>
                </li>
                <li className="hidden sm:inline text-white/45" aria-hidden="true">
                  ·
                </li>
                <li className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8bc34a] sm:hidden" />
                  <span>Small-Group &amp; Private</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 4A — Post-Bridge Cloud Brand Showcase (Logo + Name Visible Across Mobile & Desktop) */}
        <div
          ref={brandRef}
          className="pointer-events-none absolute inset-0 z-[16] flex flex-col items-center justify-center px-6 pb-16 sm:pb-24 text-center select-none"
          style={{
            opacity: 0,
            visibility: "hidden",
            transform: "translate3d(0px, 18px, 0) scale(0.95)",
          }}
        >
          <div className="relative mb-3 h-20 w-20 sm:h-28 sm:w-28 md:h-32 md:w-32">
            <Image
              src="/images/brothers_logo_navbar.png"
              alt="Brothers Holidays Adventure Logo"
              fill
              sizes="(max-width: 768px) 112px, 128px"
              className="object-contain"
            />
          </div>
          <p
            className="font-display text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold uppercase tracking-[0.12em] text-white"
            style={{
              textShadow:
                "0 8px 32px rgba(7,21,38,0.88), 0 2px 10px rgba(7,21,38,0.92)",
            }}
          >
            Brothers Holidays Adventure
          </p>
          <div className="mt-2.5 flex items-center gap-3">
            <span className="h-px w-5 sm:w-16 shrink-0 bg-gradient-to-r from-transparent to-[#a3cf75]" />
            <p
              className="text-[10px] sm:text-sm font-sans uppercase tracking-[0.18em] sm:tracking-[0.3em] text-[#a3cf75] font-medium"
              style={{ textShadow: "0 2px 10px rgba(7,21,38,0.85)" }}
            >
              Himalayan Expeditions &amp; High Passes · Nepal
            </p>
            <span className="h-px w-5 sm:w-16 shrink-0 bg-gradient-to-l from-transparent to-[#a3cf75]" />
          </div>
        </div>

        {/* 4B — Luminous Sunlit Himalayan Cloud Bloom into Homepage */}
        <div
          ref={handoffVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[18]"
          style={{
            opacity: 0,
            visibility: "hidden",
            background:
              "radial-gradient(ellipse 110% 85% at 50% 60%, #ffffff 0%, #f8fbff 55%, #ffffff 100%)",
          }}
        />

        {/* Bottom altitude & coordinates telemetry bar */}
        <div
          ref={telemetryRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-5 sm:pb-6 md:px-12"
          style={{ opacity: 1 }}
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-white/15 pt-3.5 text-[10px] uppercase tracking-[0.2em] text-white/70">
            <div className="hidden md:block" aria-hidden="true" />

            <div className="flex items-center justify-center gap-4 sm:gap-5 tabular-nums [contain:layout_style]">
              <span>Elevation</span>
              <span className="relative block h-px w-24 sm:w-36 bg-white/20">
                <span
                  ref={meterRef}
                  className="absolute inset-0 origin-left bg-[#8bc34a]"
                  style={{ transform: "scaleX(0.08)" }}
                />
              </span>
              <span className="font-serif text-base normal-case tracking-normal text-white">
                <span ref={altRef}>4,410</span> m
              </span>
            </div>

            <div className="hidden md:flex flex-col items-end text-right tabular-nums text-[10px] pr-16 lg:pr-20">
              <span className="block text-white/80">27°59′N · 86°55′E</span>
              <span className="mt-0.5 block text-white/50">
                Prime Seasons · Mar–May · Sep–Nov
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
