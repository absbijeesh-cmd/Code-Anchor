import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import { getUserById } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }
  const payload = await verifyAuthToken(token);
  if (!payload) {
    return NextResponse.json({ user: null });
  }
  const user = await getUserById(payload.sub);
  if (!user || user.status === "blocked") {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user });
}
