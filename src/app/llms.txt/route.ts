import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { nprToUsd } from "@/lib/booking";
import {
  getDestinationTaxonomy,
  getPublishedJournalPosts,
  getPublishedTrips,
  getSiteSettings,
} from "@/lib/data";
import { getSiteUrl } from "@/lib/seo";

export async function GET() {
  const base = getSiteUrl();
  const [settings, taxonomy, trips, posts, guides] = await Promise.all([
    getSiteSettings(),
    getDestinationTaxonomy(),
    getPublishedTrips(),
    getPublishedJournalPosts(),
    prisma.travelGuide.findMany({
      where: { isPublished: true },
      orderBy: [{ updatedAt: "desc" }],
      select: { slug: true, title: true, subtitle: true },
    }),
  ]);

  const lines: string[] = [
    `# ${settings.siteName}`,
    "",
    `> ${settings.defaultMetaDescription}`,
    "",
    `- Website: ${base}`,
    `- Office: ${settings.officeAddress}`,
    `- Phone / WhatsApp: ${settings.contactPhone}`,
    `- Email: ${settings.contactEmail}`,
    `- Licensing: ${settings.registrationNo}`,
    `- Booking Terms: 20% advance deposit with lifetime trip credit flexibility; 80% balance payable in Kathmandu before departure.`,
    `- Full AI Knowledge Base: ${base}/llms-full.txt`,
    "",
    "## Core Pages",
    `- [Home](${base}/): Featured Himalayan treks, regions, booking process, and reviews`,
    `- [All Destinations & Trips](${base}/destinations): Filterable catalog across Nepal, Tibet, and Bhutan`,
    `- [Compare Trips](${base}/compare): Side-by-side elevation, duration, difficulty, and USD pricing comparison`,
    `- [Booking Policy](${base}/booking-policy): 20% advance deposit, lifetime credit, and rescheduling policy`,
    `- [Payment Procedure](${base}/payment-procedure): Wire transfer, card payment, and Kathmandu arrival balance`,
    `- [Photo Gallery](${base}/gallery): Authentic photography from Everest, Annapurna, Manaslu, Langtang, Tibet & Bhutan`,
    `- [Contact Us](${base}/contact): Direct Kathmandu operations inquiry desk`,
    "",
  ];

  if (taxonomy.countries.length > 0) {
    lines.push("## Destinations by Country");
    for (const c of taxonomy.countries.filter((x) => x.isActive !== false)) {
      lines.push(
        `- [${c.name}](${base}/destinations/country/${c.slug}): ${c.blurb || `Guided trekking and tours in ${c.name}`}`
      );
    }
    lines.push("");
  }

  if (taxonomy.regions.length > 0) {
    lines.push("## Trekking Regions");
    for (const r of taxonomy.regions.filter((x) => x.isActive !== false)) {
      lines.push(
        `- [${r.name}](${base}/destinations/region/${r.slug}): ${r.blurb || `Routes in the ${r.name} region`}`
      );
    }
    lines.push("");
  }

  if (trips.length > 0) {
    lines.push("## Featured & Published Trips");
    for (const t of trips.slice(0, 40)) {
      const usd = nprToUsd(t.price, t.priceUsd);
      lines.push(
        `- [${t.name}](${base}/destinations/${t.slug}): ${t.days} days, max ${t.maxAltitude.toLocaleString("en-US")}m, ${t.difficulty}, from $${usd.toLocaleString("en-US")} USD — ${t.tagline}`
      );
    }
    lines.push("");
  }

  if (guides.length > 0) {
    lines.push("## Travel Guides");
    for (const g of guides) {
      lines.push(
        `- [${g.title}](${base}/guides/${g.slug}): ${g.subtitle || "Practical Himalayan travel guide"}`
      );
    }
    lines.push("");
  }

  if (posts.length > 0) {
    lines.push("## Field Journal & Blog Articles");
    for (const p of posts.slice(0, 30)) {
      lines.push(
        `- [${p.title}](${base}/journal/${p.slug}): ${p.excerpt}`
      );
    }
    lines.push("");
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
