import { DepartureStatus, Prisma, PrismaClient } from "@prisma/client";
import { TRIPS } from "../src/data/trips";
import { PRIORITY_SEO_PACKAGES } from "../src/data/priority-seo-packages";
import { upcomingDepartures } from "../src/lib/booking";

const prisma = new PrismaClient();

async function syncPrioritySeoPackages() {
  console.log(
    `Syncing ${PRIORITY_SEO_PACKAGES.length} priority SEO trekking packages (safe, non-destructive mode)...`
  );

  let createdCount = 0;
  let updatedCount = 0;

  for (const pkg of PRIORITY_SEO_PACKAGES) {
    const baseTrip = TRIPS.find((t) => t.slug === pkg.slug);
    if (!baseTrip) {
      console.warn(
        `[WARN] #${pkg.seoPriority} ${pkg.slug} not found in src/data/trips.ts — skipping creation.`
      );
      continue;
    }

    const existing = await prisma.trip.findUnique({
      where: { slug: pkg.slug },
      include: {
        itinerary: { select: { id: true } },
        departures: { select: { id: true } },
        faqs: { select: { id: true, question: true } },
      },
    });

    const jsonCustomSections =
      pkg.customSections as unknown as Prisma.InputJsonValue;
    const jsonIncludeGroups =
      pkg.includeGroups as unknown as Prisma.InputJsonValue;
    const jsonExcludeGroups =
      pkg.excludeGroups as unknown as Prisma.InputJsonValue;
    const jsonPriceTiers =
      pkg.priceTiers as unknown as Prisma.InputJsonValue;

    if (!existing) {
      const created = await prisma.trip.create({
        data: {
          slug: baseTrip.slug,
          name: pkg.name,
          country: baseTrip.country,
          categories: baseTrip.categories,
          region: baseTrip.region ?? null,
          area: baseTrip.area,
          image: baseTrip.image,
          gallery: baseTrip.gallery,
          days: baseTrip.days,
          maxAltitude: baseTrip.maxAltitude,
          difficulty: baseTrip.difficulty,
          price: pkg.priceUsd * 135,
          priceUsd: pkg.priceUsd,
          groupMax: baseTrip.groupMax,
          seasonMonths: baseTrip.seasonMonths,
          startPoint: baseTrip.start,
          endPoint: baseTrip.end,
          tagline: pkg.tagline,
          overview: pkg.overview,
          itineraryIntro: pkg.itineraryIntro,
          highlights: pkg.highlights,
          includes: baseTrip.includes,
          excludes: baseTrip.excludes,
          gearList: pkg.gearList,
          accommodationSummary: pkg.accommodationSummary,
          mealsSummary: pkg.mealsSummary,
          transportSummary: pkg.transportSummary,
          customSections: jsonCustomSections,
          includeGroups: jsonIncludeGroups,
          excludeGroups: jsonExcludeGroups,
          priceTiers: jsonPriceTiers,
          badge: pkg.badge,
          isPublished: true,
          isFeatured: pkg.seoPriority <= 12,
          isTopTrek: pkg.seoPriority <= 8,
          featuredOrder: pkg.seoPriority,
          metaTitle: pkg.metaTitle,
          metaDescription: pkg.metaDescription,
          metaKeywords: pkg.metaKeywords,
          focusKeyword: pkg.focusKeyword,
          ogImage: baseTrip.image,
        },
      });

      if (baseTrip.itinerary.length > 0) {
        await prisma.tripItineraryDay.createMany({
          data: baseTrip.itinerary.map((day, idx) => ({
            tripId: created.id,
            dayOrder: idx + 1,
            dayLabel: day.day,
            title: day.title,
            altitude: day.altitude,
            note: day.note ?? null,
          })),
        });
      }

      const dates = upcomingDepartures(new Date(), baseTrip.seasonMonths, 4);
      if (dates.length > 0) {
        await prisma.tripDeparture.createMany({
          data: dates.map((startDate) => {
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + Math.max(baseTrip.days - 1, 0));
            return {
              tripId: created.id,
              startDate,
              endDate,
              seatsTotal: baseTrip.groupMax,
              seatsBooked: 0,
              status: DepartureStatus.OPEN,
            };
          }),
        });
      }

      await prisma.tripFaq.createMany({
        data: pkg.faqs.map((faq, idx) => ({
          tripId: created.id,
          question: faq.question,
          answer: faq.answer,
          sortOrder: idx + 1,
        })),
      });

      createdCount += 1;
      console.log(
        `[CREATED] #${String(pkg.seoPriority).padStart(2, "0")} ${pkg.slug} (${pkg.name}) — ${baseTrip.itinerary.length} days, ${pkg.customSections.length} sections, ${pkg.faqs.length} FAQs`
      );
      continue;
    }

    // Update existing package safely: preserve image, gallery, mapImage, videoUrl, reviews, bookings, departures, existing itinerary
    await prisma.trip.update({
      where: { id: existing.id },
      data: {
        name: pkg.name,
        tagline: pkg.tagline,
        overview: pkg.overview,
        itineraryIntro: pkg.itineraryIntro,
        highlights: pkg.highlights,
        gearList: pkg.gearList,
        accommodationSummary: pkg.accommodationSummary,
        mealsSummary: pkg.mealsSummary,
        transportSummary: pkg.transportSummary,
        customSections: jsonCustomSections,
        includeGroups: jsonIncludeGroups,
        excludeGroups: jsonExcludeGroups,
        priceTiers: jsonPriceTiers,
        ...(existing.priceUsd === null ? { priceUsd: pkg.priceUsd } : {}),
        badge: existing.badge ?? pkg.badge,
        metaTitle: pkg.metaTitle,
        metaDescription: pkg.metaDescription,
        metaKeywords: pkg.metaKeywords,
        focusKeyword: pkg.focusKeyword,
        isPublished: true,
      },
    });

    if (existing.itinerary.length === 0 && baseTrip.itinerary.length > 0) {
      await prisma.tripItineraryDay.createMany({
        data: baseTrip.itinerary.map((day, idx) => ({
          tripId: existing.id,
          dayOrder: idx + 1,
          dayLabel: day.day,
          title: day.title,
          altitude: day.altitude,
          note: day.note ?? null,
        })),
      });
    }

    if (existing.departures.length === 0) {
      const dates = upcomingDepartures(new Date(), baseTrip.seasonMonths, 4);
      if (dates.length > 0) {
        await prisma.tripDeparture.createMany({
          data: dates.map((startDate) => {
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + Math.max(baseTrip.days - 1, 0));
            return {
              tripId: existing.id,
              startDate,
              endDate,
              seatsTotal: baseTrip.groupMax,
              seatsBooked: 0,
              status: DepartureStatus.OPEN,
            };
          }),
        });
      }
    }

    // Preserve any existing custom FAQs while filling missing SEO/AEO questions
    const existingQuestionKeys = new Set(
      existing.faqs.map((f) => f.question.trim().toLowerCase())
    );
    const missingFaqs = pkg.faqs.filter(
      (f) => !existingQuestionKeys.has(f.question.trim().toLowerCase())
    );

    if (missingFaqs.length > 0) {
      const startOrder = existing.faqs.length + 1;
      await prisma.tripFaq.createMany({
        data: missingFaqs.map((faq, idx) => ({
          tripId: existing.id,
          question: faq.question,
          answer: faq.answer,
          sortOrder: startOrder + idx,
        })),
      });
    }

    updatedCount += 1;
    console.log(
      `[UPDATED] #${String(pkg.seoPriority).padStart(2, "0")} ${pkg.slug} (${pkg.name}) — +${missingFaqs.length} FAQs, ${pkg.customSections.length} sections`
    );
  }

  console.log(
    `Done: ${createdCount} created, ${updatedCount} updated (total ${createdCount + updatedCount}/15).`
  );
}

syncPrioritySeoPackages()
  .catch((err) => {
    console.error("Failed to sync priority SEO packages:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
