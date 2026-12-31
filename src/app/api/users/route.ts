import { NextRequest, NextResponse } from "next/server";
import { createUser, listUsers } from "@/lib/repository";

export async function GET() {
  const { items, source } = await listUsers();
  return NextResponse.json({ items, source });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body?.firstName || !body?.email) {
      return NextResponse.json(
        { error: "First name and email are required." },
        { status: 400 }
      );
    }
    const item = await createUser({
      firstName: body.firstName,
      lastName: body.lastName || "",
      email: body.email,
      password: body.password || "User@123",
      role: body.role === "admin" ? "admin" : "user",
      dob: body.dob || "1996-01-01",
      gender: body.gender || "other",
      description: body.description || "",
      locations: Array.isArray(body.locations) ? body.locations : [],
      company: body.company || "",
      avatar: body.avatar,
      status: body.status === "blocked" ? "blocked" : "active",
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create user.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
