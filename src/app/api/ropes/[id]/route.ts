import { NextRequest, NextResponse } from "next/server";
import { deleteRope, getRopeById, updateRope } from "@/lib/repository";
import { getCachedResponse, invalidateCachePrefix, setCachedResponse } from "@/lib/apiCache";

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  const id = context.params.id;
  const cacheKey = `ropes:detail:${id}`;
  const cached = getCachedResponse(cacheKey);
  if (cached) return cached;

  const item = await getRopeById(id);
  if (!item) {
    return setCachedResponse(cacheKey, { error: "Rope not found." }, 404, 30);
  }
  return setCachedResponse(cacheKey, { item }, 200, 60);
}

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const item = await updateRope(context.params.id, body);
    if (!item) {
      return NextResponse.json({ error: "Rope not found." }, { status: 404 });
    }
    invalidateCachePrefix("ropes:");
    return NextResponse.json({ item });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update rope.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  const ok = await deleteRope(context.params.id);
  if (!ok) {
    return NextResponse.json({ error: "Rope not found." }, { status: 404 });
  }
  invalidateCachePrefix("ropes:");
  return NextResponse.json({ ok: true });
}
