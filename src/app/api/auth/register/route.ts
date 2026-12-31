import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/repository";
import { AUTH_COOKIE_NAME, signAuthToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password, dob, gender } = body || {};

    if (!firstName || !email || !password) {
      return NextResponse.json(
        { error: "First name, email, and password are required." },
        { status: 400 }
      );
    }

    const user = await createUser({
      firstName: String(firstName),
      lastName: String(lastName || ""),
      email: String(email),
      password: String(password),
      role: "user",
      dob: dob ? String(dob) : "1996-01-01",
      gender: gender === "female" || gender === "male" ? gender : "other",
      status: "active",
    });

    const token = await signAuthToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
