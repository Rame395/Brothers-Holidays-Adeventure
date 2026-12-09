import Link from "next/link";
import type { Metadata } from "next";
import MirrorHighRoutes from "@/components/MirrorHighRoutes";
import CategoryTripsShowcase from "@/components/home/CategoryTripsShowcase";
import JourneyPeopleSection from "@/components/home/JourneyPeopleSection";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import TrekkingRegions from "@/components/home/TrekkingRegions";
import BookingProcessSection from "@/components/home/BookingProcessSection";
import LatestJournalSection from "@/components/home/LatestJournalSection";
import ClientReviewsSection from "@/components/home/ClientReviewsSection";
import { Hero } from "@/components/hero/Hero";
import { AlpineBackdrop } from "@/components/site/AlpineBackdrop";
import { ParallaxBackdrop } from "@/components/motion/ParallaxBackdrop";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getDestinationTaxonomy,
  getHomeReviews,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { buildHomeJsonLd, buildPageMetadata } from "@/lib/seo";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  ShieldCheck,
} from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/", {
    title:
      "Brother Holidays | Nepal Trekking & Himalayan Expeditions — BROTHERS Holidays Adventure",
    keywords: [
      "Brother Holiday",
      "Brother Holidays",
      "Brothers Holidays",
      "BROTHERS Holidays Adventure",
      "Nepal trekking",
      "Himalayan expeditions",
      "Everest Base Camp Trek",
      "Annapurna Circuit",
      "Manaslu Circuit",
    ],
  });
}

