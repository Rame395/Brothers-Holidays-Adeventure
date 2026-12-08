import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/guards";
import {
  invalidateRedirectsCache,
  normalizeRedirectPath,
} from "@/lib/redirects-cache";

const createRedirectSchema = z.object({
  sourcePath: z
    .string()
    .trim()
    .min(1, "Source path is required")
    .max(300)
    .refine((v) => v.startsWith("/"), "Source path must start with '/'"),
  targetPath: z
    .string()
    .trim()
    .min(1, "Target path or URL is required")
    .max(500)
    .refine(
      (v) => v.startsWith("/") || /^https?:\/\//i.test(v),
      "Target must start with '/' or 'https://'"
    ),
  statusCode: z.coerce
    .number()
    .int()
    .refine((n) => n === 301 || n === 302, "Status code must be 301 or 302")
    .default(301),
  isActive: z.boolean().optional().default(true),
  note: z.string().trim().max(240).optional().nullable(),
});

const patchRedirectSchema = z.object({
  id: z.string().min(1),
  sourcePath: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => v.startsWith("/"), "Source path must start with '/'")
    .optional(),
  targetPath: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (v) => v.startsWith("/") || /^https?:\/\//i.test(v),
      "Target must start with '/' or 'https://'"
    )
    .optional(),
  statusCode: z.coerce
    .number()
    .int()
    .refine((n) => n === 301 || n === 302)
    .optional(),
  isActive: z.boolean().optional(),
  note: z.string().trim().max(240).optional().nullable(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  const redirects = await prisma.urlRedirect.findMany({
    orderBy: [{ createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, redirects });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createRedirectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message || "Invalid redirect parameters.",
        },
        { status: 400 }
      );
    }

    const sourcePath = normalizeRedirectPath(parsed.data.sourcePath);
    const targetPath = parsed.data.targetPath.startsWith("/")
      ? normalizeRedirectPath(parsed.data.targetPath)
      : parsed.data.targetPath.trim();

    if (sourcePath === "/" || sourcePath.startsWith("/admin") || sourcePath.startsWith("/api")) {
      return NextResponse.json(
        {
          ok: false,
          error: "Cannot create a redirect from '/', '/admin', or '/api' paths.",
        },
        { status: 400 }
      );
    }

    if (sourcePath.toLowerCase() === targetPath.toLowerCase()) {
      return NextResponse.json(
        { ok: false, error: "Source and target paths cannot be the same." },
        { status: 400 }
      );
    }

    const existing = await prisma.urlRedirect.findUnique({
      where: { sourcePath },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { ok: false, error: `A redirect for "${sourcePath}" already exists.` },
        { status: 409 }
      );
    }

    const redirect = await prisma.urlRedirect.create({
      data: {
        sourcePath,
        targetPath,
        statusCode: parsed.data.statusCode,
        isActive: parsed.data.isActive,
        note: parsed.data.note?.trim() || null,
      },
    });

    invalidateRedirectsCache();
    return NextResponse.json({ ok: true, redirect }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/seo/redirects failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not create redirect." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = patchRedirectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message || "Invalid redirect update payload.",
        },
        { status: 400 }
      );
    }

    const { id, ...rest } = parsed.data;
    const redirect = await prisma.urlRedirect.update({
      where: { id },
      data: {
        ...(rest.sourcePath !== undefined
          ? { sourcePath: normalizeRedirectPath(rest.sourcePath) }
          : {}),
        ...(rest.targetPath !== undefined
          ? {
              targetPath: rest.targetPath.startsWith("/")
                ? normalizeRedirectPath(rest.targetPath)
                : rest.targetPath.trim(),
            }
          : {}),
        ...(rest.statusCode !== undefined
          ? { statusCode: rest.statusCode }
          : {}),
        ...(rest.isActive !== undefined ? { isActive: rest.isActive } : {}),
        ...(rest.note !== undefined ? { note: rest.note?.trim() || null } : {}),
      },
    });

    invalidateRedirectsCache();
    return NextResponse.json({ ok: true, redirect });
  } catch (err) {
    console.error("PATCH /api/admin/seo/redirects failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update redirect." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi(request, { permission: "seo:write" });
  if (!auth.ok) return auth.response;

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Missing redirect id." },
        { status: 400 }
      );
    }

    await prisma.urlRedirect.delete({ where: { id } });
    invalidateRedirectsCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/seo/redirects failed:", err);
    return NextResponse.json(
      { ok: false, error: "Could not delete redirect." },
      { status: 500 }
    );
  }
}
