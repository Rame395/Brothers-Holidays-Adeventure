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

  const sections: string[] = [
    `# ${settings.siteName} — Complete Knowledge Base`,
    "",
    `Website: ${base}`,
    `Location: ${settings.officeAddress}`,
    `Contact: ${settings.contactPhone} | ${settings.contactEmail}`,
    `Registration & Affiliations: ${settings.registrationNo}`,
    "",
    "## Company Overview",
    settings.defaultMetaDescription,
    "All bookings require only a 20% advance deposit with lifetime trip credit flexibility; the remaining 80% is settled upon arrival in Kathmandu before departure.",
    "",
    "## Countries Covered",
    ...taxonomy.countries
      .filter((c) => c.isActive !== false)
      .map(
        (c) =>
          `- **${c.name}** (${base}/destinations/country/${c.slug}): ${c.blurb || `Guided treks & tours in ${c.name}`}`
      ),
    "",
    "## Complete Published Trips Catalog",
  ];

  for (const t of trips) {
    const usd = nprToUsd(t.price, t.priceUsd);
    sections.push(`### ${t.name}`);
    sections.push(`- URL: ${base}/destinations/${t.slug}`);
    sections.push(
      `- Country: ${t.country} | Region: ${t.area} | Duration: ${t.days} days | Max Altitude: ${t.maxAltitude.toLocaleString("en-US")}m | Difficulty: ${t.difficulty} | Starting Price: $${usd.toLocaleString("en-US")} USD`
    );
    if (t.tagline) sections.push(`- Summary: ${t.tagline}`);
    if (t.overview) sections.push(`- Overview: ${t.overview.slice(0, 500)}`);
    if (t.highlights.length > 0) {
      sections.push(`- Highlights: ${t.highlights.slice(0, 6).join("; ")}`);
    }
    sections.push("");
  }

  if (guides.length > 0) {
    sections.push("## Travel Guides");
    for (const g of guides) {
      sections.push(`- **${g.title}** (${base}/guides/${g.slug}): ${g.subtitle}`);
    }
    sections.push("");
  }

  if (posts.length > 0) {
    sections.push("## Field Journal Articles");
    for (const p of posts) {
      sections.push(
        `- **${p.title}** (${base}/journal/${p.slug}) [${p.category}, ${p.readingTimeMin} min read]: ${p.excerpt}`
      );
    }
    sections.push("");
  }

  return new NextResponse(sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
