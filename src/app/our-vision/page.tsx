import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, Mountain, ShieldCheck } from "lucide-react";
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

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Our Team", href: "/about#our-team" },
  { label: "Responsible Travel", href: "/about#responsible-travel" },
  { label: "Legal Documents", href: "/legal-documents" },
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

      <main className="min-h-screen bg-[#faf9f6] text-[#111827] pt-24 sm:pt-32 pb-20">
        {/* Header Band */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="space-y-4 border-b border-[#e7e3dc] pb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#3f6e15]">
              Company · Kathmandu, Nepal
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold uppercase tracking-wide text-[#111827] leading-tight">
              Our Vision for Himalayan Travel
            </h1>
            <p className="text-base sm:text-lg text-[#374151] max-w-3xl leading-relaxed">
              We built Brothers Holidays Adventure in Thamel around one clear conviction: walking through the high Himalaya should leave mountain communities stronger, keep every guest safe through honest pacing, and feel personal from your first email to your final flight out of Kathmandu.
            </p>
          </div>
        </section>

        {/* Grounded Editorial Quote / Purpose Block */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mt-10">
          <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f05e25]">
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
        </section>

        {/* Four Practical Pillars */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mt-10">
          <div className="grid sm:grid-cols-2 gap-5">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.number}
                  className="rounded-[14px] border border-[#e7e3dc] bg-white p-6 sm:p-7 space-y-3"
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
        </section>

        {/* Related Company Navigation */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 mt-12">
          <div className="rounded-[14px] border border-[#e7e3dc] bg-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#374151]">
              More From Our Company
            </span>
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
              {COMPANY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[#111827] hover:text-[#3f6e15] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
