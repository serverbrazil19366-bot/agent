import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
/** For uptime monitors and Docker. Returns 200 only when the database answers. Reveals nothing else. */
export async function GET() {
  try { await db.$queryRaw`SELECT 1`; return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } }); }
  catch { return NextResponse.json({ ok: false }, { status: 503, headers: { "cache-control": "no-store" } }); }
}
