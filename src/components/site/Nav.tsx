"use client";

import {
  ArrowLeftRight,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Menu,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { SearchModal } from "@/components/site/SearchModal";
import { CATEGORIES, REGIONS } from "@/data/trips";
import { useCompareTripSlugs } from "@/lib/trip-client-store";
import type {
  DestinationRegionDTO,
  DestinationTaxonomyDTO,
  NavTripDTO,
  TripCategoryDTO,
} from "@/lib/types";

type ActiveDesktopMenu =
  | "destinations"
  | "treks"
  | "activities"
  | "guides"
  | "company"
  | null;
type MobileSection =
  | "destinations"
  | "treks"
  | "activities"
  | "guides"
  | "company"
  | null;

const PRIORITY_TREK_ORDER: readonly string[] = [
  "everest-base-camp-trek",
  "annapurna-base-camp-trek",
  "annapurna-circuit-trek",
  "manaslu-circuit-trek",
  "upper-mustang-trek",
  "mardi-himal-trek",
  "ghorepani-poon-hill-trek",
  "langtang-valley-trek",
  "gokyo-valley-trek",
  "everest-three-high-passes-trek",
  "everest-base-camp-via-gokyo-trek",
  "tilicho-lake-trek",
  "tsum-valley-trek",
  "kanchenjunga-base-camp-trek",
  "everest-view-trek",
];

const PRIORITY_TREK_INDEX = new Map(
  PRIORITY_TREK_ORDER.map((slug, idx) => [slug, idx])
);

const FALLBACK_CATEGORIES: TripCategoryDTO[] = CATEGORIES.map((c, i) => ({
  id: c.id,
  slug: c.id,
  name: c.label,
  blurb: c.blurb,
  heroImage: c.image,
  groupByRegion: c.id === "trekking",
  sortOrder: i + 1,
  isActive: true,
}));

const FALLBACK_REGIONS: DestinationRegionDTO[] = REGIONS.map((r, i) => ({
  id: r.id,
  slug: r.id,
  name: r.label,
  countryId: "nepal",
  countrySlug: "nepal",
  blurb: "",
  heroImage: r.image,
  sortOrder: i + 1,
  isActive: true,
}));

const DESTINATION_COUNTRY_DESCS: Record<string, string> = {
  nepal: "Everest, Annapurna, Manaslu, Langtang & Mustang",
  tibet: "Lhasa, Everest North Base Camp & Mount Kailash",
  bhutan: "Paro, Thimphu, Punakha & Tiger's Nest",
};

const DEFAULT_DESTINATION_COUNTRIES = [
  { slug: "nepal", name: "Nepal" },
  { slug: "tibet", name: "Tibet" },
  { slug: "bhutan", name: "Bhutan" },
];
const COMPANY_SUB_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Our Team", href: "/our-team" },
  { label: "Our Vision", href: "/our-vision" },
  { label: "Legal Documents", href: "/legal-documents" },
  { label: "Photo Gallery", href: "/gallery" },
  { label: "Why Brothers Holidays", href: "/why-brothers-holidays" },
  { label: "Responsible Travel", href: "/responsible-travel" },
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
  { label: "Payment Procedure & Details", href: "/payment-procedure" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

const GUIDE_SUB_LINKS = [
  {
    label: "All Travel Guides",
    href: "/guides",
    desc: "Destination notes, altitude prep and trail advisories",
  },
  {
    label: "Field Journal & Blog",
    href: "/journal",
    desc: "Dispatches from Khumbu, Manaslu and Dolpo",
  },
  {
    label: "Himalayan Trekking Routes",
    href: "/treks",
    desc: "Classic and high-pass trail directory",
  },
  {
    label: "Risk-Free Booking Policy",
    href: "/booking-policy",
    desc: "Flexible dates, low deposit and weather protection",
  },
];

export function BrothersMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M1 23 L14 6 L20 13 L27 3 L39 23"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24 7.5 L27 3 L30 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        opacity="0.75"
      />
    </svg>
  );
}
export const KharkaMark = BrothersMark;

