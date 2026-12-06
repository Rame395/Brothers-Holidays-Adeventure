import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateGallery } from "@/lib/admin-cache";

const createGalleryItemSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(160),
  imageUrl: z.string().trim().min(1, "Image URL is required.").max(500),
  category: z.string().trim().min(2).max(80).default("Treks & Trails"),
  location: z.string().trim().max(160).nullable().optional(),
  caption: z.string().trim().max(1000).nullable().optional(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});

function serializeGalleryItem(g: {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
  location: string | null;
  caption: string | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: g.id,
    title: g.title,
    imageUrl: g.imageUrl,
    category: g.category,
    location: g.location,
    caption: g.caption,
    sortOrder: g.sortOrder,
    isPublished: g.isPublished,
    createdAt: g.createdAt.toISOString(),
    updatedAt: g.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:read" });
  if (!auth.ok) return auth.response;

  try {
    const rows = await prisma.galleryItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({
      ok: true,
      items: rows.map(serializeGalleryItem),
    });
  } catch (err) {
    console.error("GET /api/admin/gallery failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load gallery items." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createGalleryItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid gallery item payload.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.galleryItem.create({
      data: {
        title: d.title,
        imageUrl: d.imageUrl,
        category: d.category || "Treks & Trails",
        location: d.location || null,
        caption: d.caption || null,
        sortOrder: d.sortOrder,
        isPublished: d.isPublished,
      },
    });

    revalidateGallery();

    return NextResponse.json(
      { ok: true, item: serializeGalleryItem(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/gallery failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create gallery photo." },
      { status: 500 }
    );
  }
}
