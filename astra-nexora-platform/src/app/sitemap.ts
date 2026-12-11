import type { MetadataRoute } from "next";
import fs from "node:fs";
import path from "node:path";
import { db } from "@/lib/db";
import { SERVICES, POLICIES } from "@/lib/pages-content";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || "http://localhost:3100";
  const fixed = ["/", "/solutions/", "/products/", "/marketplace/", "/digital-store/", "/developers/", "/insights/", "/about/", "/contact/", "/privacy/", "/terms/", "/academy/", "/partnerships/", "/resources/", "/support-center/", "/projects/submit", "/freelancers", "/browse?section=marketplace", "/browse?section=store", "/become-a-freelancer", "/sell"];
  const [f, p] = await Promise.all([db.freelancerProfile.findMany({ where: { status: "APPROVED" }, select: { slug: true } }), db.product.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } })]);
  let sub: string[] = [];
  try { sub = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/site/_subpage_urls.json"), "utf8")); } catch {}
  const urls = [...fixed, ...sub, ...Object.keys(SERVICES).map((s) => `/services/${s}`), ...Object.keys(POLICIES).map((s) => `/policies/${s}`), ...f.map((x) => `/freelancers/${x.slug}`), ...p.map((x) => `/p/${x.slug}`)];
  return urls.map((u) => ({ url: base + u }));
}
