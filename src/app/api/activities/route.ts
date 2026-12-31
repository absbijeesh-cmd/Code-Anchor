import { NextRequest, NextResponse } from "next/server";
import { createActivity, listActivities } from "@/lib/repository";
import { getCachedResponse, invalidateCachePrefix, setCachedResponse } from "@/lib/apiCache";
import { ItemStatus } from "@/types";

export async function GET(request: NextRequest) {
  const statusParam = request.nextUrl.searchParams.get("status") as ItemStatus | "all" | null;
  const cacheKey = `activities:${statusParam || "all"}`;
  const cached = getCachedResponse(cacheKey);
  if (cached) return cached;

  const { items, source } = await listActivities(statusParam || "all");
  return setCachedResponse(cacheKey, { items, source }, 200, 60);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body?.title) {
      return NextResponse.json({ error: "Activity title is required." }, { status: 400 });
    }
    const item = await createActivity(body);
    invalidateCachePrefix("activities:");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create activity.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
