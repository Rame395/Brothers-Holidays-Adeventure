import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import { revalidateJournalPosts } from "@/lib/admin-cache";

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
  mainId: z.string().min(1).optional(),
});

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid blog order payload." },
        { status: 400 }
      );
    }

    const { orderedIds, mainId } = parsed.data;

    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.journalPost.update({
          where: { id },
          data: {
            sortOrder: index + 1,
            ...(mainId ? { isFeatured: id === mainId } : {}),
          },
        })
      )
    );

    const posts = await prisma.journalPost.findMany({
      orderBy: [{ sortOrder: "asc" }, { isFeatured: "desc" }, { publishedAt: "desc" }],
    });

    revalidateJournalPosts(posts.map((p) => p.slug));
    return NextResponse.json({ ok: true, posts });
  } catch (err) {
    console.error("POST /api/admin/blog/reorder failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not save blog order." },
      { status: 500 }
    );
  }
}
