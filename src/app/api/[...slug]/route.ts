import { NextRequest } from "next/server";
import { getCachedResponse, setCachedResponse } from "@/lib/apiCache";

/**
 * Catch-all handler for unknown API endpoints.
 * Implements HTTP Cache-Control + in-memory response caching as specified in Project CodeAnchor.
 */
export async function GET(
  request: NextRequest,
  context: { params: { slug: string[] } }
) {
  const pathKey = `unknown:GET:/api/${(context.params.slug || []).join("/")}${request.nextUrl.search}`;
  const cached = getCachedResponse(pathKey);
  if (cached) return cached;

  return setCachedResponse(
    pathKey,
    {
      error: "API endpoint not found",
      path: `/api/${(context.params.slug || []).join("/")}`,
      cached: true,
      cachePolicy: "public, s-maxage=60, stale-while-revalidate=300",
      availableEndpoints: [
        "/api/ropes",
        "/api/ropes/[id]",
        "/api/activities",
        "/api/activities/[id]",
        "/api/users",
        "/api/users/[id]",
        "/api/profile",
        "/api/auth/login",
        "/api/auth/register",
        "/api/auth/logout",
        "/api/auth/me",
      ],
    },
    404,
    120
  );
}

export async function POST(
  _request: NextRequest,
  context: { params: { slug: string[] } }
) {
  const pathKey = `unknown:POST:/api/${(context.params.slug || []).join("/")}`;
  const cached = getCachedResponse(pathKey);
  if (cached) return cached;

  return setCachedResponse(
    pathKey,
    {
      error: "Unknown API endpoint",
      path: `/api/${(context.params.slug || []).join("/")}`,
      cached: true,
    },
    404,
    60
  );
}
