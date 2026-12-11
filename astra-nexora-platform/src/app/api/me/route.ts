import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";

/** Lets the static marketing pages show "Dashboard" instead of "Sign in". Never cached. */
export async function GET() {
  const u = await getUser();
  const body = u ? { name: u.name.split(" ")[0], href: u.roles.includes("ADMIN") ? "/admin" : u.roles.includes("SELLER") ? "/seller" : u.roles.includes("FREELANCER") ? "/freelancer" : "/dashboard" } : null;
  return NextResponse.json({ user: body }, { headers: { "Cache-Control": "no-store" } });
}
