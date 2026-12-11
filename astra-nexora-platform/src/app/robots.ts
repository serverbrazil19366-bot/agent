import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITE_URL || "http://localhost:3100";
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/freelancer", "/seller", "/api/", "/login", "/register", "/projects/track"] }], sitemap: `${base}/sitemap.xml` };
}
