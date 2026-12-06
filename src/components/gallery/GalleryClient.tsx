"use client";

import {
  Camera,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { GalleryItemDTO } from "@/lib/types";

export function GalleryClient({ items }: { items: GalleryItemDTO[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const cat = item.category || "Treks & Trails";
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [items]);

  const visibleItems = useMemo(() => {
    if (selectedCategory === "ALL") return items;
    return items.filter(
      (item) => (item.category || "Treks & Trails") === selectedCategory
    );
  }, [items, selectedCategory]);

  const activePhoto =
    lightboxIdx !== null && visibleItems[lightboxIdx]
      ? visibleItems[lightboxIdx]
      : null;

  const showPrev = useCallback(() => {
    setLightboxIdx((prev) => {
      if (prev === null || visibleItems.length === 0) return prev;
      return prev - 1 < 0 ? visibleItems.length - 1 : prev - 1;
    });
  }, [visibleItems.length]);

  const showNext = useCallback(() => {
    setLightboxIdx((prev) => {
      if (prev === null || visibleItems.length === 0) return prev;
      return prev + 1 >= visibleItems.length ? 0 : prev + 1;
    });
  }, [visibleItems.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIdx, showPrev, showNext]);

  if (items.length === 0) {
    return (
      <div className="rounded-[14px] border border-dashed border-[#d6d0c4] bg-white px-6 py-16 text-center">
        <Camera className="h-10 w-10 text-[#3f6e15]/50 mx-auto mb-3" />
        <h2 className="font-heading text-xl font-bold text-[#111827]">
          Expedition Photos Coming Soon
        </h2>
        <p className="mt-2 max-w-md mx-auto text-sm text-[#57534d]">
          Our Kathmandu team is curating high-resolution photography from Everest,
          Annapurna, Manaslu, and Langtang.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e3dc] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setLightboxIdx(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-[8px] border px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
              selectedCategory === "ALL"
                ? "border-[#3f6e15] bg-[#3f6e15] text-white shadow-xs"
                : "border-[#e7e3dc] bg-white text-[#1c1917] hover:border-[#3f6e15]/50 hover:text-[#3f6e15]"
            }`}
          >
            <span>All Photos</span>
            <span
              className={`text-[11px] tabular-nums ${
                selectedCategory === "ALL" ? "text-white/80" : "text-[#78716c]"
              }`}
            >
              {items.length}
            </span>
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setLightboxIdx(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-[8px] border px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-[#3f6e15] bg-[#3f6e15] text-white shadow-xs"
                    : "border-[#e7e3dc] bg-white text-[#1c1917] hover:border-[#3f6e15]/50 hover:text-[#3f6e15]"
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? "text-white/80" : "text-[#78716c]"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#57534d] tabular-nums">
          Showing {visibleItems.length}{" "}
          {visibleItems.length === 1 ? "photograph" : "photographs"}
        </p>
      </div>

      {/* Editorial Masonry Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
        {visibleItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            aria-label={`View ${item.title}`}
            className="break-inside-avoid mb-5 block w-full text-left group relative overflow-hidden rounded-[12px] border border-[#e7e3dc] bg-white shadow-[0_6px_22px_-12px_rgba(7,16,24,0.16)] hover:shadow-[0_18px_42px_-14px_rgba(7,16,24,0.28)] transition-all duration-300 cursor-pointer"
          >
            <div className="relative overflow-hidden bg-[#efece6]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-auto block object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />

              {/* Subtle Hover Overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071018]/85 via-[#071018]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-[5px] bg-white/90 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#111827]">
                    {item.category}
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#111827] shadow-xs">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div>
                  <p className="font-heading text-[16px] font-bold text-white leading-snug">
                    {item.title}
                  </p>
                  {item.location && (
                    <p className="mt-1 flex items-center gap-1 text-[12px] text-white/85">
                      <MapPin className="h-3 w-3 text-[#9ad65c] shrink-0" />
                      <span>{item.location}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Clean Mobile/Always-Visible Footer Metadata */}
            <div className="px-4 py-3 flex items-center justify-between gap-2 sm:hidden">
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-[#111827] truncate">
                  {item.title}
                </p>
                {item.location && (
                  <p className="text-[11.5px] text-[#57534d] truncate">
                    {item.location}
                  </p>
                )}
              </div>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3f6e15] shrink-0">
                {item.category}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#071018]/94 backdrop-blur-sm p-4 sm:p-6"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 text-white">
            <div className="flex items-center gap-3">
              <span className="rounded-[5px] bg-[#3f6e15] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                {activePhoto.category}
              </span>
              <span className="font-mono text-xs text-white/70 tabular-nums">
                {lightboxIdx + 1} / {visibleItems.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Center Image + Nav Arrows */}
          <div className="relative flex-1 flex items-center justify-center my-3 min-h-0">
            {visibleItems.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="absolute left-1 sm:left-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-[#071018]/75 text-white hover:bg-[#3f6e15] hover:border-[#3f6e15] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.title}
              className="max-h-full max-w-full rounded-[8px] object-contain shadow-2xl"
            />

            {visibleItems.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="absolute right-1 sm:right-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-[#071018]/75 text-white hover:bg-[#3f6e15] hover:border-[#3f6e15] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Bottom Caption Bar */}
          <div className="mx-auto max-w-2xl text-center text-white">
            <h3 className="font-heading text-lg sm:text-xl font-bold">
              {activePhoto.title}
            </h3>
            {activePhoto.location && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#9ad65c]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{activePhoto.location}</span>
              </p>
            )}
            {activePhoto.caption && (
              <p className="mt-2 text-xs sm:text-sm text-white/80 leading-relaxed">
                {activePhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
