import prisma from "@/lib/prisma";

interface CachedRedirectEntry {
  targetPath: string;
  statusCode: number;
}

const CACHE_TTL_MS = 30_000;
let cachedMap: Map<string, CachedRedirectEntry> | null = null;
let cacheExpiresAt = 0;

export function normalizeRedirectPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (withLeading.length > 1 && withLeading.endsWith("/")) {
    return withLeading.slice(0, -1);
  }
  return withLeading;
}

export function invalidateRedirectsCache(): void {
  cachedMap = null;
  cacheExpiresAt = 0;
}

async function loadActiveRedirects(): Promise<
  Map<string, CachedRedirectEntry>
> {
  const now = Date.now();
  if (cachedMap && now < cacheExpiresAt) {
    return cachedMap;
  }

  try {
    const rows = await prisma.urlRedirect.findMany({
      where: { isActive: true },
      select: { sourcePath: true, targetPath: true, statusCode: true },
    });

    const nextMap = new Map<string, CachedRedirectEntry>();
    for (const r of rows) {
      const normalizedSource = normalizeRedirectPath(r.sourcePath).toLowerCase();
      nextMap.set(normalizedSource, {
        targetPath: r.targetPath,
        statusCode: r.statusCode === 302 ? 302 : 301,
      });
    }
    cachedMap = nextMap;
    cacheExpiresAt = now + CACHE_TTL_MS;
    return nextMap;
  } catch {
    return cachedMap ?? new Map();
  }
}

export async function getRedirectForPath(
  pathname: string
): Promise<CachedRedirectEntry | null> {
  const normalized = normalizeRedirectPath(pathname).toLowerCase();
  const map = await loadActiveRedirects();
  return map.get(normalized) ?? null;
}
