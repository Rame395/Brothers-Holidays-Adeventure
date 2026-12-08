import Link from "next/link";
import { ArrowRight, Compass, Home, MapPin, Phone } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[75vh] bg-[#faf9f7] text-[#111827] flex items-center justify-center px-5 pt-28 pb-20">
      <div className="max-w-2xl w-full rounded-3xl border border-stone-200/90 bg-white p-8 sm:p-12 text-center shadow-[0_14px_40px_-24px_rgba(17,24,39,0.18)] space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#3f6e15]/20 bg-[#3f6e15]/8 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#3f6e15]">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>404 · Trail Not Found</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#111827]">
          This Route Couldn&apos;t Be Found
        </h1>

        <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-lg mx-auto">
          The page you are looking for may have moved, been renamed, or is no
          longer available. Explore our Himalayan treks across Nepal, Tibet, and
          Bhutan below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#3f6e15] hover:bg-[#315710] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors shadow-sm"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white hover:border-[#3f6e15] hover:text-[#3f6e15] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#111827] transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Explore Destinations</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="pt-6 border-t border-stone-200/80 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-stone-600">
          <Link
            href="/destinations/country/nepal"
            className="hover:text-[#3f6e15] transition-colors"
          >
            Nepal Treks
          </Link>
          <Link
            href="/journal"
            className="hover:text-[#3f6e15] transition-colors"
          >
            Field Journal
          </Link>
          <Link
            href="/gallery"
            className="hover:text-[#3f6e15] transition-colors"
          >
            Photo Gallery
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 hover:text-[#3f6e15] transition-colors"
          >
            <Phone className="h-3 w-3" aria-hidden="true" />
            <span>Contact Kathmandu Desk</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
