import { NextRequest, NextResponse } from "next/server";
import { getUserById, updateUser } from "@/lib/repository";

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  const item = await getUserById(context.params.id);
  if (!item) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  return NextResponse.json({ item });
}

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const body = await request.json();
    // Email is strictly non-editable
    const item = await updateUser(context.params.id, {
      firstName: body.firstName,
      lastName: body.lastName,
      dob: body.dob,
      gender: body.gender,
      description: body.description,
      locations: Array.isArray(body.locations) ? body.locations : undefined,
      company: body.company,
      avatar: body.avatar,
      status: body.status,
      role: body.role,
    });
    if (!item) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update user.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
