import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";

// Every API route needs a signed-in user, except these.
const PUBLIC = new Set(["/api", "/api/auth/login", "/api/auth/register"]);
// Only admins may change these.
const ADMIN_WRITES = ["/api/team", "/api/webhooks", "/api/guardrails/policies", "/api/workflows"];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  if (PUBLIC.has(path)) return NextResponse.next();

  const user = await getAuthUser(request.headers.get("authorization"));
  if (!user) {
    return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  }

  const isWrite = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  const needsAdmin = ADMIN_WRITES.some((p) => path === p || path.startsWith(p + "/"));
  if (isWrite && user.role !== "admin" && (needsAdmin || user.role === "viewer")) {
    return NextResponse.json({ error: "You do not have permission" }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/api/:path*"] };
