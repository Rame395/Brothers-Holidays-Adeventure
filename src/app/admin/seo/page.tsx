import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import { getSiteSettingsDirect } from "@/lib/data";
import { getSiteUrl } from "@/lib/seo";
import AdminSeoClient, {
  type SeoAuditItemDTO,
  type UrlRedirectDTO,
} from "@/components/admin/AdminSeoClient";

async function AdminSeoGate() {
  const auth = await requireAdmin({ permission: "seo:write" });
  const [settings, pageSeos, redirects, trips, posts, regions, guides] =
    await Promise.all([
      getSiteSettingsDirect(),
      prisma.pageSeo.findMany({ orderBy: { routePath: "asc" } }),
      prisma.urlRedirect.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.trip.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          name: true,
          metaTitle: true,
          metaDescription: true,
          image: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.journalPost.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          title: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          ogImage: true,
          image: true,
        },
        orderBy: { title: "asc" },
      }),
      prisma.destinationRegion.findMany({
        where: { isActive: true },
        select: {
          id: true,
          slug: true,
          name: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          heroImage: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.travelGuide.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          title: true,
          metaTitle: true,
          metaDescription: true,
          focusKeyword: true,
          heroImage: true,
        },
        orderBy: { title: "asc" },
      }),
    ]);

  const rawEntries: {
    key: string;
    kind: SeoAuditItemDTO["kind"];
    name: string;
    publicUrl: string;
    editUrl: string;
    metaTitle: string | null;
    metaDescription: string | null;
    focusKeyword: string | null;
    hasImage: boolean;
  }[] = [
    ...trips.map((t) => ({
      key: `trip-${t.id}`,
      kind: "Trip" as const,
      name: t.name,
      publicUrl: `/destinations/${t.slug}`,
      editUrl: `/admin/trips/${t.id}`,
      metaTitle: t.metaTitle,
      metaDescription: t.metaDescription,
      focusKeyword: null,
      hasImage: Boolean(t.image?.trim()),
    })),
    ...posts.map((p) => ({
      key: `post-${p.id}`,
      kind: "Blog" as const,
      name: p.title,
      publicUrl: `/journal/${p.slug}`,
      editUrl: `/admin/blog?edit=${p.id}`,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      focusKeyword: p.focusKeyword,
      hasImage: Boolean((p.ogImage || p.image)?.trim()),
    })),
    ...regions.map((r) => ({
      key: `region-${r.id}`,
      kind: "Region" as const,
      name: r.name,
      publicUrl: `/destinations/region/${r.slug}`,
      editUrl: `/admin/destinations`,
      metaTitle: r.metaTitle,
      metaDescription: r.metaDescription,
      focusKeyword: r.focusKeyword,
      hasImage: Boolean(r.heroImage?.trim()),
    })),
    ...guides.map((g) => ({
      key: `guide-${g.id}`,
      kind: "Guide" as const,
      name: g.title,
      publicUrl: `/guides/${g.slug}`,
      editUrl: `/admin/travel-guides`,
      metaTitle: g.metaTitle,
      metaDescription: g.metaDescription,
      focusKeyword: g.focusKeyword,
      hasImage: Boolean(g.heroImage?.trim()),
    })),
  ];

  // Count duplicate custom metaTitles
  const titleCounts = new Map<string, number>();
  for (const e of rawEntries) {
    const t = e.metaTitle?.trim().toLowerCase();
    if (t) {
      titleCounts.set(t, (titleCounts.get(t) ?? 0) + 1);
    }
  }

  const auditItems: SeoAuditItemDTO[] = rawEntries.map((e) => {
    const issues: string[] = [];
    const customTitle = e.metaTitle?.trim() || "";
    const customDesc = e.metaDescription?.trim() || "";
    if (!customTitle) {
      issues.push("Missing custom Meta Title (using auto fallback)");
    } else {
      if (customTitle.length > 65) {
        issues.push(`Meta Title is ${customTitle.length} chars (> 65)`);
      }
      if ((titleCounts.get(customTitle.toLowerCase()) ?? 0) > 1) {
        issues.push("Duplicate Meta Title");
      }
    }
    if (!customDesc) {
      issues.push("Missing custom Meta Description");
    } else if (customDesc.length > 165) {
      issues.push(`Meta Description is ${customDesc.length} chars (> 165)`);
    }
    if (e.kind !== "Trip" && !e.focusKeyword?.trim()) {
      issues.push("Missing Focus Keyword");
    }
    if (!e.hasImage) {
      issues.push("Missing cover / OG image");
    }

    return {
      id: e.key,
      kind: e.kind,
      name: e.name,
      publicUrl: e.publicUrl,
      editUrl: e.editUrl,
      issues,
    };
  });

  const initialRedirects: UrlRedirectDTO[] = redirects.map((r) => ({
    id: r.id,
    sourcePath: r.sourcePath,
    targetPath: r.targetPath,
    statusCode: r.statusCode,
    isActive: r.isActive,
    note: r.note,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <AdminSeoClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialSettings={settings}
      initialPageSeos={pageSeos}
      initialRedirects={initialRedirects}
      auditItems={auditItems}
      siteUrl={getSiteUrl()}
    />
  );
}

export default function AdminSeoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#3f6e15]">
          Loading SEO &amp; Search Command Center...
        </div>
      }
    >
      <AdminSeoGate />
    </Suspense>
  );
}
