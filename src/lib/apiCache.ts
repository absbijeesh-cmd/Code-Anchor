import { NextResponse } from "next/server";

interface CacheEntry {
  data: unknown;
  status: number;
  expiresAt: number;
  cachedAt: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __apiResponseCache: Map<string, CacheEntry> | undefined;
}

const cacheStore: Map<string, CacheEntry> =
  global.__apiResponseCache || new Map<string, CacheEntry>();
global.__apiResponseCache = cacheStore;

export const DEFAULT_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export function getCachedResponse(key: string): NextResponse | null {
  const entry = cacheStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cacheStore.delete(key);
    return null;
  }
  return NextResponse.json(entry.data, {
    status: entry.status,
    headers: {
      ...DEFAULT_CACHE_HEADERS,
      "X-Cache": "HIT",
      "X-Cached-At": entry.cachedAt,
    },
  });
}

export function setCachedResponse(
  key: string,
  data: unknown,
  status = 200,
  ttlSeconds = 120
): NextResponse {
  const cachedAt = new Date().toISOString();
  cacheStore.set(key, {
    data,
    status,
    expiresAt: Date.now() + ttlSeconds * 1000,
    cachedAt,
  });

  // Bound map size to avoid unbounded growth
  if (cacheStore.size > 200) {
    const firstKey = cacheStore.keys().next().value;
    if (firstKey) cacheStore.delete(firstKey);
  }

  return NextResponse.json(data, {
    status,
    headers: {
      ...DEFAULT_CACHE_HEADERS,
      "X-Cache": "MISS",
      "X-Cached-At": cachedAt,
    },
  });
}

export function invalidateCachePrefix(prefix: string) {
  Array.from(cacheStore.keys()).forEach((k) => {
    if (k.startsWith(prefix)) cacheStore.delete(k);
  });
}
