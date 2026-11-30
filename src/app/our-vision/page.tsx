import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, Mountain, ShieldCheck } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { RidgeTrekkerWatermark } from "@/components/company/RidgeTrekkerWatermark";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Vision",
  description:
    "How Brothers Holidays Adventure leads responsible, Sherpa-guided Himalayan treks and expeditions out of Kathmandu with fair porter welfare and transparent pricing.",
};

const PILLARS = [
  {
    number: "01",
    icon: Compass,
    title: "Local Sherpa Leadership",
    desc: "Every trek is organized directly by licensed Nepali mountain leaders who grew up on these trails—bringing real route judgement, weather awareness, and cultural familiarity instead of outsourced agencies.",
  },
  {
    number: "02",
    icon: Mountain,
    title: "Acclimatisation Before Speed",
    desc: "High altitude rewards patience. We design measured daily ascents, rest days in acclimatisation hubs like Namche Bazaar and Samagaon, and carry calibrated pulse oximeters on every high-pass route.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Transparent Kathmandu Pricing",
    desc: "Trekkers work directly with our Thamel operations desk with honest USD tariffs covering permits, guides, porters, lodges, and domestic flights—without overseas middleman markups or hidden add-ons.",
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Trail & Community Stewardship",
    desc: "Fair wages, full porter insurance, proper alpine gear for crew, and staying at locally owned teahouses ensure your journey keeps economic value directly inside mountain villages.",
  },
];

export default function OurVisionPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Our Vision", path: "/our-vision" },
        ])}
      />

      <main className="min-h-screen bg-white text-[#111827]">
        <CompanyPageHero
          eyebrow="Company · Kathmandu, Nepal"
          title="Our Vision for Himalayan Travel"
          subtitle="Walking through the high Himalaya should leave mountain communities stronger, keep every guest safe through honest pacing, and feel personal from first email to final flight."
          imageSrc="/images/trips/hero-ama-dablam.jpg"
          imageAlt="Ama Dablam rising above sunlit Himalayan valleys in Nepal"
          objectPosition="object-top"
        />

        <div className="relative w-full overflow-hidden bg-white py-14 sm:py-16">
          <RidgeTrekkerWatermark />

          <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
            {/* Grounded Editorial Quote / Purpose Block */}
            <div className="rounded-[14px] border border-[#e7e3dc] bg-white/95 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3f6e15]">
                  Looking Ahead · 2026 &amp; Beyond
                </p>
                <p className="text-base sm:text-lg font-medium text-[#111827] leading-relaxed">
                  Small-group Himalayan trekking that trades rushed checklists for acclimatised itineraries, direct Nepali operations, and respectful partnerships across Nepal, Tibet, and Bhutan.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/destinations"
                  className="group inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-[#3f6e15]/25 bg-white pl-5 pr-2 py-2 text-[13px] font-semibold text-[#111827] transition-all duration-200 hover:border-[#3f6e15] hover:bg-[#3f6e15] hover:text-white"
                >
                  <span>Explore Open Routes</span>
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#3f6e15]/10 text-[#3f6e15] transition-colors group-hover:bg-white/20 group-hover:text-white">
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Four Practical Pillars */}
            <div className="grid sm:grid-cols-2 gap-5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.number}
                    className="rounded-[14px] border border-[#e7e3dc] bg-white/95 p-6 sm:p-7 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#faf9f6] border border-[#e7e3dc] text-[#3f6e15]">
                        <Icon className="w-4.5 h-4.5 stroke-[1.75]" />
                      </span>
                      <span className="text-xs font-semibold text-[#374151] tabular-nums">
                        {pillar.number}
                      </span>
                    </div>
                    <h2 className="font-sans text-lg font-bold text-[#111827] leading-snug">
                      {pillar.title}
                    </h2>
                    <p className="text-sm text-[#374151] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </article>
                );
              })}
            </div>

            <CompanyPagesFooterNav currentPath="/our-vision" />
          </div>
        </div>
      </main>
    </>
  );
}
