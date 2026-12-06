import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { hasAdminPermission, requireAdmin } from "@/lib/auth/guards";
import AdminGalleryClient from "@/components/admin/AdminGalleryClient";
import type { GalleryItemDTO } from "@/lib/types";

async function AdminGalleryGate() {
  const auth = await requireAdmin({ permission: "trips:read" });
  const canWrite = hasAdminPermission(auth.admin.role, "trips:write");

  const rows = await prisma.galleryItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const initialItems: GalleryItemDTO[] = rows.map((g) => ({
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
  }));

  return (
    <AdminGalleryClient
      admin={{
        id: auth.admin.id,
        email: auth.admin.email,
        name: auth.admin.name,
        role: auth.admin.role,
      }}
      permissions={auth.permissions}
      initialItems={initialItems}
      canWrite={canWrite}
    />
  );
}

export default function AdminGalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans text-sm font-medium text-[#3f6e15]">
          Loading Gallery Manager...
        </div>
      }
    >
      <AdminGalleryGate />
    </Suspense>
  );
}
