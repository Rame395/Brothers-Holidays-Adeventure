import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, Mountain, Users } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { RidgeTrekkerWatermark } from "@/components/company/RidgeTrekkerWatermark";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Responsible Travel",
  description:
    "Ethical porter welfare, Leave No Trace trail stewardship, 20 kg load limits, and community-owned Himalayan teahouse partnerships at Brothers Holidays Adventure.",
};

const COMMITMENTS = [
  {
    icon: HeartHandshake,
    code: "IPPG Aligned",
    title: "Ethical Porter Welfare & Load Limits",
    desc: "Following International Porter Protection Group (IPPG) guidelines, every porter receives a fair living wage, windproof alpine clothing, sunglasses, warm boots, emergency medical evacuation cover, and a strict 20 kg duffel maximum.",
  },
  {
    icon: Leaf,
    code: "Clean Trails",
    title: "Leave No Trace & Plastic Reduction",
    desc: "We pack out all non-biodegradable expedition waste back to trailhead sorting points, encourage SteriPEN/filtered bottle refills instead of single-use plastic water bottles, and protect fragile alpine streams.",
  },
  {
    icon: Users,
    code: "Local Economy",
    title: "Family-Owned Mountain Teahouses",
    desc: "Rather than routing income to outside chains, our departures stay at locally owned lodges and hire regional porters and yak herders so tourism sustains each valley we cross.",
  },
  {
    icon: Mountain,
    code: "Cultural Care",
    title: "Respecting Sacred Peaks & Heritage",
    desc: "Briefings include local monastery etiquette, prayer-wall passing traditions, wildlife buffer zones in Sagarmatha and Langtang, and respectful community photography.",
  },
];

const IMPACT_STATS = [
  { value: "20 kg", label: "Strict Porter Load Maximum" },
  { value: "100%", label: "Insured & Equipped Crew" },
  { value: "1:6", label: "Intimate Guide-to-Guest Ratio" },
  { value: "Local", label: "Teahouse & Village Partners" },
];

export default function ResponsibleTravelPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Responsible Travel", path: "/responsible-travel" },
        ])}
      />

      <main className="min-h-screen bg-white text-[#111827]">
        <CompanyPageHero
          eyebrow="Stewardship & Ethics · Nepal Himalaya"
          title="Responsible Travel"
          subtitle="Walking lightly through fragile mountain ecosystems while protecting the dignity, safety, and livelihoods of the people who make every expedition possible."
          imageSrc="/images/trips/manaslu.jpg"
          imageAlt="Ancient stone stupas along the peaceful Manaslu trekking trail in Nepal"
        />

        {/* Editorial Content with Signature Ridge & Trekker Watermark */}
        <section className="relative w-full overflow-hidden bg-white py-16 sm:py-20">
          <RidgeTrekkerWatermark flip />

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
            {/* 4 Key Commitments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {COMMITMENTS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-[#e7e3dc] bg-white/95 p-6 sm:p-7 space-y-3.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="h-10 w-10 rounded-xl bg-[#3f6e15]/10 text-[#3f6e15] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="rounded-full bg-[#faf9f6] border border-[#e7e3dc] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#3f6e15]">
                        {item.code}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl font-bold text-[#111827]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#374151] leading-relaxed">
                      {item.desc}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Compact Impact Metrics */}
            <div className="rounded-2xl border border-[#e7e3dc] bg-white/95 p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 shadow-2xs">
              {IMPACT_STATS.map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <p className="font-serif text-3xl sm:text-4xl font-bold text-[#3f6e15]">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#374151]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom Callout */}
            <div className="rounded-2xl border border-[#e7e3dc] bg-white/95 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <p className="font-heading text-xl font-bold text-[#111827]">
                  Travel responsibly with our Kathmandu &amp; Khumbu team
                </p>
                <p className="text-sm text-[#374151]">
                  Every departure includes pre-trip reusable water filtration guidance and direct porter welfare compliance.
                </p>
              </div>
              <Link
                href="/destinations"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3f6e15] hover:bg-[#315710] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors shrink-0"
              >
                <span>Explore Responsible Treks</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <CompanyPagesFooterNav currentPath="/responsible-travel" />
          </div>
        </section>
      </main>
    </>
  );
}