export function Nav({
  navTrips,
  taxonomy,
  contactPhone = "+977-1-4700000",
}: {
  navTrips?: NavTripDTO[];
  taxonomy?: DestinationTaxonomyDTO;
  contactPhone?: string;
}) {
  const categories =
    taxonomy && taxonomy.categories.length > 0
      ? taxonomy.categories
      : FALLBACK_CATEGORIES;
  const regions = taxonomy ? taxonomy.regions : FALLBACK_REGIONS;
  const nepalRegions = useMemo(
    () => regions.filter((r) => r.countrySlug === "nepal"),
    [regions]
  );
  const otherCountries = useMemo(
    () =>
      (taxonomy?.countries ?? []).filter(
        (c) => c.slug !== "nepal" && c.isActive !== false
      ),
    [taxonomy]
  );
  const destinationCountries = useMemo(() => {
    const activeFromDb = (taxonomy?.countries ?? []).filter(
      (c) => c.isActive !== false
    );
    const bySlug = new Map(activeFromDb.map((c) => [c.slug, c]));
    const ordered: { slug: string; name: string; desc: string }[] = [];
    for (const def of DEFAULT_DESTINATION_COUNTRIES) {
      const dbMatch = bySlug.get(def.slug);
      ordered.push({
        slug: def.slug,
        name: dbMatch?.name ?? def.name,
        desc:
          dbMatch?.blurb?.trim() ||
          DESTINATION_COUNTRY_DESCS[def.slug] ||
          `Guided treks & tours in ${dbMatch?.name ?? def.name}`,
      });
      bySlug.delete(def.slug);
    }
    for (const extra of bySlug.values()) {
      ordered.push({
        slug: extra.slug,
        name: extra.name,
        desc:
          extra.blurb?.trim() ||
          `Guided treks & adventure tours in ${extra.name}`,
      });
    }
    return ordered;
  }, [taxonomy]);

  const tripsSource = useMemo<NavTripDTO[]>(() => {
    if (navTrips && navTrips.length > 0) return navTrips;
    return [];
  }, [navTrips]);

  const nepalTreks = useMemo(() => {
    const filtered = tripsSource.filter(
      (t) =>
        t.country === "nepal" &&
        (t.categories.includes("trekking") ||
          t.categories.includes("short-trek"))
    );
    return [...filtered].sort((a, b) => {
      const rankA = PRIORITY_TREK_INDEX.get(a.slug);
      const rankB = PRIORITY_TREK_INDEX.get(b.slug);
      if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [tripsSource]);

  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<ActiveDesktopMenu>(null);
  const [selectedTrekRegion, setSelectedTrekRegion] =
    useState<string>("popular");
  const [selectedActivitySlug, setSelectedActivitySlug] = useState<
    string | null
  >(null);
  const [hoveredTrip, setHoveredTrip] = useState<NavTripDTO | null>(null);
  const [mobileSection, setMobileSection] = useState<MobileSection>("treks");
  const [mobileRegionSlug, setMobileRegionSlug] = useState<string | null>(
    "everest"
  );
  const [scrolled, setScrolled] = useState(false);
  const [heroGlass, setHeroGlass] = useState(false);
  const [hideForTripSubnav, setHideForTripSubnav] = useState(false);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const maxScrollRef = useRef(0);
  const viewportHRef = useRef(900);
  const heroSheetTopRef = useRef<number | null>(null);
  const tripSentinelTopRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const forceShowMainNavRef = useRef(false);
  const closeTimer = useRef<number | null>(null);

  const pathname = usePathname();
  const compareSlugs = useCompareTripSlugs();
  const isCompareActive = pathname === "/compare";
  const hasDarkHero =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/our-team" ||
    pathname === "/gallery" ||
    pathname === "/our-vision" ||
    pathname === "/legal-documents" ||
    pathname === "/why-brothers-holidays" ||
    pathname === "/responsible-travel" ||
    pathname === "/terms-and-conditions" ||
    pathname === "/payment-procedure" ||
    pathname === "/privacy-policy" ||
    pathname === "/destinations" ||
    pathname.startsWith("/destinations/country/") ||
    pathname.startsWith("/destinations/category/") ||
    pathname.startsWith("/destinations/region/");
  const isTripDetailPage =
    pathname.startsWith("/destinations/") &&
    !pathname.startsWith("/destinations/country/") &&
    !pathname.startsWith("/destinations/category/") &&
    !pathname.startsWith("/destinations/region/");
  const isSolid = !hasDarkHero || scrolled || activeMenu !== null || open;
  const isHiddenForSubnav =
    isTripDetailPage && hideForTripSubnav && activeMenu === null && !open;

  const openMenu = (menu: ActiveDesktopMenu) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(menu);
  };

  const scheduleCloseMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActiveMenu(null), 180);
  };

  const closeAllMenus = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(null);
    setOpen(false);
  };

  useEffect(() => {
    let raf = 0;

    const measureMaxScroll = () => {
      viewportHRef.current = window.innerHeight;
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (pathname === "/") {
        const sheet = document.getElementById("hero-handoff-sheet");
        heroSheetTopRef.current = sheet
          ? sheet.getBoundingClientRect().top + window.scrollY
          : null;
      } else {
        heroSheetTopRef.current = null;
      }
      if (isTripDetailPage) {
        const sentinel = document.getElementById("trip-subnav-sentinel");
        tripSentinelTopRef.current = sentinel
          ? sentinel.getBoundingClientRect().top + window.scrollY
          : null;
      } else {
        tripSentinelTopRef.current = null;
      }
    };

    const updateBar = () => {
      const y = window.scrollY;
      if (pathname === "/") {
        const sheetTop = heroSheetTopRef.current;
        const nextSolid =
          sheetTop !== null ? sheetTop - y <= 84 : y > 40;
        setScrolled((prev) => (prev === nextSolid ? prev : nextSolid));
        setHeroGlass((prev) => (prev ? false : prev));
      } else {
        const next = y > 40;
        setScrolled((prev) => (prev === next ? prev : next));
        setHeroGlass((prev) => (prev ? false : prev));
      }
      if (isTripDetailPage) {
        const sentinelTop = tripSentinelTopRef.current;
        const pastSentinel =
          sentinelTop !== null ? sentinelTop - y <= 76 : y > 420;
        const delta = y - lastScrollYRef.current;
        lastScrollYRef.current = y;

        if (!pastSentinel) {
          forceShowMainNavRef.current = false;
          setHideForTripSubnav(false);
        } else if (delta < -10) {
          forceShowMainNavRef.current = true;
          setHideForTripSubnav(false);
        } else if (delta > 8) {
          forceShowMainNavRef.current = false;
          setHideForTripSubnav(true);
        } else {
          setHideForTripSubnav(!forceShowMainNavRef.current);
        }
      } else {
        forceShowMainNavRef.current = false;
        setHideForTripSubnav(false);
      }
      const max = maxScrollRef.current;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onRevealMainNav = () => {
      forceShowMainNavRef.current = true;
      setHideForTripSubnav(false);
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        updateBar();
      });
    };

    const onResize = () => {
      measureMaxScroll();
      updateBar();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setOpen(false);
        setSearchOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setActiveMenu(null);
        setOpen(false);
        setSearchOpen((prev) => !prev);
      }
    };

    const onOpenSearch = () => {
      setActiveMenu(null);
      setOpen(false);
      setSearchOpen(true);
    };

    lastScrollYRef.current = window.scrollY;
    measureMaxScroll();
    updateBar();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measureMaxScroll();
            updateBar();
          })
        : null;
    ro?.observe(document.body);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("bha-reveal-main-nav", onRevealMainNav);
    window.addEventListener("bha-open-search", onOpenSearch);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("bha-reveal-main-nav", onRevealMainNav);
      window.removeEventListener("bha-open-search", onOpenSearch);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [isTripDetailPage, pathname]);

  useEffect(() => {
    const syncOffsets = () => {
      const navHeight = headerRef.current?.offsetHeight || 72;
      const topOffset = isTripDetailPage && !isHiddenForSubnav ? navHeight : 0;
      document.documentElement.style.setProperty(
        "--bha-subnav-top",
        `${topOffset}px`
      );
      window.dispatchEvent(
        new CustomEvent("bha-trip-nav-state", {
          detail: {
            mainNavHidden: isHiddenForSubnav,
            navHeight: topOffset,
          },
        })
      );
    };

    syncOffsets();
    window.addEventListener("resize", syncOffsets, { passive: true });
    return () => {
      window.removeEventListener("resize", syncOffsets);
      document.documentElement.style.setProperty("--bha-subnav-top", "0px");
    };
  }, [isTripDetailPage, isHiddenForSubnav]);

  useEffect(() => {
    let activeFetch = true;
    const checkSession = () => {
      fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            data: {
              authenticated?: boolean;
              customer?: { fullName?: string } | null;
            } | null
          ) => {
            if (!activeFetch) return;
            if (data?.authenticated && data.customer?.fullName) {
              setCustomerName(
                data.customer.fullName.trim().split(/\s+/)[0] || "Account"
              );
            } else {
              setCustomerName(null);
            }
          }
        )
        .catch(() => {
          if (activeFetch) setCustomerName(null);
        });
    };
    checkSession();
    window.addEventListener("bha-auth-changed", checkSession);
    return () => {
      activeFetch = false;
      window.removeEventListener("bha-auth-changed", checkSession);
    };
  }, []);

  const activeRegion =
    selectedTrekRegion === "popular"
      ? null
      : nepalRegions.find((r) => r.slug === selectedTrekRegion) ?? null;

  const displayedTreks = useMemo(() => {
    if (!activeRegion) {
      return nepalTreks.slice(0, 12);
    }
    return nepalTreks.filter((t) => t.region === activeRegion.slug);
  }, [activeRegion, nepalTreks]);

  const previewTrip = hoveredTrip ?? displayedTreks[0] ?? nepalTreks[0] ?? null;

  const activeActivity =
    categories.find((c) => c.slug === selectedActivitySlug) ?? categories[0];
  const activityTrips = useMemo(() => {
    if (!activeActivity) return [];
    return tripsSource.filter((t) =>
      t.categories.includes(activeActivity.slug)
    );
  }, [activeActivity, tripsSource]);

  const triggerBtnClass = (isOpen: boolean, isRouteActive = false) =>
    `inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-2 text-[14px] font-medium whitespace-nowrap transition-[background-color,color] duration-150 cursor-pointer ${
      isOpen
        ? "bg-[#f4f2ec] text-[#3f6e15]"
        : isRouteActive
        ? isSolid
          ? "text-[#3f6e15] bg-[#3f6e15]/[0.07]"
          : "text-white bg-white/15"
        : isSolid
        ? "text-[#1f2937] hover:bg-[#f6f4ef] hover:text-[#111827]"
        : "text-white/92 hover:bg-white/12 hover:text-white"
    }`;

  const isDestinationsActive =
    pathname === "/destinations" ||
    pathname.startsWith("/destinations/country/");
  const isTreksActive =
    (pathname.startsWith("/destinations") && !isDestinationsActive) ||
    pathname.startsWith("/treks");
  const isGuidesActive =
    pathname.startsWith("/guides") ||
    pathname.startsWith("/journal") ||
    pathname === "/booking-policy";
  const isCompanyActive =
    pathname === "/about" ||
    pathname === "/our-team" ||
    pathname === "/gallery" ||
    pathname === "/our-vision" ||
    pathname === "/legal-documents" ||
    pathname === "/why-brothers-holidays" ||
    pathname === "/responsible-travel" ||
    pathname === "/terms-and-conditions" ||
    pathname === "/payment-procedure" ||
    pathname === "/privacy-policy";

  const telHref = `tel:${contactPhone.replace(/[^+\d]/g, "")}`;

  return (
    <header
      ref={headerRef}
      aria-hidden={isHiddenForSubnav}
      className={`fixed inset-x-0 top-0 z-50 w-full transition-[transform,opacity,background-color,border-color,box-shadow] duration-300 ${
        isSolid
          ? "bg-white lg:bg-white/[0.97] border-b border-[#e7e3dc] shadow-[0_4px_20px_-14px_rgba(28,25,23,0.14)]"
          : heroGlass
          ? "bg-[#071526]/88 lg:bg-[#071526]/82 border-b border-white/12 shadow-[0_4px_24px_-14px_rgba(0,0,0,0.45)]"
          : "bg-gradient-to-b from-black/55 via-black/20 to-transparent bg-no-repeat border-b border-transparent"
      } ${
        isHiddenForSubnav
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      }`}
      onMouseLeave={scheduleCloseMenu}
    >
      {/* Scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#3f6e15] transition-opacity duration-150"
          style={{
            transform: "scaleX(0)",
            opacity: scrolled && activeMenu === null && !open ? 1 : 0,
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <nav className="w-full px-4 sm:px-6 lg:px-8 py-2 lg:py-0 lg:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Original Company Logo */}
          <Link
            href="/"
            onClick={closeAllMenus}
            onMouseEnter={scheduleCloseMenu}
            className="group flex items-center shrink-0 cursor-pointer"
            aria-label="BROTHERS Holidays Adventure Home"
          >
            <Image
              src={
                isSolid
                  ? "/images/brothers_holidays_adventure_logo_8k.png"
                  : "/images/brothers_logo_navbar.png"
              }
              alt="BROTHERS Holidays Adventure"
              width={190}
              height={52}
              sizes="(max-width: 640px) 165px, 190px"
              priority
              className={`h-11 sm:h-[52px] w-auto max-w-[165px] sm:max-w-[190px] object-contain transition-opacity duration-200 group-hover:opacity-90 ${
                isSolid
                  ? ""
                  : "drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] brightness-110"
              }`}
            />
          </Link>

          {/* Center: Calm Editorial Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {/* 0. Destinations */}
            <div className="relative flex items-center">
              <button
                type="button"
                onMouseEnter={() => openMenu("destinations")}
                onFocus={() => openMenu("destinations")}
                onClick={() =>
                  setActiveMenu((m) =>
                    m === "destinations" ? null : "destinations"
                  )
                }
                aria-expanded={activeMenu === "destinations"}
                className={triggerBtnClass(
                  activeMenu === "destinations",
                  isDestinationsActive
                )}
              >
                <span>Destinations</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                    activeMenu === "destinations" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeMenu === "destinations" && (
                <div
                  onMouseEnter={() => openMenu("destinations")}
                  className="absolute left-0 top-full pt-2 w-80 z-50"
                >
                  <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-2 shadow-[0_20px_50px_-18px_rgba(28,25,23,0.18)]">
                    <div className="space-y-0.5">
                      {destinationCountries.map((country) => (
                        <Link
                          key={country.slug}
                          href={`/destinations/country/${country.slug}`}
                          onClick={closeAllMenus}
                          className="group block rounded-[10px] px-3.5 py-2.5 hover:bg-[#faf9f6] transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13.5px] font-semibold text-[#111827] group-hover:text-[#3f6e15] transition-colors">
                              {country.name}
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#a8a29e] group-hover:text-[#3f6e15] shrink-0 transition-colors" />
                          </div>
                          <div className="text-[12px] text-[#57534d] mt-0.5 leading-snug line-clamp-1">
                            {country.desc}
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-1.5 pt-1.5 border-t border-[#efece6]">
                      <Link
                        href="/destinations"
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[10px] px-3.5 py-2 text-[12.5px] font-semibold text-[#3f6e15] hover:bg-[#faf9f6] transition-colors"
                      >
                        <span>Explore All Destinations</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 1. Treks in Nepal */}
            <button
              type="button"
              onMouseEnter={() => {
                setHoveredTrip(null);
                openMenu("treks");
              }}
              onFocus={() => openMenu("treks")}
              onClick={() =>
                setActiveMenu((m) => (m === "treks" ? null : "treks"))
              }
              aria-expanded={activeMenu === "treks"}
              className={triggerBtnClass(activeMenu === "treks", isTreksActive)}
            >
              <span>Treks in Nepal</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                  activeMenu === "treks" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* 2. Activities */}
            <button
              type="button"
              onMouseEnter={() => openMenu("activities")}
              onFocus={() => openMenu("activities")}
              onClick={() =>
                setActiveMenu((m) =>
                  m === "activities" ? null : "activities"
                )
              }
              aria-expanded={activeMenu === "activities"}
              className={triggerBtnClass(activeMenu === "activities")}
            >
              <span>Activities</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                  activeMenu === "activities" ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* 3. Travel Guide */}
            <div className="relative flex items-center">
              <button
                type="button"
                onMouseEnter={() => openMenu("guides")}
                onFocus={() => openMenu("guides")}
                onClick={() =>
                  setActiveMenu((m) => (m === "guides" ? null : "guides"))
                }
                aria-expanded={activeMenu === "guides"}
                className={triggerBtnClass(
                  activeMenu === "guides",
                  isGuidesActive
                )}
              >
                <span>Travel Guide</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                    activeMenu === "guides" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeMenu === "guides" && (
                <div
                  onMouseEnter={() => openMenu("guides")}
                  className="absolute left-0 top-full pt-2 w-80 z-50"
                >
                  <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-2 shadow-[0_20px_50px_-18px_rgba(28,25,23,0.18)]">
                    <div className="space-y-0.5">
                      {GUIDE_SUB_LINKS.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="group block rounded-[10px] px-3.5 py-2.5 hover:bg-[#faf9f6] transition-colors"
                        >
                          <div className="text-[13.5px] font-medium text-[#111827] group-hover:text-[#3f6e15] transition-colors">
                            {item.label}
                          </div>
                          <div className="text-[12px] text-[#57534d] mt-0.5 leading-snug">
                            {item.desc}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Company */}
            <div className="relative flex items-center">
              <button
                type="button"
                onMouseEnter={() => openMenu("company")}
                onFocus={() => openMenu("company")}
                onClick={() =>
                  setActiveMenu((m) => (m === "company" ? null : "company"))
                }
                aria-expanded={activeMenu === "company"}
                className={triggerBtnClass(
                  activeMenu === "company",
                  isCompanyActive
                )}
              >
                <span>Company</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                    activeMenu === "company" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeMenu === "company" && (
                <div
                  onMouseEnter={() => openMenu("company")}
                  className="absolute right-0 xl:left-0 xl:right-auto top-full pt-2 w-72 z-50"
                >
                  <div className="rounded-[16px] border border-[#e7e3dc] bg-white p-2 shadow-[0_20px_50px_-18px_rgba(28,25,23,0.18)]">
                    <div className="space-y-0.5">
                      {COMPANY_SUB_LINKS.map((item) => (
                        <Link
                          key={item.href + item.label}
                          href={item.href}
                          onClick={closeAllMenus}
                          className="group flex items-center justify-between gap-2 rounded-[10px] px-3.5 py-2 text-[13.5px] font-medium text-[#1f2937] hover:bg-[#faf9f6] hover:text-[#3f6e15] transition-colors"
                        >
                          <span>{item.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#a8a29e] group-hover:text-[#3f6e15] shrink-0 transition-colors" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Compare Trips */}
            <Link
              href="/compare"
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className={triggerBtnClass(false, isCompareActive)}
            >
              <ArrowLeftRight className="w-3.5 h-3.5 opacity-80 shrink-0" />
              <span>Compare</span>
              {compareSlugs.length > 0 && (
                <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#3f6e15] px-1 text-[10px] font-bold text-white tabular-nums">
                  {compareSlugs.length}
                </span>
              )}
            </Link>
          </div>

          {/* Right Desktop Actions: Search Trigger + Quiet Sign In Link + Single Grounded CTA */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                closeAllMenus();
                setSearchOpen(true);
              }}
              onMouseEnter={scheduleCloseMenu}
              aria-label="Search treks, regions, or days (Ctrl+K)"
              className={`inline-flex items-center gap-2 rounded-[8px] border px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isSolid
                  ? "border-[#e7e3dc] bg-[#faf9f6] text-[#374151] hover:border-[#3f6e15]/45 hover:text-[#111827]"
                  : "border-white/25 bg-black/25 text-white/90 hover:bg-black/40 hover:text-white"
              }`}
            >
              <Search className="h-3.5 w-3.5 opacity-85 shrink-0" />
              <span>Search</span>
              <kbd
                className={`hidden xl:inline-block rounded px-1.5 py-0.5 font-mono text-[10px] ${
                  isSolid
                    ? "bg-white text-[#78716c] border border-[#e7e3dc]"
                    : "bg-white/10 text-white/75"
                }`}
              >
                ⌘K
              </kbd>
            </button>

            <Link
              href={customerName ? "/account" : "/login"}
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className={`inline-flex items-center gap-2 rounded-[8px] px-3 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                isSolid
                  ? "text-[#374151] hover:text-[#111827] hover:bg-[#f6f4ef]"
                  : "text-white/90 hover:text-white hover:bg-white/12"
              }`}
            >
              {customerName ? (
                <span className="h-2 w-2 rounded-full bg-[#3f6e15] shrink-0" />
              ) : (
                <User className="h-4 w-4 stroke-[1.6] opacity-80 shrink-0" />
              )}
              <span>{customerName ?? "Sign in"}</span>
            </Link>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              onMouseEnter={scheduleCloseMenu}
              className={`inline-flex items-center justify-center rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] active:scale-[0.99] px-4 py-2 text-[13.5px] font-medium text-white transition-[background-color,transform] duration-150 whitespace-nowrap ${
                !isSolid ? "ring-1 ring-white/20" : ""
              }`}
            >
              <span>Contact us</span>
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => {
                closeAllMenus();
                setSearchOpen(true);
              }}
              aria-label="Search treks and regions"
              className={`w-9 h-9 rounded-[8px] border flex items-center justify-center transition-colors cursor-pointer ${
                isSolid
                  ? "bg-white border-[#e7e3dc] text-[#111827] hover:border-[#3f6e15]/50 hover:text-[#3f6e15]"
                  : "bg-black/35 border-white/25 text-white hover:bg-black/55"
              }`}
            >
              <Search className="h-4 w-4 stroke-[1.7]" />
            </button>

            <Link
              href="/compare"
              onClick={closeAllMenus}
              aria-label="Compare treks"
              className={`relative w-9 h-9 rounded-[8px] border flex items-center justify-center transition-colors ${
                isSolid
                  ? "bg-white border-[#e7e3dc] text-[#111827] hover:border-[#3f6e15]/50 hover:text-[#3f6e15]"
                  : "bg-black/35 border-white/25 text-white hover:bg-black/55"
              }`}
            >
              <ArrowLeftRight className="h-4 w-4 stroke-[1.7]" />
              {compareSlugs.length > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3f6e15] px-1 text-[9px] font-bold text-white tabular-nums shadow-xs">
                  {compareSlugs.length}
                </span>
              )}
            </Link>

            <a
              href={telHref}
              aria-label="Call Brothers Holidays Adventure"
              className={`w-9 h-9 rounded-[8px] border flex items-center justify-center transition-colors ${
                isSolid
                  ? "bg-white border-[#e7e3dc] text-[#3f6e15] hover:border-[#3f6e15]/50"
                  : "bg-black/35 border-white/25 text-white hover:bg-black/55"
              }`}
            >
              <Phone className="h-4 w-4 stroke-[1.6]" />
            </a>

            <Link
              href="/contact"
              onClick={closeAllMenus}
              className="inline-flex items-center justify-center rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] px-3.5 py-2 text-[13px] font-medium text-white transition-colors"
            >
              <span>Contact</span>
            </Link>

            <button
              type="button"
              className={`w-9 h-9 rounded-[8px] border flex items-center justify-center cursor-pointer transition-colors ${
                isSolid
                  ? "bg-white border-[#e7e3dc] text-[#111827] hover:border-[#3f6e15]/50"
                  : "bg-black/35 border-white/25 text-white hover:bg-black/55"
              }`}
              onClick={() => setOpen((v) => !v)}
              aria-label={
                open ? "Close navigation menu" : "Open navigation menu"
              }
            >
              {open ? (
                <X
                  className={`h-4 w-4 ${
                    isSolid ? "text-[#111827]" : "text-white"
                  }`}
                />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </nav>

        {/* MEGA PANEL 1: TREKS IN NEPAL */}
        {activeMenu === "treks" && (
          <div
            onMouseEnter={() => openMenu("treks")}
            className="hidden lg:block mx-4 sm:mx-6 lg:mx-8 pt-2"
          >
            <div className="rounded-[16px] border border-[#e7e3dc] bg-white shadow-[0_24px_60px_-20px_rgba(28,25,23,0.2)] overflow-hidden">
              <div className="grid grid-cols-[224px_1fr_268px]">
                {/* Left Column: Nepal Regions + Cross-border links */}
                <div className="border-r border-[#efece6] bg-[#faf9f6] p-3 flex flex-col justify-between">
                  <div>
                    <p className="px-3 pt-1 pb-2 text-[12px] font-medium text-[#78716c]">
                      Nepal regions
                    </p>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onMouseEnter={() => {
                          setSelectedTrekRegion("popular");
                          setHoveredTrip(null);
                        }}
                        onFocus={() => setSelectedTrekRegion("popular")}
                        onClick={() => setSelectedTrekRegion("popular")}
                        className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                          selectedTrekRegion === "popular"
                            ? "bg-white text-[#111827] font-semibold border border-[#e7e3dc] shadow-[0_1px_2px_rgba(28,25,23,0.05)]"
                            : "text-[#44403c] font-medium border border-transparent hover:bg-white/75 hover:text-[#111827]"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                              selectedTrekRegion === "popular"
                                ? "bg-[#3f6e15]"
                                : "bg-transparent"
                            }`}
                          />
                          <span className="truncate">Popular treks</span>
                        </span>
                        <span className="ml-2 text-[11px] text-[#78716c] tabular-nums">
                          {Math.min(nepalTreks.length, 15)}
                        </span>
                      </button>

                      {nepalRegions.map((reg) => {
                        const isSelected = selectedTrekRegion === reg.slug;
                        const regionCount = nepalTreks.filter(
                          (t) => t.region === reg.slug
                        ).length;
                        return (
                          <button
                            key={reg.slug}
                            type="button"
                            onMouseEnter={() => {
                              setSelectedTrekRegion(reg.slug);
                              setHoveredTrip(null);
                            }}
                            onFocus={() => setSelectedTrekRegion(reg.slug)}
                            onClick={() => setSelectedTrekRegion(reg.slug)}
                            className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-white text-[#111827] font-semibold border border-[#e7e3dc] shadow-[0_1px_2px_rgba(28,25,23,0.05)]"
                                : "text-[#44403c] font-medium border border-transparent hover:bg-white/75 hover:text-[#111827]"
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span
                                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                                  isSelected
                                    ? "bg-[#3f6e15]"
                                    : "bg-transparent"
                                }`}
                              />
                              <span className="truncate">{reg.name}</span>
                            </span>
                            <span className="ml-2 text-[11px] text-[#78716c] tabular-nums">
                              {regionCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Secondary Cross-border / All Trips Links */}
                  <div className="mt-4 pt-3 border-t border-[#e7e3dc] px-1.5 space-y-1">
                    {otherCountries.length > 0 && (
                      <p className="px-1.5 text-[11px] font-medium text-[#78716c]">
                        Also explore
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1.5 pt-0.5 text-[12.5px] font-medium text-[#44403c]">
                      {otherCountries.map((country) => (
                        <Fragment key={country.id}>
                          <Link
                            href={`/destinations/country/${country.slug}`}
                            onClick={closeAllMenus}
                            className="hover:text-[#3f6e15] transition-colors"
                          >
                            {country.name}
                          </Link>
                          <span className="text-[#d6d0c4]">·</span>
                        </Fragment>
                      ))}
                      <Link
                        href="/destinations"
                        onClick={closeAllMenus}
                        className="hover:text-[#3f6e15] transition-colors"
                      >
                        All trips
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Center Column: Clean Two-Column Trek Directory */}
                <div className="p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-[#efece6] pb-3.5 mb-4">
                      <div>
                        <p className="font-heading text-[18px] font-semibold text-[#111827]">
                          {activeRegion
                            ? activeRegion.name
                            : "Popular treks in Nepal"}
                        </p>
                        <p className="text-[12.5px] text-[#57534d] mt-0.5">
                          {activeRegion
                            ? `${displayedTreks.length} guided ${displayedTreks.length === 1 ? "route" : "routes"} led by our Kathmandu Sherpa crew`
                            : "Handpicked routes ranked by seasonal demand across Nepal"}
                        </p>
                      </div>
                      <Link
                        href={
                          activeRegion
                            ? `/destinations/region/${encodeURIComponent(activeRegion.slug)}`
                            : "/destinations/country/nepal"
                        }
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline shrink-0"
                      >
                        <span>
                          {activeRegion ? "Explore region" : "All Nepal treks"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {displayedTreks.length > 0 ? (
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 max-h-[308px] overflow-y-auto pr-1">
                        {displayedTreks.map((trip) => (
                          <Link
                            key={trip.slug}
                            href={`/destinations/${trip.slug}`}
                            onClick={closeAllMenus}
                            onMouseEnter={() => setHoveredTrip(trip)}
                            className="group flex items-center justify-between gap-3 rounded-[10px] px-3 py-2 hover:bg-[#faf9f6] transition-colors"
                          >
                            <span className="truncate text-[13.5px] font-medium text-[#1f2937] group-hover:text-[#3f6e15]">
                              {trip.name}
                            </span>
                            <span className="ml-2 text-[12px] text-[#78716c] tabular-nums shrink-0 group-hover:text-[#3f6e15]">
                              {trip.days}d
                              {trip.maxAltitude > 0
                                ? ` · ${trip.maxAltitude.toLocaleString("en-US")}m`
                                : ""}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-5 space-y-2">
                        <p className="text-[13px] text-[#44403c]">
                          Private customized treks across Nepal arranged with
                          licensed guides and full permit handling.
                        </p>
                        <Link
                          href="/contact"
                          onClick={closeAllMenus}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline"
                        >
                          <span>Request a custom itinerary</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#efece6] flex items-center justify-between text-[12.5px] text-[#57534d]">
                    <span>Private &amp; small-group departures from Kathmandu</span>
                    <Link
                      href="/treks"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1 font-medium text-[#3f6e15] hover:underline"
                    >
                      <span>Compare all Nepal routes</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Right Column: Live Hovered Route Preview Card */}
                <div className="p-4 bg-[#faf9f6] border-l border-[#efece6] flex flex-col">
                  {previewTrip ? (
                    <div className="flex flex-col h-full rounded-[12px] border border-[#e7e3dc] bg-white overflow-hidden">
                      <div className="relative aspect-[4/3] w-full bg-[#e7e3dc] overflow-hidden shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewTrip.image}
                          alt={previewTrip.name}
                          className="h-full w-full object-cover transition-opacity duration-200"
                        />
                      </div>
                      <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                        <div className="space-y-1">
                          <p className="text-[11.5px] font-medium text-[#78716c]">
                            {previewTrip.area}
                          </p>
                          <p className="font-heading text-[17px] font-semibold text-[#111827] leading-snug">
                            {previewTrip.name}
                          </p>
                          <p className="text-[12.5px] text-[#57534d] tabular-nums">
                            {previewTrip.days}{" "}
                            {previewTrip.days === 1 ? "day" : "days"}
                            {previewTrip.maxAltitude > 0
                              ? ` · ${previewTrip.maxAltitude.toLocaleString("en-US")} m`
                              : ""}
                          </p>
                        </div>

                        <Link
                          href={`/destinations/${previewTrip.slug}`}
                          onClick={closeAllMenus}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline"
                        >
                          <span>View itinerary</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between h-full rounded-[12px] border border-[#e7e3dc] bg-white p-4">
                      <div className="space-y-1">
                        <p className="text-[11.5px] font-medium text-[#78716c]">
                          Nepal Himalaya
                        </p>
                        <p className="font-heading text-[17px] font-semibold text-[#111827] leading-snug">
                          Tailored Himalayan treks
                        </p>
                        <p className="text-[12.5px] text-[#57534d] leading-relaxed">
                          Certified Sherpa guides, permits included, transparent
                          USD pricing.
                        </p>
                      </div>
                      <Link
                        href="/destinations/country/nepal"
                        onClick={closeAllMenus}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline"
                      >
                        <span>Explore Nepal treks</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MEGA PANEL 2: ACTIVITIES */}
        {activeMenu === "activities" && (
          <div
            onMouseEnter={() => openMenu("activities")}
            className="hidden lg:block mx-4 sm:mx-6 lg:mx-8 pt-2"
          >
            <div className="rounded-[16px] border border-[#e7e3dc] bg-white shadow-[0_24px_60px_-20px_rgba(28,25,23,0.2)] overflow-hidden">
              <div className="grid grid-cols-[232px_1fr]">
                {/* Left Vertical Activity Categories */}
                <div className="border-r border-[#efece6] bg-[#faf9f6] p-3">
                  <p className="px-3 pt-1 pb-2 text-[12px] font-medium text-[#78716c]">
                    Activities
                  </p>
                  <div className="space-y-1">
                    {categories.map((cat) => {
                      const isSelected = activeActivity?.slug === cat.slug;
                      return (
                        <button
                          key={cat.slug}
                          type="button"
                          onMouseEnter={() => setSelectedActivitySlug(cat.slug)}
                          onFocus={() => setSelectedActivitySlug(cat.slug)}
                          onClick={() => setSelectedActivitySlug(cat.slug)}
                          className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-white text-[#111827] font-semibold border border-[#e7e3dc] shadow-[0_1px_2px_rgba(28,25,23,0.05)]"
                              : "text-[#44403c] font-medium border border-transparent hover:bg-white/75 hover:text-[#111827]"
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <ChevronRight
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSelected ? "text-[#3f6e15]" : "text-[#a8a29e]"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right 2-Column Trips Directory */}
                <div className="p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-[#efece6] pb-3.5 mb-4">
                      <div>
                        <p className="font-heading text-[18px] font-semibold text-[#111827]">
                          {activeActivity?.name ?? "Activities"}
                        </p>
                        {activeActivity?.blurb && (
                          <p className="text-[12.5px] text-[#57534d] mt-0.5">
                            {activeActivity.blurb}
                          </p>
                        )}
                      </div>
                      {activeActivity && (
                        <Link
                          href={`/destinations/category/${encodeURIComponent(
                            activeActivity.slug
                          )}`}
                          onClick={closeAllMenus}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline shrink-0"
                        >
                          <span>View all</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>

                    {activityTrips.length > 0 ? (
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 max-h-[308px] overflow-y-auto pr-1">
                        {activityTrips.map((trip) => (
                          <Link
                            key={trip.slug}
                            href={`/destinations/${trip.slug}`}
                            onClick={closeAllMenus}
                            className="group flex items-center justify-between rounded-[10px] px-3 py-2 text-[13.5px] text-[#1f2937] hover:bg-[#faf9f6] hover:text-[#3f6e15] transition-colors"
                          >
                            <span className="truncate font-medium">
                              {trip.name}
                            </span>
                            <span className="ml-2 text-[12px] text-[#78716c] tabular-nums shrink-0 group-hover:text-[#3f6e15]">
                              {trip.days}d
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[12px] border border-[#e7e3dc] bg-[#faf9f6] p-6 space-y-2">
                        <p className="text-[13px] text-[#44403c]">
                          Custom departures for {activeActivity?.name} are
                          arranged daily from our Thamel, Kathmandu head office.
                        </p>
                        <Link
                          href="/contact"
                          onClick={closeAllMenus}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline"
                        >
                          <span>Customize {activeActivity?.name}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#efece6] flex items-center justify-between text-[12.5px] text-[#57534d]">
                    <span className="tabular-nums">
                      Showing {activityTrips.length}{" "}
                      {activityTrips.length === 1 ? "route" : "routes"} in{" "}
                      {activeActivity?.name}
                    </span>
                    <Link
                      href="/destinations?view=all"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1 font-medium text-[#3f6e15] hover:underline"
                    >
                      <span>All trips &amp; filters</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MOBILE DRAWER */}
        {open && (
          <div className="border-t border-[#e7e3dc] bg-white text-[#111827] px-4 sm:px-6 py-4 lg:hidden shadow-xl max-h-[82vh] overflow-y-auto">
            <div className="divide-y divide-[#efece6]">
              {/* Mobile Accordion 0: Destinations */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "destinations" ? null : "destinations"
                    )
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#111827]"
                >
                  <span>Destinations</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileSection === "destinations"
                        ? "rotate-180 text-[#3f6e15]"
                        : "text-[#78716c]"
                    }`}
                  />
                </button>
                {mobileSection === "destinations" && (
                  <div className="pb-3 space-y-1.5">
                    {destinationCountries.map((country) => (
                      <Link
                        key={country.slug}
                        href={`/destinations/country/${country.slug}`}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[10px] border border-[#e7e3dc] bg-[#faf9f6] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#111827] hover:text-[#3f6e15]"
                      >
                        <span>{country.name}</span>
                        <ChevronRight className="w-4 h-4 text-[#78716c]" />
                      </Link>
                    ))}
                    <Link
                      href="/destinations"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-medium text-[#3f6e15] hover:underline"
                    >
                      <span>Explore All Destinations</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Accordion 1: Treks in Nepal */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) => (s === "treks" ? null : "treks"))
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#111827]"
                >
                  <span>Treks in Nepal</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileSection === "treks"
                        ? "rotate-180 text-[#3f6e15]"
                        : "text-[#78716c]"
                    }`}
                  />
                </button>
                {mobileSection === "treks" && (
                  <div className="pb-3 space-y-2">
                    <Link
                      href="/destinations/country/nepal"
                      onClick={closeAllMenus}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3f6e15] hover:underline"
                    >
                      <span>All Nepal treks</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {nepalRegions.map((reg) => {
                      const rTrips = nepalTreks.filter(
                        (t) => t.region === reg.slug
                      );
                      const isRegionOpen = mobileRegionSlug === reg.slug;
                      return (
                        <div
                          key={reg.slug}
                          className="rounded-[10px] border border-[#e7e3dc] bg-[#faf9f6]"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setMobileRegionSlug((prev) =>
                                prev === reg.slug ? null : reg.slug
                              )
                            }
                            className="flex w-full min-h-[40px] items-center justify-between px-3 py-2 text-left text-[13px] font-semibold text-[#1f2937]"
                          >
                            <span>{reg.name}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform ${
                                isRegionOpen
                                  ? "rotate-180 text-[#3f6e15]"
                                  : "text-[#78716c]"
                              }`}
                            />
                          </button>
                          {isRegionOpen && (
                            <div className="px-3 pb-2.5 space-y-1.5 border-t border-[#efece6] pt-2 bg-white rounded-b-[10px]">
                              <Link
                                href={`/destinations/region/${encodeURIComponent(
                                  reg.slug
                                )}`}
                                onClick={closeAllMenus}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#3f6e15]"
                              >
                                <span>View {reg.name}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                              <ul className="space-y-0.5">
                                {rTrips.map((t) => (
                                  <li key={t.slug}>
                                    <Link
                                      href={`/destinations/${t.slug}`}
                                      onClick={closeAllMenus}
                                      className="flex items-center justify-between py-1.5 text-[13px] text-[#374151] hover:text-[#3f6e15]"
                                    >
                                      <span className="truncate">{t.name}</span>
                                      <span className="ml-2 text-[11.5px] text-[#78716c] tabular-nums shrink-0">
                                        {t.days}d
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {otherCountries.length > 0 && (
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[12.5px] text-[#57534d]">
                        <span>Also explore:</span>
                        {otherCountries.map((country) => (
                          <Link
                            key={country.id}
                            href={`/destinations/country/${country.slug}`}
                            onClick={closeAllMenus}
                            className="font-medium text-[#3f6e15]"
                          >
                            {country.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Accordion 2: Activities */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "activities" ? null : "activities"
                    )
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#111827]"
                >
                  <span>Activities</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileSection === "activities"
                        ? "rotate-180 text-[#3f6e15]"
                        : "text-[#78716c]"
                    }`}
                  />
                </button>
                {mobileSection === "activities" && (
                  <div className="pb-3 space-y-0.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/destinations/category/${encodeURIComponent(
                          cat.slug
                        )}`}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[13.5px] font-medium text-[#374151] hover:bg-[#faf9f6] hover:text-[#3f6e15]"
                      >
                        <span>{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#a8a29e]" />
                      </Link>
                    ))}
                    <Link
                      href="/destinations?view=all"
                      onClick={closeAllMenus}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#3f6e15]"
                    >
                      <span>Browse all trips</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Accordion 3: Travel Guide */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) => (s === "guides" ? null : "guides"))
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#111827]"
                >
                  <span>Travel Guide</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileSection === "guides"
                        ? "rotate-180 text-[#3f6e15]"
                        : "text-[#78716c]"
                    }`}
                  />
                </button>
                {mobileSection === "guides" && (
                  <div className="pb-3 space-y-0.5">
                    {GUIDE_SUB_LINKS.map((g) => (
                      <Link
                        key={g.href}
                        href={g.href}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[13.5px] font-medium text-[#374151] hover:bg-[#faf9f6] hover:text-[#3f6e15]"
                      >
                        <span>{g.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#a8a29e]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Accordion 4: Company */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "company" ? null : "company"
                    )
                  }
                  className="flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold text-[#111827]"
                >
                  <span>Company</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileSection === "company"
                        ? "rotate-180 text-[#3f6e15]"
                        : "text-[#78716c]"
                    }`}
                  />
                </button>
                {mobileSection === "company" && (
                  <div className="pb-3 space-y-0.5">
                    {COMPANY_SUB_LINKS.map((item) => (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        onClick={closeAllMenus}
                        className="flex items-center justify-between rounded-[8px] px-3 py-2 text-[13.5px] font-medium text-[#374151] hover:bg-[#faf9f6] hover:text-[#3f6e15]"
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#a8a29e] shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Link: Compare Trips */}
              <div>
                <Link
                  href="/compare"
                  onClick={closeAllMenus}
                  className={`flex w-full min-h-[44px] items-center justify-between py-2.5 text-left text-[14px] font-semibold transition-colors ${
                    isCompareActive
                      ? "text-[#3f6e15]"
                      : "text-[#111827] hover:text-[#3f6e15]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-[#3f6e15]" />
                    <span>Compare Trips</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    {compareSlugs.length > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#3f6e15] px-1.5 text-[11px] font-bold text-white tabular-nums">
                        {compareSlugs.length}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[#78716c]" />
                  </span>
                </Link>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#efece6] grid grid-cols-2 gap-2.5">
              <Link
                href="/contact"
                onClick={closeAllMenus}
                className="flex items-center justify-center rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] text-white py-2.5 text-[13.5px] font-medium transition-colors"
              >
                <span>Contact us</span>
              </Link>
              <Link
                href={customerName ? "/account" : "/login"}
                onClick={closeAllMenus}
                className="flex items-center justify-center gap-2 rounded-[8px] border border-[#e7e3dc] bg-[#faf9f6] text-[#111827] py-2.5 text-[13.5px] font-medium hover:border-[#3f6e15]/40 transition-colors"
              >
                <User className="w-4 h-4 text-[#57534d]" />
                <span>{customerName ?? "Sign in"}</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          trips={tripsSource}
          regions={regions}
          categories={categories}
        />
      )}
    </header>
  );
}

export default Nav;
