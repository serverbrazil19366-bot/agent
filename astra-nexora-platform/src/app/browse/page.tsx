import Link from "next/link";
import { db } from "@/lib/db";
import { MARKET_CATS, STORE_CATS } from "@/lib/catalog";

export const metadata = { title: "Browse listings", description: "Approved software, tools and digital resources from Astra Nexora sellers." };
export default async function Browse({ searchParams }: { searchParams: Promise<{ section?: string; cat?: string; q?: string }> }) {
  const { section = "marketplace", cat, q } = await searchParams;
  const sec = section === "store" ? "store" : "marketplace";
  const cats = sec === "store" ? STORE_CATS : MARKET_CATS;
  const list = await db.product.findMany({
    where: { status: "PUBLISHED", section: sec, ...(cat ? { categoryName: cat } : {}), ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { summary: { contains: q, mode: "insensitive" } }] } : {}) },
    include: { images: true, seller: { select: { storeName: true } } }, orderBy: { createdAt: "desc" },
  });
  return (<section className="section"><div className="wrap">
    <h1>{sec === "store" ? "Digital Store resources" : "Marketplace listings"}</h1>
    <p className="row"><Link href="/browse?section=marketplace">Marketplace</Link><Link href="/browse?section=store">Digital Store</Link><Link href="/sell">Sell on Astra Nexora</Link></p>
    <form className="row" method="get" style={{ margin: "16px 0" }}>
      <input type="hidden" name="section" value={sec} />
      <input name="q" defaultValue={q} placeholder="Search" aria-label="Search" style={{ maxWidth: 280 }} />
      <select name="cat" defaultValue={cat ?? ""} aria-label="Category" style={{ maxWidth: 240 }}><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
      <button className="btn" type="submit">Filter</button>
    </form>
    {list.length === 0 ? <div className="notice">No approved listings here yet. Sellers can <Link href="/sell">apply to list products</Link>.</div> :
      <div className="grid g3">{list.map((p) => (
        <article className="card" key={p.id}>
          {p.images[0] && <img src={`/api/media/${p.images[0].storageKey}`} alt={p.title} style={{ width: "100%", aspectRatio: "3/2", objectFit: "cover", borderRadius: 12, marginBottom: 12 }} />}
          <span className="tag">{p.categoryName}</span><h3><Link href={`/p/${p.slug}`}>{p.title}</Link></h3><p>{p.summary}</p>
          <p className="muted">by {p.seller.storeName}</p>
          <p className="price"><b>{p.priceMinor === 0 ? "Free" : `Rs ${p.priceMinor / 100}`}</b> <Link className="btn ghost" href={`/p/${p.slug}`}>{p.priceMinor === 0 ? "View" : "Buy"}</Link></p>
        </article>))}</div>}
  </div></section>);
}
