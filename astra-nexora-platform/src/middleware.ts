import { NextResponse, type NextRequest } from "next/server";

const ROOT = (process.env.ROOT_DOMAIN || "astranexora.com").toLowerCase();
const SKIP = ["www", "app", "api", "admin"];

/** Pre-launch mode (PRELAUNCH=1): public marketing + policy pages stay open, app pages show /coming-soon. */
const OPEN = new Set([
  "", "solutions", "products", "marketplace", "digital-store", "developers", "insights", "about", "contact", "privacy", "terms",
  "academy", "partnerships", "advertise", "how-we-work", "pricing", "faq", "process", "book-a-call", "website-audit", "glossary",
  "our-work", "whats-new", "careers", "newsletter", "refund-policy", "cookie-policy", "ta", "resources", "support-center",
  "policies", "hiring-terms", "coming-soon", "prelaunch-access", "api", "_next", "site", "css", "js", "img",
  "robots.txt", "sitemap.xml", "icon.png", "logo.webp", "favicon.ico", "404.html",
]);

function prelaunch(req: NextRequest): NextResponse | null {
  if (process.env.PRELAUNCH !== "1") return null;
  const first = req.nextUrl.pathname.split("/")[1] || "";
  if (OPEN.has(first)) return null;
  const key = process.env.PRELAUNCH_KEY;
  if (key && req.cookies.get("an_preview")?.value === key) return null;
  const url = req.nextUrl.clone(); url.pathname = "/coming-soon"; url.search = "";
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
