import { NextRequest, NextResponse } from "next/server";
import { getActivityById, updateActivity } from "@/lib/repository";
import { getCachedResponse, invalidateCachePrefix, setCachedResponse } from "@/lib/apiCache";

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  const id = context.params.id;
  const cacheKey = `activities:detail:${id}`;
  const cached = getCachedResponse(cacheKey);
  if (cached) return cached;

  const item = await getActivityById(id);
  if (!item) {
    return setCachedResponse(cacheKey, { error: "Activity not found." }, 404, 30);
  }
  return setCachedResponse(cacheKey, { item }, 200, 60);
}

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const item = await updateActivity(context.params.id, body);
    if (!item) {
      return NextResponse.json({ error: "Activity not found." }, { status: 404 });
    }
    invalidateCachePrefix("activities:");
    return NextResponse.json({ item });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update activity.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
