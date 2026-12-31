import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  // Protect Admin UI pages
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    const payload = await verifyAuthToken(token);
    if (!payload) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (payload.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // Protect Admin APIs and mutating endpoints
  const isProtectedApi =
    pathname.startsWith("/api/users") ||
    pathname.startsWith("/api/admin") ||
    (pathname.startsWith("/api/ropes") && method !== "GET") ||
    (pathname.startsWith("/api/activities") && method !== "GET");

  if (isProtectedApi) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    const payload = await verifyAuthToken(token);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json(
        { error: "Admin authorization required" },
        { status: 403 }
      );
    }
  }

  // Protect Profile update API
  if (pathname.startsWith("/api/profile")) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const payload = token ? await verifyAuthToken(token) : null;
    if (!payload) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/users/:path*",
    "/api/admin/:path*",
    "/api/ropes/:path*",
    "/api/activities/:path*",
    "/api/profile/:path*",
  ],
};
