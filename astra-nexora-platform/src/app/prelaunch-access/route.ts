import { NextResponse } from "next/server";

/** Team preview: /prelaunch-access?key=<PRELAUNCH_KEY> sets a cookie that bypasses the pre-launch page. */
export async function GET(req: Request) {
  const key = process.env.PRELAUNCH_KEY;
  const given = new URL(req.url).searchParams.get("key");
  const res = NextResponse.redirect(new URL("/", process.env.SITE_URL || req.url), 303);
  if (key && given && given === key) res.cookies.set("an_preview", key, { httpOnly: true, secure: (process.env.SITE_URL || "").startsWith("https"), sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
