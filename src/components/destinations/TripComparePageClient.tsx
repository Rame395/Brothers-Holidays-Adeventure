"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  BedDouble,
  Check,
  Clock,
  Eye,
  Gauge,
  MapPin,
  Mountain,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Share2,
  Sparkles,
  Sun,
  Users,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatPriceUsd, nprToUsd } from "@/lib/booking";
import {
  addCompareTripSlug,
  clearCompareTripSlugs,
  MAX_COMPARE_TRIPS,
  removeCompareTripSlug,
  useCompareTripSlugs,
} from "@/lib/trip-client-store";
import type { ComparableTripDTO } from "@/lib/types";
import { formatSeasonRange } from "@/lib/weather-locations";

function getDifficultyLevel(difficulty: string): {
  bars: number;
  barClass: string;
  pillClass: string;
} {
  const d = difficulty.trim().toLowerCase();
  if (d.includes("easy")) {
    return {
      bars: 1,
      barClass: "bg-emerald-500",
      pillClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (d.includes("moderate")) {
    return {
      bars: 2,
      barClass: "bg-[#3f6e15]",
      pillClass: "border-[#3f6e15]/25 bg-[#f4f8ee] text-[#2d520e]",
    };
  }
  if (d.includes("strenuous") || d.includes("extreme")) {
    return {
      bars: 4,
      barClass: "bg-red-600",
      pillClass: "border-red-200 bg-red-50 text-red-700",
    };
  }
  return {
    bars: 3,
    barClass: "bg-amber-500",
    pillClass: "border-amber-200 bg-amber-50 text-amber-800",
  };
}

function formatRegionChipLabel(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

interface PresetPair {
  id: string;
  title: string;
  subtitle: string;
  trips: [ComparableTripDTO, ComparableTripDTO];
}

export function TripComparePageClient({
  catalog,
}: {
  catalog: ComparableTripDTO[];
}) {
  const searchParams = useSearchParams();
  const tripsParam = searchParams.get("trips") ?? "";
  const compareSlugs = useCompareTripSlugs();

  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [highlightDiffs, setHighlightDiffs] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [mobilePair, setMobilePair] = useState<[number, number]>([0, 1]);

  const catalogSectionRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const syncedParamRef = useRef<string>("");

  const catalogBySlug = useMemo(
    () => new Map(catalog.map((t) => [t.slug, t])),
    [catalog]
  );

  // Sync URL ?trips=slug1,slug2 into compare store when present
  useEffect(() => {
    if (!tripsParam || syncedParamRef.current === tripsParam) return;
    syncedParamRef.current = tripsParam;
    const valid = tripsParam
      .split(",")
      .map((s) => s.trim())
      .filter((s) => catalogBySlug.has(s))
      .slice(0, MAX_COMPARE_TRIPS);

    if (valid.length > 0) {
      for (const slug of valid) {
        addCompareTripSlug(slug);
      }
    }
  }, [tripsParam, catalogBySlug]);

  const selectedTrips = useMemo(() => {
    const out: ComparableTripDTO[] = [];
    for (const slug of compareSlugs) {
      const found = catalogBySlug.get(slug);
      if (found) out.push(found);
    }
    return out;
  }, [compareSlugs, catalogBySlug]);

  const selectedSlugSet = useMemo(
    () => new Set(selectedTrips.map((t) => t.slug)),
    [selectedTrips]
  );

  const regionOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const item of catalog) {
      if (item.region?.trim()) unique.add(item.region.trim());
    }
    return Array.from(unique);
  }, [catalog]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((t) => {
      if (regionFilter !== "all" && (t.region ?? "") !== regionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.area.toLowerCase().includes(q) ||
        (t.region ?? "").toLowerCase().includes(q) ||
        t.difficulty.toLowerCase().includes(q)
      );
    });
  }, [catalog, regionFilter, searchQuery]);

  // Build up to 3 popular preset pairs from the real catalog
  const presetPairs = useMemo<PresetPair[]>(() => {
    if (catalog.length < 2) return [];
    const findBy = (needle: string) =>
      catalog.find((t) => t.slug.includes(needle) || t.name.toLowerCase().includes(needle));

    const ebc = findBy("everest-base-camp");
    const abc = findBy("annapurna-base-camp");
    const manaslu = findBy("manaslu-circuit");
    const langtang = findBy("langtang-valley");

    const pairs: PresetPair[] = [];
    const usedIds = new Set<string>();

    const tryPush = (
      id: string,
      title: string,
      subtitle: string,
      a?: ComparableTripDTO,
      b?: ComparableTripDTO
    ) => {
      if (!a || !b || a.slug === b.slug || usedIds.has(id)) return;
      usedIds.add(id);
      pairs.push({ id, title, subtitle, trips: [a, b] });
    };

    tryPush(
      "ebc-vs-abc",
      "Everest Base Camp vs. Annapurna Base Camp",
      "Classic Khumbu high altitude vs. glacial amphitheater",
      ebc,
      abc
    );
    tryPush(
      "ebc-vs-manaslu",
      "Everest Base Camp vs. Manaslu Circuit",
      "Teahouse flagship vs. remote Larkya La frontier",
      ebc,
      manaslu
    );
    tryPush(
      "abc-vs-langtang",
      "Annapurna Base Camp vs. Langtang Valley",
      "Moderate alpine sanctuary vs. close-to-Kathmandu valley",
      abc,
      langtang
    );

    if (pairs.length < 3 && catalog.length >= 2) {
      const a = catalog[0]!;
      const b = catalog[1]!;
      tryPush(
        "top-pair-1",
        `${a.name} vs. ${b.name}`,
        "Featured expedition comparison",
        a,
        b
      );
    }
    if (pairs.length < 3 && catalog.length >= 4) {
      const a = catalog[2]!;
      const b = catalog[3]!;
      tryPush(
        "top-pair-2",
        `${a.name} vs. ${b.name}`,
        "Popular route comparison",
        a,
        b
      );
    }

    return pairs.slice(0, 3);
  }, [catalog]);

  const metrics = useMemo(() => {
    if (selectedTrips.length === 0) {
      return {
        lowestUsd: 0,
        highestAltitude: 1,
        shortestDays: 0,
        maxDays: 1,
      };
    }
    const usdPrices = selectedTrips.map((t) => nprToUsd(t.price, t.priceUsd));
    const altitudes = selectedTrips.map((t) => t.maxAltitude);
    const daysList = selectedTrips.map((t) => t.days);
    return {
      lowestUsd: Math.min(...usdPrices),
      highestAltitude: Math.max(1, ...altitudes),
      shortestDays: Math.min(...daysList),
      maxDays: Math.max(1, ...daysList),
    };
  }, [selectedTrips]);

  // Determine whether values differ across selected trips for each row
  const rowDiffs = useMemo(() => {
    const allSame = <T,>(vals: T[]) =>
      vals.length < 2 || vals.every((v) => v === vals[0]);

    return {
      price: !allSame(selectedTrips.map((t) => nprToUsd(t.price, t.priceUsd))),
      days: !allSame(selectedTrips.map((t) => t.days)),
      altitude: !allSame(selectedTrips.map((t) => t.maxAltitude)),
      difficulty: !allSame(
        selectedTrips.map((t) => t.difficulty.trim().toLowerCase())
      ),
      route: !allSame(
        selectedTrips.map((t) => `${t.area}|${t.start}|${t.end}`)
      ),
      season: !allSame(
        selectedTrips.map((t) => formatSeasonRange(t.seasonMonths))
      ),
      groupSize: !allSame(selectedTrips.map((t) => t.groupMax)),
      accommodation: !allSame(
        selectedTrips.map(
          (t) => t.accommodationSummary?.trim() || "Hotel & Mountain Lodges"
        )
      ),
      meals: !allSame(
        selectedTrips.map((t) => t.mealsSummary?.trim() || "Full board on trail")
      ),
      highlights: selectedTrips.length >= 2,
    };
  }, [selectedTrips]);

  const handleLoadPreset = (pair: PresetPair) => {
    clearCompareTripSlugs();
    addCompareTripSlug(pair.trips[0].slug);
    addCompareTripSlug(pair.trips[1].slug);
  };

  const handleJumpToCatalog = () => {
    catalogSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 350);
  };

  const handleShareLink = async () => {
    if (selectedTrips.length === 0) return;
    const shareUrl = `${window.location.origin}/compare?trips=${selectedTrips
      .map((t) => encodeURIComponent(t.slug))
      .join(",")}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // Fallback copy unavailable
    }
  };

  const canAddSlot = selectedTrips.length < MAX_COMPARE_TRIPS;
  const showWinnerBadges = selectedTrips.length >= 2;

  const rowHighlightCls = (differs: boolean) =>
    highlightDiffs && differs ? "bg-[#f4f8ee]/75" : "";

  // Mobile pair indices
  const safeLeftIdx =
    selectedTrips.length > 0
      ? Math.min(mobilePair[0], selectedTrips.length - 1)
      : 0;
  let safeRightIdx =
    selectedTrips.length > 1
      ? Math.min(mobilePair[1], selectedTrips.length - 1)
      : -1;
  if (selectedTrips.length > 1 && safeRightIdx === safeLeftIdx) {
    safeRightIdx = safeLeftIdx === 0 ? 1 : 0;
  }
  const mobileLeftTrip = selectedTrips[safeLeftIdx] ?? null;
  const mobileRightTrip =
    safeRightIdx >= 0 ? selectedTrips[safeRightIdx] ?? null : null;
  const mobileVisiblePair = [mobileLeftTrip, mobileRightTrip];

  return (
    <div className="min-h-screen bg-[#f3f1eb] pt-24 sm:pt-28 pb-16 sm:pb-24 text-[#111827]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* 1. PAGE HEADER & CONTROLS */}
        <div className="rounded-[18px] border border-[#e0dad0] bg-white p-6 sm:p-8 shadow-[0_6px_24px_-12px_rgba(17,24,39,0.09)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4c3] bg-[#f4f8ee] px-3 py-1 text-xs font-semibold text-[#2d520e]">
                  <Scale className="h-3.5 w-3.5 text-[#3f6e15]" />
                  <span>Side-by-Side Comparison</span>
                </span>
                <span className="rounded-full border border-[#e2ddd3] bg-[#faf9f5] px-3 py-1 text-xs font-bold text-[#0f172a] tabular-nums">
                  {selectedTrips.length} of {MAX_COMPARE_TRIPS} selected
                </span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0f172a] leading-tight">
                Compare Expeditions
              </h1>
              <p className="max-w-2xl text-sm sm:text-[15px] font-[450] text-[#1f2937] leading-relaxed">
                Evaluate duration, maximum altitude, trail difficulty, seasonal
                windows, and daily cost per day across up to {MAX_COMPARE_TRIPS}{" "}
                Himalayan treks side by side.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {selectedTrips.length >= 2 && (
                <button
                  type="button"
                  onClick={() => setHighlightDiffs((v) => !v)}
                  aria-pressed={highlightDiffs}
                  className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                    highlightDiffs
                      ? "border-[#3f6e15] bg-[#3f6e15] text-white"
                      : "border-[#d6d0c4] bg-[#faf9f5] text-[#111827] hover:border-[#3f6e15]/50 hover:text-[#3f6e15]"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Highlight Differences</span>
                </button>
              )}

              {selectedTrips.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleShareLink}
                    className="inline-flex items-center gap-2 rounded-[10px] border border-[#d6d0c4] bg-white px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#111827] hover:border-[#3f6e15] hover:text-[#3f6e15] transition-colors cursor-pointer"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#3f6e15]" />
                        <span className="text-[#2d520e]">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5 text-[#3f6e15]" />
                        <span>Share Link</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => clearCompareTripSlugs()}
                    className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#d6d0c4] bg-white px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#374151] hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear All</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 2. QUICK-START PRESETS WHEN NOTHING IS SELECTED */}
        {selectedTrips.length === 0 && (
          <section className="rounded-[18px] border border-[#e0dad0] bg-white p-6 sm:p-8 shadow-[0_6px_24px_-12px_rgba(17,24,39,0.09)] space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece7de] pb-4">
              <div className="flex items-center gap-3">
                <span
                  className="h-6 w-1 rounded-full bg-[#3f6e15] shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0f172a]">
                    Start With a Popular Comparison
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-[#374151]">
                    Pick any matchup below or select up to {MAX_COMPARE_TRIPS}{" "}
                    trips from the catalog grid underneath.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleJumpToCatalog}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#3f6e15] hover:bg-[#315710] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Browse All Trips</span>
              </button>
            </div>

            {presetPairs.length > 0 && (
              <div className="grid gap-4 md:grid-cols-3">
                {presetPairs.map((pair) => (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => handleLoadPreset(pair)}
                    className="group text-left rounded-[14px] border border-[#e2ddd3] bg-[#faf9f5] hover:bg-white hover:border-[#3f6e15]/50 p-4 space-y-3.5 transition-all shadow-2xs hover:shadow-md cursor-pointer"
                  >
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <div className="relative h-16 overflow-hidden rounded-[10px] border border-[#e2ddd3] bg-stone-200">
                        <Image
                          src={pair.trips[0].image}
                          alt={pair.trips[0].name}
                          fill
                          sizes="160px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#3f6e15] text-white text-[10px] font-bold shadow-xs">
                        VS
                      </span>
                      <div className="relative h-16 overflow-hidden rounded-[10px] border border-[#e2ddd3] bg-stone-200">
                        <Image
                          src={pair.trips[1].image}
                          alt={pair.trips[1].name}
                          fill
                          sizes="160px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm sm:text-[15px] font-bold text-[#0f172a] group-hover:text-[#3f6e15] transition-colors leading-snug">
                        {pair.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#374151]">
                        {pair.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#e2ddd3] text-xs font-semibold text-[#2d520e]">
                      <span>Compare side by side</span>
                      <ArrowLeftRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 3. ACTIVE SIDE-BY-SIDE COMPARISON MATRIX */}
        {selectedTrips.length > 0 && (
          <section className="rounded-[18px] border border-[#e0dad0] bg-white shadow-[0_6px_24px_-12px_rgba(17,24,39,0.09)] overflow-hidden">
            {/* ============================================================ */}
            {/* MOBILE (< md): 2-Column Side-by-Side Cards & Metrics          */}
            {/* ============================================================ */}
            <div className="md:hidden p-4 space-y-4">
              {selectedTrips.length > 2 && (
                <div className="rounded-[12px] border border-[#e2ddd3] bg-[#faf9f5] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#374151]">
                    <span>Switch Pair to View</span>
                    <span>{selectedTrips.length} selected</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Left comparison expedition"
                      value={safeLeftIdx}
                      onChange={(e) =>
                        setMobilePair([Number(e.target.value), safeRightIdx])
                      }
                      className="w-full rounded-[10px] border border-[#d6d0c4] bg-white px-2.5 py-2 text-xs font-semibold text-[#0f172a] truncate"
                    >
                      {selectedTrips.map((t, idx) => (
                        <option key={`ml-${t.slug}`} value={idx}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Right comparison expedition"
                      value={safeRightIdx}
                      onChange={(e) =>
                        setMobilePair([safeLeftIdx, Number(e.target.value)])
                      }
                      className="w-full rounded-[10px] border border-[#d6d0c4] bg-white px-2.5 py-2 text-xs font-semibold text-[#0f172a] truncate"
                    >
                      {selectedTrips.map((t, idx) => (
                        <option key={`mr-${t.slug}`} value={idx}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Mobile Header Pair */}
              <div className="grid grid-cols-2 gap-2.5">
                {mobileVisiblePair.map((trip, slotIdx) => {
                  if (!trip) {
                    return (
                      <button
                        key={`mobile-add-${slotIdx}`}
                        type="button"
                        onClick={handleJumpToCatalog}
                        className="flex flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-[#3f6e15]/35 bg-[#f4f8ee] p-3 text-center min-h-[170px] cursor-pointer"
                      >
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#3f6e15] text-white">
                          <Plus className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-bold text-[#0f172a]">
                          Add 2nd Trip
                        </span>
                        <span className="text-[11px] font-medium text-[#374151]">
                          Pick below to compare
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={trip.slug}
                      className="relative flex flex-col justify-between rounded-[14px] border border-[#e2ddd3] bg-[#faf9f5] p-2.5 space-y-2"
                    >
                      <button
                        type="button"
                        onClick={() => removeCompareTripSlug(trip.slug)}
                        aria-label={`Remove ${trip.name}`}
                        className="absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-black/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>

                      <Link
                        href={`/destinations/${trip.slug}`}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-stone-200"
                      >
                        <Image
                          src={trip.image}
                          alt={trip.name}
                          fill
                          sizes="46vw"
                          className="object-cover"
                        />
                      </Link>

                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#3f6e15] truncate">
                          {trip.area}
                        </p>
                        <Link
                          href={`/destinations/${trip.slug}`}
                          className="block text-[13px] font-bold text-[#0f172a] hover:text-[#3f6e15] leading-snug line-clamp-2"
                        >
                          {trip.name}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Metric Blocks */}
              <div className="divide-y divide-[#ece7de] rounded-[14px] border border-[#e2ddd3] overflow-hidden bg-white">
                {/* Tariff */}
                <div className={`p-3 space-y-2 ${rowHighlightCls(rowDiffs.price)}`}>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <Wallet className="h-3.5 w-3.5 text-[#3f6e15]" />
                    <span>Tariff &amp; Daily Rate</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {mobileVisiblePair.map((t, idx) =>
                      t ? (
                        <div key={`mp-${t.slug}`} className="space-y-0.5">
                          <div className="text-base font-bold text-[#0f172a] tabular-nums">
                            {formatPriceUsd(t.price, t.priceUsd)}
                          </div>
                          <div className="text-[11px] font-medium text-[#374151] tabular-nums">
                            ~${Math.round(nprToUsd(t.price, t.priceUsd) / Math.max(1, t.days))} / day
                          </div>
                          {showWinnerBadges &&
                            nprToUsd(t.price, t.priceUsd) === metrics.lowestUsd && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                <Sparkles className="h-2.5 w-2.5" />
                                Best Value
                              </span>
                            )}
                        </div>
                      ) : (
                        <div key={`mp-e-${idx}`} className="text-xs text-stone-400">
                          —
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Duration */}
                <div className={`p-3 space-y-2 ${rowHighlightCls(rowDiffs.days)}`}>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <Clock className="h-3.5 w-3.5 text-[#3f6e15]" />
                    <span>Duration</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {mobileVisiblePair.map((t, idx) =>
                      t ? (
                        <div key={`md-${t.slug}`}>
                          <span className="text-sm font-bold text-[#0f172a] tabular-nums">
                            {t.days} {t.days === 1 ? "day" : "days"}
                          </span>
                          {showWinnerBadges && t.days === metrics.shortestDays && (
                            <span className="ml-1.5 rounded-full bg-[#f4f8ee] border border-[#d6e4c3] px-1.5 py-0.5 text-[10px] font-semibold text-[#2d520e]">
                              Shortest
                            </span>
                          )}
                        </div>
                      ) : (
                        <div key={`md-e-${idx}`} className="text-xs text-stone-400">
                          —
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Max Altitude */}
                <div className={`p-3 space-y-2 ${rowHighlightCls(rowDiffs.altitude)}`}>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <Mountain className="h-3.5 w-3.5 text-[#3f6e15]" />
                    <span>Max Altitude</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {mobileVisiblePair.map((t, idx) =>
                      t ? (
                        <div key={`ma-${t.slug}`} className="space-y-1">
                          <div className="text-sm font-bold text-[#0f172a] tabular-nums">
                            {t.maxAltitude.toLocaleString("en-US")} m
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#3f6e15]"
                              style={{
                                width: `${Math.max(
                                  16,
                                  Math.round(
                                    (t.maxAltitude / metrics.highestAltitude) *
                                      100
                                  )
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div key={`ma-e-${idx}`} className="text-xs text-stone-400">
                          —
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Difficulty */}
                <div className={`p-3 space-y-2 ${rowHighlightCls(rowDiffs.difficulty)}`}>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <Gauge className="h-3.5 w-3.5 text-[#3f6e15]" />
                    <span>Difficulty</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {mobileVisiblePair.map((t, idx) => {
                      if (!t) {
                        return (
                          <div key={`mdf-e-${idx}`} className="text-xs text-stone-400">
                            —
                          </div>
                        );
                      }
                      const diff = getDifficultyLevel(t.difficulty);
                      return (
                        <div key={`mdf-${t.slug}`} className="space-y-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${diff.pillClass}`}
                          >
                            {t.difficulty}
                          </span>
                          <div className="grid grid-cols-4 gap-1 max-w-[90px]">
                            {[1, 2, 3, 4].map((seg) => (
                              <span
                                key={seg}
                                className={`h-1.5 rounded-full ${
                                  seg <= diff.bars
                                    ? diff.barClass
                                    : "bg-stone-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Season */}
                <div className={`p-3 space-y-2 ${rowHighlightCls(rowDiffs.season)}`}>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <Sun className="h-3.5 w-3.5 text-[#3f6e15]" />
                    <span>Best Seasons</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {mobileVisiblePair.map((t, idx) =>
                      t ? (
                        <span
                          key={`ms-${t.slug}`}
                          className="text-xs font-semibold text-[#111827]"
                        >
                          {formatSeasonRange(t.seasonMonths)}
                        </span>
                      ) : (
                        <span key={`ms-e-${idx}`} className="text-xs text-stone-400">
                          —
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="p-3 bg-[#faf9f5] grid grid-cols-2 gap-2.5">
                  {mobileVisiblePair.map((t, idx) =>
                    t ? (
                      <div key={`mact-${t.slug}`} className="space-y-1.5">
                        <Link
                          href={`/destinations/${t.slug}#booking`}
                          className="flex w-full items-center justify-center rounded-[10px] bg-[#3f6e15] hover:bg-[#315710] px-3 py-2 text-xs font-semibold text-white transition-colors"
                        >
                          Book Now
                        </Link>
                        <Link
                          href={`/destinations/${t.slug}`}
                          className="flex w-full items-center justify-center gap-1 rounded-[10px] border border-[#d6d0c4] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111827]"
                        >
                          <span>Itinerary</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    ) : (
                      <div key={`mact-e-${idx}`} />
                    )
                  )}
                </div>
              </div>
            </div>

            {/* ============================================================ */}
            {/* DESKTOP (md+): Full Side-by-Side Matrix                       */}
            {/* ============================================================ */}
            <div className="hidden md:block overflow-x-auto">
              <div
                className="min-w-[780px] grid divide-x divide-[#ece7de]"
                style={{
                  gridTemplateColumns: `220px repeat(${
                    selectedTrips.length + (canAddSlot ? 1 : 0)
                  }, minmax(220px, 1fr))`,
                }}
              >
                {/* Row 0 Label Cell */}
                <div className="p-6 bg-[#faf9f5] flex flex-col justify-between border-b border-[#ece7de]">
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3f6e15]">
                      Expedition Specs
                    </p>
                    <p className="text-sm font-semibold text-[#0f172a] leading-snug">
                      Compare {selectedTrips.length}{" "}
                      {selectedTrips.length === 1 ? "route" : "routes"} across 10
                      criteria
                    </p>
                  </div>
                  <p className="text-xs font-medium text-[#374151]">
                    Click any photo or title to view the full day-by-day itinerary.
                  </p>
                </div>

                {/* Selected Trip Column Headers */}
                {selectedTrips.map((trip) => (
                  <div
                    key={trip.slug}
                    className="relative p-5 border-b border-[#ece7de] flex flex-col justify-between gap-4 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => removeCompareTripSlug(trip.slug)}
                      aria-label={`Remove ${trip.name} from comparison`}
                      className="absolute right-4 top-4 z-10 grid h-7 w-7 place-items-center rounded-full border border-[#d6d0c4] bg-white/95 text-[#374151] hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>

                    <div className="space-y-3">
                      <Link
                        href={`/destinations/${trip.slug}`}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[#e2ddd3] bg-stone-200 group"
                      >
                        <Image
                          src={trip.image}
                          alt={trip.name}
                          fill
                          sizes="280px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {trip.badge && (
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {trip.badge}
                          </span>
                        )}
                      </Link>

                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f8ee] border border-[#d6e4c3] px-2.5 py-0.5 text-[11px] font-semibold text-[#2d520e]">
                          <MapPin className="h-3 w-3 text-[#3f6e15]" />
                          <span>{trip.area}</span>
                        </span>
                        <Link
                          href={`/destinations/${trip.slug}`}
                          className="block font-heading text-lg font-bold text-[#0f172a] hover:text-[#3f6e15] transition-colors leading-snug"
                        >
                          {trip.name}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Optional "+ Add Trip" Column Header */}
                {canAddSlot && (
                  <div className="p-5 border-b border-[#ece7de] bg-[#faf9f5]/70 flex flex-col items-center justify-center text-center gap-3">
                    <button
                      type="button"
                      onClick={handleJumpToCatalog}
                      className="group flex flex-col items-center justify-center gap-2.5 rounded-[14px] border-2 border-dashed border-[#3f6e15]/35 bg-white hover:border-[#3f6e15] hover:bg-[#f4f8ee] p-6 w-full h-full min-h-[190px] transition-colors cursor-pointer"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-[#3f6e15] text-white group-hover:scale-105 transition-transform">
                        <Plus className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-bold text-[#0f172a]">
                        Add Trip to Compare
                      </span>
                      <span className="text-xs font-medium text-[#374151]">
                        Pick from catalog below
                      </span>
                    </button>
                  </div>
                )}

                {/* ROW 1: Tariff */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.price
                  )}`}
                >
                  <Wallet className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Tariff</span>
                </div>
                {selectedTrips.map((t) => {
                  const usd = nprToUsd(t.price, t.priceUsd);
                  const perDay = Math.round(usd / Math.max(1, t.days));
                  const isBest = showWinnerBadges && usd === metrics.lowestUsd;
                  return (
                    <div
                      key={`p-${t.slug}`}
                      className={`px-5 py-4 border-b border-[#ece7de] flex flex-col justify-center gap-1 ${rowHighlightCls(
                        rowDiffs.price
                      )}`}
                    >
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-xl font-bold text-[#0f172a] tabular-nums">
                          {formatPriceUsd(t.price, t.priceUsd)}
                        </span>
                        <span className="text-xs font-medium text-[#374151]">
                          per person
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#374151] tabular-nums">
                          ~${perDay} / day
                        </span>
                        {isBest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <Sparkles className="h-3 w-3" />
                            Best Value
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 2: Duration */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.days
                  )}`}
                >
                  <Clock className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Duration</span>
                </div>
                {selectedTrips.map((t) => {
                  const isShortest =
                    showWinnerBadges && t.days === metrics.shortestDays;
                  const pct = Math.max(
                    16,
                    Math.round((t.days / metrics.maxDays) * 100)
                  );
                  return (
                    <div
                      key={`d-${t.slug}`}
                      className={`px-5 py-4 border-b border-[#ece7de] space-y-2 ${rowHighlightCls(
                        rowDiffs.days
                      )}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0f172a] tabular-nums">
                          {t.days} {t.days === 1 ? "day" : "days"}
                        </span>
                        {isShortest && (
                          <span className="rounded-full bg-[#f4f8ee] border border-[#d6e4c3] px-2.5 py-0.5 text-[11px] font-bold text-[#2d520e]">
                            Shortest
                          </span>
                        )}
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#ece7de] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3f6e15]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 3: Max Altitude */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.altitude
                  )}`}
                >
                  <Mountain className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Max Altitude</span>
                </div>
                {selectedTrips.map((t) => {
                  const isHighest =
                    showWinnerBadges && t.maxAltitude === metrics.highestAltitude;
                  const pct = Math.max(
                    16,
                    Math.round((t.maxAltitude / metrics.highestAltitude) * 100)
                  );
                  return (
                    <div
                      key={`a-${t.slug}`}
                      className={`px-5 py-4 border-b border-[#ece7de] space-y-2 ${rowHighlightCls(
                        rowDiffs.altitude
                      )}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0f172a] tabular-nums">
                          {t.maxAltitude.toLocaleString("en-US")} m
                        </span>
                        {isHighest && (
                          <span className="rounded-full bg-[#f4f8ee] border border-[#d6e4c3] px-2.5 py-0.5 text-[11px] font-bold text-[#2d520e]">
                            Highest Peak
                          </span>
                        )}
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#ece7de] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3f6e15]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 4: Difficulty */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.difficulty
                  )}`}
                >
                  <Gauge className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Difficulty</span>
                </div>
                {selectedTrips.map((t) => {
                  const diff = getDifficultyLevel(t.difficulty);
                  return (
                    <div
                      key={`df-${t.slug}`}
                      className={`px-5 py-4 border-b border-[#ece7de] space-y-2 ${rowHighlightCls(
                        rowDiffs.difficulty
                      )}`}
                    >
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${diff.pillClass}`}
                      >
                        {t.difficulty}
                      </span>
                      <div className="grid grid-cols-4 gap-1.5 max-w-[120px]">
                        {[1, 2, 3, 4].map((seg) => (
                          <span
                            key={seg}
                            className={`h-1.5 rounded-full ${
                              seg <= diff.bars ? diff.barClass : "bg-[#e5e0d6]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 5: Route & Region */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.route
                  )}`}
                >
                  <MapPin className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Route &amp; Region</span>
                </div>
                {selectedTrips.map((t) => (
                  <div
                    key={`r-${t.slug}`}
                    className={`px-5 py-4 border-b border-[#ece7de] space-y-1 ${rowHighlightCls(
                      rowDiffs.route
                    )}`}
                  >
                    <p className="text-sm font-bold text-[#0f172a]">{t.area}</p>
                    <p className="text-xs font-medium text-[#374151]">
                      {t.start} → {t.end}
                    </p>
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 6: Best Seasons */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.season
                  )}`}
                >
                  <Sun className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Best Seasons</span>
                </div>
                {selectedTrips.map((t) => (
                  <div
                    key={`s-${t.slug}`}
                    className={`px-5 py-4 border-b border-[#ece7de] flex items-center text-sm font-semibold text-[#111827] ${rowHighlightCls(
                      rowDiffs.season
                    )}`}
                  >
                    {formatSeasonRange(t.seasonMonths)}
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 7: Group Size */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.groupSize
                  )}`}
                >
                  <Users className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Group Size</span>
                </div>
                {selectedTrips.map((t) => (
                  <div
                    key={`g-${t.slug}`}
                    className={`px-5 py-4 border-b border-[#ece7de] flex items-center text-sm font-semibold text-[#111827] ${rowHighlightCls(
                      rowDiffs.groupSize
                    )}`}
                  >
                    Up to {t.groupMax} travellers
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 8: Accommodation */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.accommodation
                  )}`}
                >
                  <BedDouble className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Accommodation</span>
                </div>
                {selectedTrips.map((t) => (
                  <div
                    key={`ac-${t.slug}`}
                    className={`px-5 py-4 border-b border-[#ece7de] flex items-center text-sm font-[450] text-[#111827] ${rowHighlightCls(
                      rowDiffs.accommodation
                    )}`}
                  >
                    {t.accommodationSummary || "Hotel & Mountain Lodges"}
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 9: Meals */}
                <div
                  className={`px-6 py-4 bg-[#faf9f5] border-b border-[#ece7de] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#374151] ${rowHighlightCls(
                    rowDiffs.meals
                  )}`}
                >
                  <Utensils className="h-4 w-4 text-[#3f6e15] shrink-0" />
                  <span>Meals</span>
                </div>
                {selectedTrips.map((t) => (
                  <div
                    key={`ml-${t.slug}`}
                    className={`px-5 py-4 border-b border-[#ece7de] flex items-center text-sm font-[450] text-[#111827] ${rowHighlightCls(
                      rowDiffs.meals
                    )}`}
                  >
                    {t.mealsSummary || "Full board on trail"}
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-4 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 10: Top Highlights */}
                <div className="px-6 py-5 bg-[#faf9f5] border-b border-[#ece7de] flex items-start gap-2 text-xs font-bold uppercase tracking-wider text-[#374151]">
                  <Sparkles className="h-4 w-4 text-[#3f6e15] shrink-0 mt-0.5" />
                  <span>Top Highlights</span>
                </div>
                {selectedTrips.map((t) => (
                  <div
                    key={`hl-${t.slug}`}
                    className="px-5 py-5 border-b border-[#ece7de]"
                  >
                    {t.highlights.length > 0 ? (
                      <ul className="space-y-2">
                        {t.highlights.slice(0, 4).map((hl, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs font-[450] text-[#1f2937] leading-relaxed"
                          >
                            <Check className="h-3.5 w-3.5 text-[#3f6e15] shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-xs text-[#57534d]">—</span>
                    )}
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-5 border-b border-[#ece7de] bg-[#faf9f5]/40" />
                )}

                {/* ROW 11: Actions */}
                <div className="px-6 py-5 bg-[#faf9f5] flex items-center text-xs font-bold uppercase tracking-wider text-[#374151]">
                  Next Step
                </div>
                {selectedTrips.map((t) => (
                  <div key={`act-${t.slug}`} className="px-5 py-5 space-y-2">
                    <Link
                      href={`/destinations/${t.slug}#booking`}
                      className="flex w-full items-center justify-center rounded-[10px] bg-[#3f6e15] hover:bg-[#315710] px-4 py-2.5 text-xs font-semibold text-white transition-colors shadow-xs"
                    >
                      Book Now
                    </Link>
                    <Link
                      href={`/destinations/${t.slug}`}
                      className="flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#d6d0c4] bg-white hover:border-[#3f6e15] hover:text-[#3f6e15] px-4 py-2 text-xs font-semibold text-[#111827] transition-colors"
                    >
                      <span>View Itinerary</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
                {canAddSlot && (
                  <div className="px-5 py-5 bg-[#faf9f5]/40 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={handleJumpToCatalog}
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#d6d0c4] bg-white hover:border-[#3f6e15] hover:text-[#3f6e15] px-4 py-2 text-xs font-semibold text-[#111827] transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Pick Another Trip</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 4. ADD EXPEDITIONS TO COMPARE (SEARCH & REGION CATALOG GRID) */}
        <section
          ref={catalogSectionRef}
          aria-label="Add Expeditions to Compare"
          className="rounded-[18px] border border-[#e0dad0] bg-white p-6 sm:p-8 shadow-[0_6px_24px_-12px_rgba(17,24,39,0.09)] space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#ece7de] pb-5">
            <div className="flex items-center gap-3">
              <span
                className="h-6 w-1 rounded-full bg-[#3f6e15] shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#0f172a] tracking-tight">
                  Add Expeditions to Compare
                </h2>
                <p className="text-xs sm:text-sm font-medium text-[#374151]">
                  Select up to {MAX_COMPARE_TRIPS} trips ({selectedTrips.length}/
                  {MAX_COMPARE_TRIPS} currently selected)
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#57534d]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search treks by name, region, or difficulty..."
                className="w-full rounded-[10px] border border-[#cfc8bc] bg-white pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder:text-[#57534d] focus:border-[#3f6e15] focus:outline-none focus:ring-2 focus:ring-[#3f6e15]/15"
              />
            </div>
          </div>

          {/* Region Filter Chips */}
          {regionOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRegionFilter("all")}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  regionFilter === "all"
                    ? "border-[#3f6e15] bg-[#3f6e15] text-white"
                    : "border-[#e2ddd3] bg-[#faf9f5] text-[#1f2937] hover:border-[#3f6e15]/45"
                }`}
              >
                All Regions
              </button>
              {regionOptions.map((reg) => {
                const active = regionFilter === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "border-[#3f6e15] bg-[#3f6e15] text-white"
                        : "border-[#e2ddd3] bg-[#faf9f5] text-[#1f2937] hover:border-[#3f6e15]/45"
                    }`}
                  >
                    {formatRegionChipLabel(reg)}
                  </button>
                );
              })}
            </div>
          )}

          {/* 3-Column Catalog Grid */}
          {filteredCatalog.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map((item) => {
                const isSelected = selectedSlugSet.has(item.slug);
                const disabledAdd = !isSelected && !canAddSlot;
                return (
                  <div
                    key={item.slug}
                    className={`rounded-[14px] border p-4 flex items-center gap-3.5 transition-colors ${
                      isSelected
                        ? "border-[#3f6e15]/50 bg-[#f4f8ee]/65"
                        : "border-[#e2ddd3] bg-white hover:border-[#cfc8bc]"
                    }`}
                  >
                    <Link
                      href={`/destinations/${item.slug}`}
                      className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[10px] border border-[#e2ddd3] bg-stone-200"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        href={`/destinations/${item.slug}`}
                        className="block text-sm font-bold text-[#0f172a] hover:text-[#3f6e15] truncate"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs font-medium text-[#374151] tabular-nums truncate">
                        {item.days}d · {item.maxAltitude.toLocaleString("en-US")}m ·{" "}
                        <span className="font-bold text-[#0f172a]">
                          {formatPriceUsd(item.price, item.priceUsd)}
                        </span>
                      </p>
                      <div className="pt-0.5">
                        <button
                          type="button"
                          disabled={disabledAdd}
                          title={
                            disabledAdd
                              ? `Maximum ${MAX_COMPARE_TRIPS} trips can be compared at once`
                              : undefined
                          }
                          onClick={() =>
                            isSelected
                              ? removeCompareTripSlug(item.slug)
                              : addCompareTripSlug(item.slug)
                          }
                          className={`inline-flex items-center gap-1 rounded-[8px] border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            isSelected
                              ? "border-[#3f6e15] bg-[#3f6e15] text-white hover:bg-[#315710] cursor-pointer"
                              : disabledAdd
                              ? "border-[#e2ddd3] bg-[#faf9f5] text-[#9ca3af] cursor-not-allowed"
                              : "border-[#d6d0c4] bg-[#faf9f5] text-[#111827] hover:border-[#3f6e15] hover:bg-[#f4f8ee] hover:text-[#2d520e] cursor-pointer"
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Comparing</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3 w-3" />
                              <span>Compare</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[14px] border border-dashed border-[#d6d0c4] bg-[#faf9f5] p-8 text-center text-sm font-medium text-[#374151]">
              No trips match &ldquo;{searchQuery}&rdquo;. Try clearing the search or
              switching regions.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
