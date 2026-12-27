import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";

// GET /api/users — Return the signed-in user
export async function GET(request: NextRequest) {
  const user = await getAuthUser(request.headers.get("authorization"));
  if (!user) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  return NextResponse.json(user);
}
