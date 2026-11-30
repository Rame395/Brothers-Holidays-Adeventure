import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireCustomerApi } from "@/lib/auth/guards";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import {
  parseReviewDateInput,
  publicReviewSchema,
  serializeReviewRow,
} from "@/lib/review-utils";

export async function POST(request: Request) {
  const auth = await requireCustomerApi(request);
  if (!auth.ok) return auth.response;

  const rl = await checkRateLimit(
    `review:customer:${auth.customer.id}`,
    5,
    60 * 60 * 1000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many review submissions. Please try again in ${Math.max(
          1,
          Math.ceil(rl.retryAfterSec / 60)
        )} minutes.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = publicReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid review details.",
      },
      { status: 400 }
    );
  }

  try {
    const d = parsed.data;
    let resolvedTripId: string | null = null;
    let resolvedTripName: string | null = d.tripName ?? null;

    if (d.tripId) {
      const trip = await prisma.trip.findUnique({
        where: { id: d.tripId },
        select: { id: true, name: true },
      });
      if (!trip) {
        return NextResponse.json(
          { ok: false, error: "Selected trip was not found." },
          { status: 400 }
        );
      }
      resolvedTripId = trip.id;
      if (!resolvedTripName) {
        resolvedTripName = trip.name;
      }
    }

    const authorName =
      d.authorName && d.authorName.length >= 2
        ? d.authorName
        : auth.customer.fullName;
    const authorCountry =
      d.authorCountry ??
      auth.customer.country ??
      auth.customer.nationality ??
      null;

    const hasBooking = await prisma.booking.findFirst({
      where: {
        customerId: auth.customer.id,
        ...(resolvedTripId ? { tripId: resolvedTripId } : {}),
      },
      select: { id: true },
    });

    const created = await prisma.tripReview.create({
      data: {
        authorName,
        authorCountry,
        avatarUrl: null,
        rating: d.rating,
        title: d.title ?? null,
        comment: d.comment,
        source: "website",
        tripId: resolvedTripId,
        tripName: resolvedTripName,
        tripDate: parseReviewDateInput(d.tripDate),
        verified: Boolean(hasBooking),
        isPublished: false,
        showOnHome: true,
      },
      include: {
        trip: { select: { id: true, name: true, slug: true } },
      },
    });

    return NextResponse.json(
      {
        ok: true,
        message:
          "Thank you! Your review has been submitted and is awaiting admin approval.",
        review: serializeReviewRow(created),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not submit your review right now." },
      { status: 500 }
    );
  }
}
