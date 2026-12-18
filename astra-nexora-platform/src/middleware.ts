import { NextResponse, type NextRequest } from "next/server";

const ROOT = (process.env.ROOT_DOMAIN || "astranexora.com").toLowerCase();
const SKIP = ["www", "app", "api", "admin"];

/** Pre-launch mode (PRELAUNCH=1): only /coming-soon and the policy pages are public; everything else shows /coming-soon. */
const OPEN = new Set([
  "coming-soon", "prelaunch-access", "login", "api", "_next", "css", "js", "img",
  "privacy", "terms", "refund-policy", "cookie-policy", "contact", "pricing", "policies", "hiring-terms",
  "robots.txt", "icon.png", "logo.webp", "favicon.ico",
]);

async function previewToken() {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(process.env.AUTH_SECRET || ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("prelaunch-preview"));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Pre-launch ends automatically at LAUNCH_AT (default: 19 Dec 2026, 10:00 IST). */
const LAUNCH_AT = Date.parse(process.env.LAUNCH_AT || "2026-12-19T10:00:00+05:30");

/** Personal portfolio sites served from public/p-<name>/ on name.ROOT_DOMAIN. */
const PORTFOLIOS = new Set(["saktheeswaran"]);
const hostSub = (req: NextRequest) => { const h = (req.headers.get("host") || "").toLowerCase().split(":")[0]; return h.endsWith("." + ROOT) ? h.slice(0, -(ROOT.length + 1)) : ""; };

async function prelaunch(req: NextRequest): Promise<NextResponse | null> {
  if (process.env.PRELAUNCH !== "1") return null;
  if (PORTFOLIOS.has(hostSub(req))) return null;
  if (Number.isFinite(LAUNCH_AT) && Date.now() >= LAUNCH_AT) return null;
  const parts = req.nextUrl.pathname.split("/");
  const first = parts[1] || "";
  if (OPEN.has(first)) return null;
  if (first === "site" && ["assets", "img", "art"].includes(parts[2] || "")) return null;
  const key = process.env.PRELAUNCH_KEY;
  const ck = req.cookies.get("an_preview")?.value;
  if (ck && ((key && ck === key) || (process.env.AUTH_SECRET && ck === (await previewToken())))) return null;
  const url = req.nextUrl.clone(); url.pathname = "/coming-soon"; url.search = "";
  if (!first) return NextResponse.rewrite(url);
  return NextResponse.redirect(url, 307);
}

/** name.ROOT_DOMAIN shows that freelancer's portfolio. */
export async function middleware(req: NextRequest) {
  const pre = await prelaunch(req);
  if (pre) return pre;
  const host = (req.headers.get("host") || "").toLowerCase().split(":")[0];
  if (/^\/p-[a-z0-9-]+(\/|$)/.test(req.nextUrl.pathname) && !PORTFOLIOS.has(hostSub(req))) { const u = req.nextUrl.clone(); u.pathname = "/_not-found-portfolio"; return NextResponse.rewrite(u); }
  if (!host.endsWith("." + ROOT)) return NextResponse.next();
  const sub = host.slice(0, -(ROOT.length + 1));
  if (!sub || sub.includes(".") || SKIP.includes(sub)) return NextResponse.next();
  const p = req.nextUrl.pathname;
  if (PORTFOLIOS.has(sub)) {
    const url = req.nextUrl.clone(); const base = `/p-${sub}`;
    if (p === "/" || p === "") url.pathname = `${base}/index.html`;
    else if (/\.[a-z0-9]+$/i.test(p)) url.pathname = base + p;
    else url.pathname = base + p.replace(/\/$/, "") + ".html";
    return NextResponse.rewrite(url);
  }
  if (p === "/" || p === "") {
    const url = req.nextUrl.clone(); url.pathname = `/freelancers/${sub}`; return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
