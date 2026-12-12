import { NextResponse, type NextRequest } from "next/server";

const ROOT = (process.env.ROOT_DOMAIN || "astranexora.com").toLowerCase();
const SKIP = ["www", "app", "api", "admin"];

/** name.astranexora.com shows that freelancer's portfolio. Everything else is untouched. */
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase().split(":")[0];
  if (!host.endsWith("." + ROOT)) return NextResponse.next();
  const sub = host.slice(0, -(ROOT.length + 1));
  if (!sub || sub.includes(".") || SKIP.includes(sub)) return NextResponse.next();
  const p = req.nextUrl.pathname;
  if (p === "/" || p === "") {
    const url = req.nextUrl.clone(); url.pathname = `/freelancers/${sub}`; return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/"] };
