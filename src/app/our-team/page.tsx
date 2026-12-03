import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, Radio, ShieldCheck } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { CompanyPagesFooterNav } from "@/components/company/CompanyPagesFooterNav";
import { RidgeTrekkerWatermark } from "@/components/company/RidgeTrekkerWatermark";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedTeamMembers } from "@/lib/data";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the licensed Sherpa expedition leaders, senior trekking guides, and Kathmandu operations crew at Brothers Holidays Adventure.",
};

const FALLBACK_TEAM = [
  {
    id: "pasang-dawa-sherpa",
    name: "Pasang Dawa Sherpa",
    role: "Head of Expeditions · Everest & Manaslu",
    experience: "14 Years Guiding · 6× Sagarmatha Summits",
    image: "/images/trips/peak.jpg",
    alt: "High Himalayan peak ascent in the Solu-Khumbu region led by senior Sherpa guides",
    quote:
      "The mountain gives you the summit only when you bring humility and correct pacing. We never rush.",
  },
  {
    id: "tenzing-norbu-lama",
    name: "Tenzing Norbu Lama",
    role: "Senior Trekking Lead · Annapurna & Langtang",
    experience: "11 Years Guiding · High Pass Specialist",
    image: "/images/trips/annapurna.jpg",
    alt: "Annapurna mountain amphitheater bathed in crisp alpine daylight in Nepal",
    quote:
      "Every guest arrives with questions. Our role is to ensure they return with lifelong memories and total safety.",
  },
  {
    id: "dawa-yangzum",
    name: "Dawa Yangzum",
    role: "Logistics Lead & Wilderness Medic",
    experience: "9 Years Experience · Wilderness Certified",
    image: "/images/trips/gokyo.jpg",
    alt: "Turquoise glacial lakes beneath Cho Oyu along the Gokyo high trail in Nepal",
    quote:
      "Acclimatization is chemistry and discipline. We track oxygen saturation daily so your body adapts with ease.",
  },
];

const FIELD_STANDARDS = [
  {
    icon: ShieldCheck,
    title: "IFMGA & NNMGA Certified Leaders",
    desc: "Lead guides carry official Nepal Mountaineering Association, Trekking Guide, and Ministry of Tourism credentials.",
  },
  {
    icon: Radio,
    title: "Wilderness First Aid & Oximetry",
    desc: "Twice-daily blood-oxygen screening, satellite communication backup, and rapid Kathmandu helicopter rescue coordination.",
  },
  {
    icon: HeartHandshake,
    title: "Direct Full-Time Crew",
    desc: "Zero subcontracting—our guides and porters work year-round with our Thamel operations family on fair wage contracts.",
  },
];

export default async function OurTeamPage() {
  const dbTeam = await getPublishedTeamMembers();
  const teamMembers =
    dbTeam.length > 0
      ? dbTeam.map((m) => ({
          id: m.id,
          name: m.name,
          role: m.role,
          experience: m.experience || "Himalayan Expedition Team",
          image: m.imageUrl,
          alt: `${m.name} — ${m.role}`,
          quote:
            m.quote ||
            "Dedicated local leadership focused on safe pacing and genuine mountain hospitality.",
        }))
      : FALLBACK_TEAM;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Company", path: "/about" },
          { name: "Our Team", path: "/our-team" },
        ])}
      />

      <main className="min-h-screen bg-white text-[#111827]">
        <CompanyPageHero
          eyebrow="Kathmandu & Khumbu Field Crew"
          title="Our Mountain Team"
          subtitle="Senior Sherpa climbers, government-licensed trekking guides, wilderness medics, and Thamel operations staff who lead every departure directly."
          imageSrc="/images/trips/peak.jpg"
          imageAlt="High Himalayan ridge ascent led by Brothers Holidays Adventure mountain guides"
        />

        {/* Roster Section with Signature Ridge & Trekker Watermark */}
        <section className="relative w-full overflow-hidden bg-white py-16 sm:py-20">
          <RidgeTrekkerWatermark />

          <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3f6e15]">
                Veteran Leadership
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold uppercase tracking-wide text-[#111827]">
                The Guides Leading Your Trail
              </h2>
              <p className="text-sm sm:text-base text-[#374151] leading-relaxed">
                Raised in the Khumbu, Manaslu, and Langtang valleys, our crew blends multi-generational route knowledge with international mountain safety standards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-start">
              {teamMembers.map((member) => (
                <article
                  key={member.id}
                  className="group overflow-hidden rounded-[14px] border border-[#e7e3dc] bg-white shadow-[0_8px_28px_-14px_rgba(17,24,39,0.12)] hover:shadow-[0_18px_40px_-16px_rgba(17,24,39,0.18)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f3ef]">
                    <Image
                      src={member.image}
                      alt={member.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized={member.image.startsWith("/api/uploads/")}
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                    />
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534d]">
                        <Compass className="h-3.5 w-3.5 text-[#3f6e15] shrink-0" />
                        <span>{member.experience}</span>
                      </div>
                      <h3 className="font-heading text-2xl font-bold text-[#0f172a] tracking-tight leading-snug">
                        {member.name}
                      </h3>
                      <p className="text-[13.5px] font-semibold text-[#3f6e15]">
                        {member.role}
                      </p>
                    </div>

                    <p className="mt-4 pt-4 border-t border-[#ece7de] border-l-2 border-l-[#3f6e15]/45 pl-3.5 text-[13.5px] text-[#374151] leading-relaxed">
                      &ldquo;{member.quote}&rdquo;
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Field Standards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FIELD_STANDARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-[14px] border border-[#e7e3dc] bg-white/95 p-6 space-y-2.5 shadow-2xs"
                  >
                    <div className="h-10 w-10 rounded-[10px] bg-[#3f6e15]/10 text-[#3f6e15] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#111827]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#374151] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* CTA */}
            <div className="rounded-[14px] border border-[#e7e3dc] bg-white/95 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-heading text-xl font-bold text-[#111827]">
                  Want to speak directly with a lead guide about your route?
                </p>
                <p className="text-sm text-[#374151]">
                  Message our Thamel desk with your target dates and altitude goals.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3f6e15] hover:bg-[#315710] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors shrink-0"
              >
                <span>Talk With a Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <CompanyPagesFooterNav currentPath="/our-team" />
          </div>
        </section>
      </main>
    </>
  );
}
