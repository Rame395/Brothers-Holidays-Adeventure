import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { CompanyPageHero } from "@/components/company/CompanyPageHero";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublishedGalleryItems } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/gallery", {
    title: "Himalayan Expedition Photo Gallery | BROTHERS Holidays Adventure",
    description:
      "Explore authentic photography from Everest Base Camp, Annapurna Circuit, Manaslu, Langtang, and high-altitude Sherpa expeditions across Nepal.",
  });
}

export default async function GalleryPage() {
  const items = await getPublishedGalleryItems();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />

      <CompanyPageHero
        eyebrow="Expedition Archive · Nepal Himalaya"
        title="Himalayan Photo Gallery"
        subtitle="Real moments from high mountain passes, Sherpa villages, and golden alpenglow sunrises captured across our expeditions."
        imageSrc="/images/hero-slide-2-bg.jpg"
        imageAlt="Mount Everest, Nuptse, and Ama Dablam glowing in first morning light"
        metaNote="Kathmandu · Sherpa-Led Photography"
      />

      <main className="bg-[#f8f7f4] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <GalleryClient items={items} />

          {/* Bottom CTA */}
          <div className="rounded-[14px] border border-[#e7e3dc] bg-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#3f6e15]">
                <Compass className="h-3.5 w-3.5" />
                <span>Plan Your Own Journey</span>
              </div>
              <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#111827]">
                Ready to see these peaks in person?
              </h2>
              <p className="mt-2 text-sm text-[#57534d] leading-relaxed">
                Talk directly with our Kathmandu Sherpa team to customize dates,
                routes, and private or small-group departures.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#3f6e15] hover:bg-[#315710] px-5 py-2.5 text-sm font-medium text-white transition-colors"
              >
                <span>Plan a Trek</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/destinations"
                className="inline-flex items-center gap-2 rounded-[8px] border border-[#e7e3dc] bg-[#faf9f6] hover:border-[#3f6e15] px-5 py-2.5 text-sm font-medium text-[#111827] hover:text-[#3f6e15] transition-colors"
              >
                <span>Explore All Trips</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
