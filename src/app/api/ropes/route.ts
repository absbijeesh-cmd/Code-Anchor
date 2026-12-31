import { NextRequest, NextResponse } from "next/server";
import { createRope, listRopes } from "@/lib/repository";
import { getCachedResponse, invalidateCachePrefix, setCachedResponse } from "@/lib/apiCache";
import { ItemStatus } from "@/types";

export async function GET(request: NextRequest) {
  const statusParam = request.nextUrl.searchParams.get("status") as ItemStatus | "all" | null;
  const cacheKey = `ropes:${statusParam || "all"}`;
  const cached = getCachedResponse(cacheKey);
  if (cached) return cached;

  const { items, source } = await listRopes(statusParam || "all");
  return setCachedResponse(cacheKey, { items, source }, 200, 60);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body?.name) {
      return NextResponse.json({ error: "Rope name is required." }, { status: 400 });
    }
    const item = await createRope(body);
    invalidateCachePrefix("ropes:");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create rope.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
