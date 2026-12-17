import { NextResponse, type NextRequest } from "next/server";

const ROOT = (process.env.ROOT_DOMAIN || "astranexora.com").toLowerCase();
const SKIP = ["www", "app", "api", "admin"];

/** Pre-launch mode (PRELAUNCH=1): only /coming-soon and the policy pages are public; everything else shows /coming-soon. */
const OPEN = new Set([
  "coming-soon", "prelaunch-access", "api", "_next", "css", "js", "img",
  "privacy", "terms", "refund-policy", "cookie-policy", "contact", "pricing", "policies", "hiring-terms",
  "robots.txt", "icon.png", "logo.webp", "favicon.ico",
]);

function prelaunch(req: NextRequest): NextResponse | null {
  if (process.env.PRELAUNCH !== "1") return null;
  const parts = req.nextUrl.pathname.split("/");
  const first = parts[1] || "";
  if (OPEN.has(first)) return null;
  if (first === "site" && ["assets", "img", "art"].includes(parts[2] || "")) return null;
  const key = process.env.PRELAUNCH_KEY;
  if (key && req.cookies.get("an_preview")?.value === key) return null;
  const url = req.nextUrl.clone(); url.pathname = "/coming-soon"; url.search = "";
  if (!first) return NextResponse.rewrite(url);
  return NextResponse.redirect(url, 307);
}

/** name.ROOT_DOMAIN shows that freelancer's portfolio. */
export function middleware(req: NextRequest) {
  const pre = prelaunch(req);
  if (pre) return pre;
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
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