export default async function HomePage() {
  const [allTrips, homeReviews, taxonomy, journalPosts, settings] =
    await Promise.all([
      getPublishedTrips(),
      getHomeReviews(),
      getDestinationTaxonomy(),
      getPublishedJournalPosts(),
      getSiteSettings(),
    ]);
  const featured = allTrips.filter((t) => t.isFeatured);
  const featuredIds = new Set(featured.map((t) => t.id));
  const extraTreks = allTrips.filter(
    (t) => !featuredIds.has(t.id) && t.categories.includes("trekking")
  );
  let spotlightTrips = [...featured, ...extraTreks].slice(0, 10);
  if (spotlightTrips.length < 6) {
    const usedIds = new Set(spotlightTrips.map((t) => t.id));
    spotlightTrips = [
      ...spotlightTrips,
      ...allTrips.filter((t) => !usedIds.has(t.id)),
    ].slice(0, 10);
  }

  return (
    <div className="flex flex-col w-full relative">
      <JsonLd data={buildHomeJsonLd(spotlightTrips, homeReviews, settings)} />
      {/* SECTION 1: HIMALAYAN HERO + ANIMATED SUSPENSION BRIDGE REVEAL */}
      <Hero />

      {/* CINEMATIC EXPANDING SHEET HANDOFF + CATEGORY-TABBED ADVENTURE SHOWCASE */}
      <div id="hero-handoff-sheet" className="relative z-30 w-full bg-white">
        <CategoryTripsShowcase
          categories={taxonomy.categories}
          trips={allTrips}
        />
      </div>

      {/* SECTION 1C: EDITORIAL PEOPLE BEHIND YOUR JOURNEY + PARALLAX CARDS */}
      <JourneyPeopleSection tripCount={allTrips.length} />

      {/* SECTION 2: SELECTED HIGH ROUTES DIRECTORY PREVIEW */}
      <MirrorHighRoutes trips={spotlightTrips} totalCount={allTrips.length} />

      {/* SECTION 3: WHY CHOOSE US (SHERPA HERITAGE & PARALLAX MOUNTAIN) */}
      <WhyChooseUs />

      {/* SECTION 4: TREKKING REGIONS CAROUSEL */}
      <TrekkingRegions regions={taxonomy.regions} trips={allTrips} />

      {/* SECTION 5: CINEMATIC INTERLUDE: ABOVE THE CLOUDS */}
      <section className="relative w-full overflow-hidden bg-white h-[44vw] min-h-[360px] max-h-[560px] flex items-center justify-center">
        <AlpineBackdrop
          imageSrc="/images/trips/hero-ama-dablam.jpg"
          imageAlt="Ama Dablam rising above Himalayan cloud sea"
          variant="cinematic"
          objectPosition="object-top"
          showMistWave
          showStarGrain
        />
        <ScrollReveal
          direction="scale"
          distance={44}
          className="relative z-20 max-w-4xl mx-auto px-6 text-center space-y-3"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7dd3fc] drop-shadow-sm">
            27°51′N · 86°51′E · HIGH HIMALAYA
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl text-white font-bold tracking-wide leading-tight drop-shadow-[0_4px_24px_rgba(7,21,38,0.65)]">
            “Beyond the valleys, where the trail rises above the clouds.”
          </h2>
        </ScrollReveal>
      </section>

      {/* SECTION 7: HOW BOOKING WORKS (SIMPLE 4-STEP EXPEDITION PROCESS) */}
      <BookingProcessSection />

      {/* SECTION 7A: LATEST BLOGS & FIELD JOURNAL (1 BIG + 3 COMPACT) */}
      <LatestJournalSection posts={journalPosts} />

      {/* SECTION 7B: CLIENT REVIEWS & TRAVELLER TESTIMONIALS */}
      <ClientReviewsSection
        reviews={homeReviews}
        tripOptions={allTrips.map((t) => ({ id: t.id, name: t.name }))}
      />

      {/* SECTION 8: CLOSING CALL TO ACTION */}
      <section className="w-full relative overflow-hidden py-16 sm:py-20 lg:py-24 bg-[#081207] border-t border-white/10">
        <ParallaxBackdrop
          imageSrc="/images/cta-himalaya-bg.jpg"
          imageAlt="Himalayan peaks at twilight"
          speed={115}
          kenBurns
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,22,8,0.88) 0%, rgba(16,32,11,0.72) 50%, rgba(8,18,7,0.96) 100%)",
          }}
        />
        {/* Ambient Alpine Glow Orbs */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute -top-12 left-1/4 z-10 h-64 w-64 rounded-full bg-[#3f6e15]/30 blur-3xl animate-cta-aura"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute bottom-12 right-1/4 z-10 h-72 w-72 rounded-full bg-[#3f6e15]/25 blur-3xl animate-cta-aura"
          style={{ animationDelay: "3s" }}
        />

        {/* Smooth White Top Fade into Trail Banner */}
        <div
          aria-hidden="true"
          className="absolute -top-px inset-x-0 h-16 sm:h-24 z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, #ffffff 0%, rgba(255,255,255,0.55) 35%, transparent 100%)",
          }}
        />

        <div className="relative z-20 max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-12">
          <ScrollReveal direction="up" distance={48} className="space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/12 lg:bg-white/10 lg:backdrop-blur-md px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#a3cf75] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#8bc34a] animate-pulse" />
              <span>2026 / 2027 Himalayan Seasons · Spring &amp; Autumn Open</span>
            </div>

            <h2 className="font-heading text-4xl sm:text-6xl lg:text-[64px] text-white font-bold tracking-tight leading-[1.03] drop-shadow-sm">
              Ready to step onto the{" "}
              <span className="italic text-[#a3cf75]">trail?</span>
            </h2>

            <p className="text-white/80 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Clear USD pricing, in-house government permits, and senior Sherpa
              guides leading small groups from Lukla or Pokhara back to
              Kathmandu.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link
                href="/destinations"
                className="group w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#3f6e15] hover:bg-[#315710] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-300 shadow-lg shadow-black/25 hover:-translate-y-0.5 hover:shadow-xl"
              >
                <Calendar className="w-4 h-4" />
                <span>Browse All Trips</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/journal"
                className="group w-full sm:w-auto px-8 py-3.5 rounded-full border border-white/25 bg-white/12 lg:bg-white/10 lg:backdrop-blur-md hover:bg-white/18 hover:border-[#a3cf75]/60 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-300 hover:-translate-y-0.5"
              >
                <BookOpen className="w-4 h-4 text-[#a3cf75]" />
                <span>Read Field Journal</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>

          {/* 3-Card Frosted Glass Expedition Promise Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 text-left">
            {[
              {
                icon: Award,
                title: "Direct Kathmandu Pricing",
                desc: "Transparent USD tariffs with zero international agency markups or hidden trail fees.",
                delay: 0,
              },
              {
                icon: Compass,
                title: "Permits & Flight Desk",
                desc: "TIMS, national park, restricted permits, and priority Lukla flight coordination.",
                delay: 110,
              },
              {
                icon: ShieldCheck,
                title: "Senior Sherpa Safety",
                desc: "Daily pulse-oximeter checks, conservative pacing, and 24/7 Thamel rescue backup.",
                delay: 220,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delay={item.delay} distance={36}>
                  <div className="h-full rounded-2xl border border-white/12 bg-white/[0.08] lg:bg-white/[0.06] lg:backdrop-blur-md p-5 sm:p-6 hover:-translate-y-1 hover:border-[#a3cf75]/45 hover:bg-white/[0.1] transition-all duration-300 space-y-2.5">
                    <div className="h-10 w-10 rounded-xl bg-[#3f6e15]/30 border border-[#a3cf75]/35 text-[#a3cf75] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-white tracking-wide">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>

        {/* Crisp Ridge Silhouette Transition into Footer Skyline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px inset-x-0 z-20 text-white"
        >
          <svg
            viewBox="0 0 1440 56"
            preserveAspectRatio="none"
            className="w-full h-8 sm:h-12 fill-current block"
          >
            <path d="M0,56 L0,38 L140,18 L280,42 L450,14 L630,36 L810,8 L990,34 L1170,12 L1330,32 L1440,22 L1440,56 Z" />
          </svg>
        </div>
      </section>
    </div>
  );
}
