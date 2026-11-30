import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  MapPin,
  Mountain,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { RidgeTrekkerWatermark } from "@/components/company/RidgeTrekkerWatermark";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Why Brothers Holidays",
  description:
    "Discover why trekkers choose Brothers Holidays Adventure: Sherpa mountain leadership, honest Kathmandu direct USD pricing, safe acclimatisation, and 24/7 trail support.",
};

const ADVANTAGES = [
  {
    icon: Compass,
    title: "Seasoned Local Leadership",
    desc: "Born and trained in Nepal's high valleys, our licensed Sherpa guides know every pass, teahouse host, and weather shift firsthand.",
  },
  {
    icon: Mountain,
    title: "Conservative Acclimatization",
    desc: "We follow UIAA high-altitude pacing with built-in acclimatization days so you enjoy high passes safely without rushed ascents.",
  },
  {
    icon: ShieldCheck,
    title: "Safety, Oximetry & Rescue Link",
    desc: "Calibrated pulse oximeters, Garmin inReach satellite checks, and 24/7 Thamel rescue coordination keep every trekker protected.",
  },
  {
    icon: MapPin,
    title: "Transparent Direct Pricing",
    desc: "Book directly with our Kathmandu operations desk with an itemized USD tariff covering permits, flights, lodges, and crew—zero overseas markups.",
  },
  {
    icon: HeartHandshake,
    title: "Ethical Crew & Porter Welfare",
    desc: "Strict IPPG weight caps, full medical insurance, fair living wages, and cold-weather alpine kit for every guide and porter.",
  },
  {
    icon: Radio,
    title: "Small-Group Personal Pacing",
    desc: "Tight guide-to-guest ratios and flexible daily stage adjustments built around your photography stops, rest needs, and weather windows.",
  },
];

export default function WhyBrothersHolidaysPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Why Brothers Holidays", path: "/why-brothers-holidays" },
        ])}
      />

      <main className="min-h-screen bg-white text-[#111827]">
        <CompanyPageHero
          eyebrow="The Brothers Difference · Thamel, Kathmandu"
          title="Why Brothers Holidays"
          subtitle="Direct Kathmandu outfitting built by mountain guides rather than middlemen—combining conservative altitude safety with warm local hospitality."
          imageSrc="/images/trips/annapurna.jpg"
          imageAlt="Annapurna snow peaks glowing in crisp morning light along Nepal's trekking trails"
        />

        {/* Core Pillars Grid over Signature Ridge & Trekker Watermark */}
        <section className="relative w-full overflow-hidden bg-white py-16 sm:py-20">
          <RidgeTrekkerWatermark />

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3f6e15]">
                Six Pillars of Every Expedition
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold uppercase tracking-wide text-[#111827]">
                Crafted Around Safety &amp; Honesty
              </h2>
              <p className="text-sm sm:text-base text-[#374151] leading-relaxed">
                From Lukla airstrip coordination to your final celebratory dinner in Kathmandu, every trip detail stays accountable to the people actually walking beside you.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-9">
              {ADVANTAGES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-[#e7e3dc]/85 bg-white/90 p-5 shadow-2xs"
                  >
                    <div className="w-12 h-12 rounded-[12px] bg-[#faf9f6] border border-[#e7e3dc] text-[#3f6e15] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <h3 className="font-heading text-lg font-bold text-[#111827]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#374151] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Direct Operator Promise Box */}
            <div className="rounded-2xl border border-[#e7e3dc] bg-white/95 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3f6e15]">
                  Direct Nepal Operator Guarantee
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#111827]">
                  Ready to plan with our Kathmandu desk?
                </h2>
                <p className="text-sm text-[#374151] leading-relaxed">
                  Compare open departures or request a custom private itinerary with transparent permit, domestic flight, and guide breakdown.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/destinations"
                  className="inline-flex items-center gap-2 rounded-full bg-[#3f6e15] hover:bg-[#315710] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
                >
                  <span>Browse Routes</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#e7e3dc] bg-[#faf9f6] hover:border-[#3f6e15] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#111827] hover:text-[#3f6e15] transition-colors"
                >
                  <span>Plan a Custom Trek</span>
                </Link>
              </div>
            </div>

            <CompanyPagesFooterNav currentPath="/why-brothers-holidays" />
          </div>
        </section>
      </main>
    </>
  );
}
