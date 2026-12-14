import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
/** Public, non-secret settings the browser needs (analytics id). */
export async function GET() {
  return NextResponse.json({ gaId: process.env.GA_MEASUREMENT_ID || null }, { headers: { "cache-control": "public, max-age=300" } });
}
