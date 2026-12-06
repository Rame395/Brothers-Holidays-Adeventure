import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateGallery } from "@/lib/admin-cache";

const patchGalleryItemSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(160).optional(),
  imageUrl: z.string().trim().min(1, "Image URL is required.").max(500).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  location: z.string().trim().max(160).nullable().optional(),
  caption: z.string().trim().max(1000).nullable().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isPublished: z.boolean().optional(),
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Gallery photo not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = patchGalleryItemSchema.safeParse(body);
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
    const updated = await prisma.galleryItem.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.category !== undefined ? { category: d.category || "Treks & Trails" } : {}),
        ...(d.location !== undefined ? { location: d.location || null } : {}),
        ...(d.caption !== undefined ? { caption: d.caption || null } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
    });

    revalidateGallery();

    return NextResponse.json({
      ok: true,
      item: serializeGalleryItem(updated),
    });
  } catch (err) {
    console.error("PATCH /api/admin/gallery/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update gallery photo." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Gallery photo not found." },
        { status: 404 }
      );
    }

    await prisma.galleryItem.delete({ where: { id } });
    revalidateGallery();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/gallery/[id] failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete gallery photo." },
      { status: 500 }
    );
  }
}
