import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Seller dashboard", robots: { index: false } };
export default async function SellerHome({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const u = await requireRole("SELLER", "/seller");
  const s = await db.sellerProfile.findUnique({ where: { userId: u.id }, include: { products: { orderBy: { createdAt: "desc" } } } });
  return (<section className="section"><div className="wrap">
    <h1>Seller dashboard</h1><p><a href="/seller/sales">My sales</a></p><Flash ok={sp.ok} error={sp.error} />
    {s && <p>{s.storeName} · seller status <span className="tag">{s.status}</span> · <Link href="/sell">Edit store</Link></p>}
    {s && (() => { const live = s.products.some((x) => x.status === "PUBLISHED"); const sub = s.products.length > 0; const steps = [["Apply", true], ["Approved", s.status === "APPROVED"], ["Add a product", sub], ["Live", live]] as [string, boolean][];
      return <p className="row" style={{ gap: 10, flexWrap: "wrap" }}>{steps.map(([l, ok], i) => <span key={l} className={ok ? "tag live" : "tag"}>{i + 1}. {l}{ok ? " (done)" : ""}</span>)}</p>; })()}
    {s?.status === "PENDING" && <div className="notice">Your store is waiting for approval. You can already add products; they go live after approval.</div>}
    <p><Link className="btn" href="/seller/products/new">Add a product</Link></p>
    <h2>Your products</h2>
    {!s || s.products.length === 0 ? <p>No products yet.</p> : (
      <table><thead><tr><th>Title</th><th>Section</th><th>Price</th><th>Status</th></tr></thead><tbody>
        {s.products.map((p) => <tr key={p.id}><td>{p.status === "PUBLISHED" ? <Link href={`/p/${p.slug}`}>{p.title}</Link> : p.title}</td><td>{p.section}</td><td>{p.priceMinor === 0 ? "Free" : `Rs ${p.priceMinor / 100}`}</td><td><span className="tag">{({ PENDING_REVIEW: "In review", PUBLISHED: "Live", REJECTED: "Needs changes", DRAFT: "Draft", ARCHIVED: "Archived" } as Record<string, string>)[p.status] ?? p.status}</span>{p.rejectionNote ? ` ${p.rejectionNote}` : ""}</td></tr>)}
      </tbody></table>)}
  </div></section>);
}
