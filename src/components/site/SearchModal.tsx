"use client";

import { ArrowRight, Compass, MapPin, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatPriceUsd } from "@/lib/booking";
import type {
  DestinationRegionDTO,
  NavTripDTO,
  TripCategoryDTO,
} from "@/lib/types";

interface SearchModalProps {
  onClose: () => void;
  trips: NavTripDTO[];
  regions: DestinationRegionDTO[];
  categories: TripCategoryDTO[];
}

export function SearchModal({
  onClose,
  trips,
  regions,
  categories,
}: SearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  // Focus input, lock background scroll, and close on Escape or outside click
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (panelRef.current && target && !panelRef.current.contains(target)) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleGlobalKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose]);

  // Build active region chips with real live trip counts
  const regionChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const trip of trips) {
      if (trip.region) {
        counts.set(trip.region, (counts.get(trip.region) ?? 0) + 1);
      }
    }

    return regions
      .filter((r) => r.isActive !== false && (counts.get(r.slug) ?? 0) > 0)
      .map((r) => ({
        slug: r.slug,
        name: r.name,
        count: counts.get(r.slug) ?? 0,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [regions, trips]);

  const regionNameMap = useMemo(
    () => new Map(regions.map((r) => [r.slug, r.name])),
    [regions]
  );

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);

    const pool = selectedRegion
      ? trips.filter((t) => t.region === selectedRegion)
      : trips;

    if (tokens.length === 0) {
      return pool.slice(0, 8);
    }

    return pool
      .filter((t) => {
        const regionName = t.region ? regionNameMap.get(t.region) ?? "" : "";
        const catNames = t.categories
          .map((slug) => categoryNameMap.get(slug) ?? slug)
          .join(" ");
        const haystack = [
          t.name,
          t.area,
          regionName,
          t.region ?? "",
          t.country,
          catNames,
          `${t.days} days`,
          `${t.days}d`,
          `${t.maxAltitude}m`,
        ]
          .join(" ")
          .toLowerCase();

        return tokens.every((tok) => haystack.includes(tok));
      })
      .slice(0, 12);
  }, [query, selectedRegion, trips, regionNameMap, categoryNameMap]);

  const safeHighlight =
    filteredTrips.length > 0
      ? Math.min(highlightedIndex, filteredTrips.length - 1)
      : -1;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (filteredTrips.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev + 1 >= filteredTrips.length ? 0 : prev + 1
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev - 1 < 0 ? filteredTrips.length - 1 : prev - 1
      );
    } else if (e.key === "Enter" && safeHighlight >= 0) {
      e.preventDefault();
      const chosen = filteredTrips[safeHighlight];
      if (chosen) {
        onClose();
        router.push(`/destinations/${chosen.slug}`);
      }
    }
  };

  const activeRegionLabel = selectedRegion
    ? regionNameMap.get(selectedRegion) ?? selectedRegion
    : null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search treks, regions, and expeditions"
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-start justify-center bg-[#071018]/65 backdrop-blur-xs px-3 sm:px-5 pt-[7vh] sm:pt-[11vh]"
    >
      <div
        ref={panelRef}
        className="w-full max-w-[560px] max-h-[72vh] flex flex-col overflow-hidden rounded-[12px] border border-[#e7e3dc] bg-white shadow-[0_24px_64px_-16px_rgba(7,16,24,0.45)]"
      >
        {/* Top Search Input Row */}
        <div className="flex items-center gap-2.5 border-b border-[#efece6] px-4 py-2.5 bg-white">
          <Search className="h-4 w-4 text-[#3f6e15] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlightedIndex(0);
            }}
            placeholder="Search Everest, Annapurna, Manaslu, or days..."
            aria-label="Search treks, regions, or days"
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#111827] placeholder:text-[#78716c] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setHighlightedIndex(0);
                inputRef.current?.focus();
              }}
              className="rounded-[6px] px-2 py-0.5 text-[11px] font-medium text-[#57534d] hover:bg-[#f4f2ec] hover:text-[#111827] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-7 w-7 place-items-center rounded-[6px] border border-[#e7e3dc] text-[#57534d] hover:border-[#3f6e15]/40 hover:bg-[#f7f5f0] hover:text-[#111827] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#efece6]">
          {/* Explore by Region Chips */}
          {regionChips.length > 0 && (
            <div className="px-4 py-3 bg-[#faf9f6]/60">
              <div className="flex items-center justify-between gap-3 mb-2">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#57534d]">
                  Explore by Region
                </p>
                {selectedRegion && (
                  <div className="flex items-center gap-3 text-[11.5px]">
                    <Link
                      href={`/destinations/region/${selectedRegion}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 font-medium text-[#3f6e15] hover:underline"
                    >
                      <span>Open {activeRegionLabel} page</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRegion(null);
                        setHighlightedIndex(0);
                      }}
                      className="text-[#57534d] hover:text-[#111827] cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {regionChips.map((region) => {
                  const active = selectedRegion === region.slug;
                  return (
                    <button
                      key={region.slug}
                      type="button"
                      onClick={() => {
                        setSelectedRegion((prev) =>
                          prev === region.slug ? null : region.slug
                        );
                        setHighlightedIndex(0);
                        inputRef.current?.focus();
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-[7px] border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-[#3f6e15] bg-[#3f6e15] text-white shadow-xs"
                          : "border-[#e7e3dc] bg-white text-[#1c1917] hover:border-[#3f6e15]/50 hover:text-[#3f6e15]"
                      }`}
                    >
                      <span>{region.name}</span>
                      <span
                        className={`text-[10.5px] tabular-nums ${
                          active ? "text-white/80" : "text-[#78716c]"
                        }`}
                      >
                        {region.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Trips Results List */}
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-between px-2 mb-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#57534d]">
                {query.trim() || activeRegionLabel
                  ? `${activeRegionLabel ? `${activeRegionLabel} ` : ""}Results (${filteredTrips.length})`
                  : "Popular Trips"}
              </p>
              <Link
                href="/destinations"
                onClick={onClose}
                className="text-[11.5px] font-medium text-[#3f6e15] hover:underline"
              >
                All {trips.length} trips →
              </Link>
            </div>

            {filteredTrips.length > 0 ? (
              <ul className="space-y-0.5">
                {filteredTrips.map((trip, idx) => {
                  const isHighlighted = idx === safeHighlight;
                  const regionLabel = trip.region
                    ? regionNameMap.get(trip.region) ?? trip.area
                    : trip.area;

                  return (
                    <li key={trip.slug}>
                      <Link
                        href={`/destinations/${trip.slug}`}
                        onClick={onClose}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        className={`group flex items-center justify-between gap-3 rounded-[8px] px-2 py-2 transition-colors ${
                          isHighlighted
                            ? "bg-[#f3f7ee] ring-1 ring-[#3f6e15]/25"
                            : "hover:bg-[#faf9f6]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative h-10 w-16 rounded-[5px] overflow-hidden bg-[#efece6] shrink-0">
                            <Image
                              src={trip.image}
                              alt={trip.name}
                              fill
                              sizes="64px"
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-[13.5px] font-semibold truncate transition-colors ${
                                isHighlighted
                                  ? "text-[#3f6e15]"
                                  : "text-[#111827] group-hover:text-[#3f6e15]"
                              }`}
                            >
                              {trip.name}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-[#57534d]">
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="h-3 w-3 text-[#3f6e15]/70 shrink-0" />
                                {regionLabel}
                              </span>
                              <span className="text-[#d6d0c4]">·</span>
                              <span className="tabular-nums">
                                {trip.days} {trip.days === 1 ? "day" : "days"}
                              </span>
                              {trip.maxAltitude > 0 && (
                                <>
                                  <span className="text-[#d6d0c4] hidden sm:inline">
                                    ·
                                  </span>
                                  <span className="tabular-nums hidden sm:inline">
                                    {trip.maxAltitude.toLocaleString()} m
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[13px] font-semibold text-[#3f6e15] tabular-nums">
                            {formatPriceUsd(trip.price, trip.priceUsd)}
                          </p>
                          <p className="text-[10px] text-[#78716c]">
                            per person
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="py-8 px-4 text-center">
                <Compass className="h-6 w-6 text-[#3f6e15]/50 mx-auto mb-2" />
                <p className="text-[13.5px] font-medium text-[#111827]">
                  No matching treks found
                </p>
                <p className="mt-1 text-[12px] text-[#57534d]">
                  Try another keyword (like &ldquo;Everest&rdquo;, &ldquo;Annapurna&rdquo;, or &ldquo;12 days&rdquo;) or clear your region filter.
                </p>
                <div className="mt-3.5 flex items-center justify-center gap-2.5">
                  {(query || selectedRegion) && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setSelectedRegion(null);
                        inputRef.current?.focus();
                      }}
                      className="rounded-[7px] border border-[#e7e3dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#111827] hover:border-[#3f6e15] cursor-pointer"
                    >
                      Reset filters
                    </button>
                  )}
                  <Link
                    href="/destinations"
                    onClick={onClose}
                    className="rounded-[7px] bg-[#3f6e15] hover:bg-[#315710] px-3.5 py-1.5 text-[12px] font-medium text-white"
                  >
                    Browse all trips
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Subtle Keyboard Footer */}
        <div className="hidden sm:flex items-center justify-between border-t border-[#efece6] bg-[#faf9f6] px-4 py-2 text-[10.5px] text-[#78716c]">
          <div className="flex items-center gap-4">
            <span>
              <kbd className="rounded border border-[#d6d0c4] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#44403c]">
                ↑↓
              </kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-[#d6d0c4] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#44403c]">
                Enter
              </kbd>{" "}
              open trip
            </span>
            <span>
              <kbd className="rounded border border-[#d6d0c4] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#44403c]">
                Esc
              </kbd>{" "}
              close
            </span>
          </div>
          <span>Kathmandu Sherpa-Led Expeditions</span>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalContent, document.body);
}
