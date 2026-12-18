import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITE_URL || "http://localhost:3100";
  if (process.env.PRELAUNCH === "1" && Date.now() < Date.parse(process.env.LAUNCH_AT || "2026-12-19T10:00:00+05:30")) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/freelancer", "/seller", "/api/", "/login", "/register", "/projects/track"] }], sitemap: `${base}/sitemap.xml` };
}
