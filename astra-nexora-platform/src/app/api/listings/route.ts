import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/** Public, read-only: published community listings for the marketing pages. */
export async function GET(req: Request) {
  const section = new URL(req.url).searchParams.get("section") === "store" ? "store" : "marketplace";
  const list = await db.product.findMany({
    where: { status: "PUBLISHED", section }, orderBy: { createdAt: "desc" }, take: 60,
    include: { images: { take: 1 }, seller: { select: { storeName: true } } },
  });
  const items = list.map((p) => ({
    slug: p.slug, title: p.title, summary: p.summary, category: p.categoryName, store: p.seller.storeName,
    free: p.priceMinor === 0, image: p.images[0] ? `/api/media/${p.images[0].storageKey}` : null,
  }));
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
}
