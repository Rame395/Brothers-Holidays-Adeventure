"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { TripCard } from "@/components/destinations/TripCard";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import type { TripDTO } from "@/lib/types";

export function LoadMoreTripsGrid({
  trips,
  initialCount = 6,
  stepCount = 6,
  withReveal = true,
}: {
  trips: TripDTO[];
  initialCount?: number;
  stepCount?: number;
  withReveal?: boolean;
}) {
  const [visibleCount, setVisibleCount] = useState(initialCount);

  const visibleTrips = trips.slice(0, visibleCount);
  const remaining = Math.max(0, trips.length - visibleTrips.length);
  const nextBatch = Math.min(stepCount, remaining);
  const isExpanded = visibleTrips.length > initialCount;

  return (
    <div className="space-y-10">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleTrips.map((trip, i) =>
          withReveal ? (
            <ScrollReveal
              key={trip.slug}
              delay={(i % 3) * 95}
              distance={48}
              duration={780}
              className="h-full"
            >
              <TripCard trip={trip} index={i} />
            </ScrollReveal>
          ) : (
            <TripCard key={trip.slug} trip={trip} index={i} />
          )
        )}
      </div>

      {trips.length > initialCount && (
        <div className="flex flex-col items-center justify-center gap-3.5 pt-2">
          <p className="text-xs font-medium text-stone-500 tabular-nums">
            Showing{" "}
            <span className="font-semibold text-[#111827]">
              {visibleTrips.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#111827]">{trips.length}</span>{" "}
            journeys
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            {remaining > 0 && (
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((prev) =>
                    Math.min(trips.length, prev + stepCount)
                  )
                }
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#3f6e15] hover:bg-[#315710] px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors shadow-sm cursor-pointer"
              >
                <span>
                  See More ({nextBatch} more)
                </span>
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            {remaining > stepCount && (
              <button
                type="button"
                onClick={() => setVisibleCount(trips.length)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white hover:border-[#3f6e15] hover:text-[#3f6e15] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#111827] transition-colors cursor-pointer"
              >
                <span>View All ({trips.length})</span>
              </button>
            )}

            {isExpanded && (
              <button
                type="button"
                onClick={() => setVisibleCount(initialCount)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-[#faf9f7] hover:border-stone-300 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-600 transition-colors cursor-pointer"
              >
                <span>Show Less</span>
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
