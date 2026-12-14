import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Seller dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const LABEL: Record<string, string> = { DRAFT: "Draft", PENDING_REVIEW: "In review", PUBLISHED: "Live", REJECTED: "Needs changes", ARCHIVED: "Archived" };
export default async function SellerHome({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const u = await requireRole("SELLER", "/seller");
  const s = await db.sellerProfile.findUnique({ where: { userId: u.id }, include: { products: { orderBy: { createdAt: "desc" } } } });
  const items = s ? await db.orderItem.findMany({ where: { sellerId: s.id, order: { status: "PAID" } }, include: { order: { select: { createdAt: true, number: true } } }, orderBy: { order: { createdAt: "desc" } } }) : [];
  const payouts = await db.payout.aggregate({ where: { userId: u.id, account: "SELLER", status: "PAID" }, _sum: { amountMinor: true } });
  const gross = items.reduce((a, i) => a + i.priceMinor, 0), fee = items.reduce((a, i) => a + i.commissionMinor, 0);
  const earned = gross - fee, paidOut = payouts._sum.amountMinor || 0, due = Math.max(0, earned - paidOut);
  const live = s?.products.filter((p) => p.status === "PUBLISHED").length ?? 0;
  const review = s?.products.filter((p) => p.status === "PENDING_REVIEW").length ?? 0;
  const salesBy = new Map<string, { n: number; sum: number }>();
  for (const i of items) { const x = salesBy.get(i.productId) || { n: 0, sum: 0 }; x.n++; x.sum += i.priceMinor - i.commissionMinor; salesBy.set(i.productId, x); }
  const steps: [string, boolean][] = [["Store approved", s?.status === "APPROVED"], ["First product added", (s?.products.length ?? 0) > 0], ["First product live", live > 0], ["First sale", items.length > 0]];
  return (<>
    <link rel="stylesheet" href="/css/dash.css" precedence="default" />
    <section className="section"><div className="wrap">
    <div className="dh"><div><h1>{s?.storeName ?? "Seller dashboard"}</h1><p>Manage your products, see your sales and what we owe you.</p></div>
      <div className="dh-actions"><Link className="btn" href="/seller/products/new">Add a product</Link><Link className="btn ghost" href="/seller/sales">All sales</Link><Link className="btn ghost" href="/sell">Edit store</Link></div></div>
    <Flash ok={sp.ok} error={sp.error} />
    {s?.status === "PENDING" && <div className="dh-banner warn"><b>Store under review.</b> You can already add products. They go live after our team approves your store, usually within a day.</div>}
    {s?.status === "APPROVED" && live === 0 && <div className="dh-banner"><b>Store approved.</b> Add your first product. We review it and publish it in the Marketplace or Digital Store.</div>}
    {s?.status === "APPROVED" && live > 0 && <div className="dh-banner ok"><b>You are live.</b> {live} product{live === 1 ? "" : "s"} visible to buyers.</div>}
    {s?.status === "REJECTED" && <div className="dh-banner bad"><b>Store needs changes.</b> Update your store details and save so we can review again.</div>}
    <div className="kpis">
      <div className="kpi hi"><small>To be paid</small><b>{rs(due)}</b><span>after our fee</span></div>
      <div className="kpi"><small>Earned</small><b>{rs(earned)}</b><span>{items.length} paid sale{items.length === 1 ? "" : "s"}</span></div>
      <div className="kpi"><small>Already paid out</small><b>{rs(paidOut)}</b><span>sent to you</span></div>
      <div className="kpi"><small>Products</small><b>{live}</b><span>live · {review} in review</span></div>
    </div>
    <div className="dgrid"><div>
      <div className="panel"><h2>Your products <Link href="/seller/products/new">+ Add</Link></h2>
        {!s || s.products.length === 0 ? <div className="empty"><b>No products yet</b>Add a tool, template or resource. Free items are welcome too.</div> : (
          <table className="dtable"><thead><tr><th>Title</th><th>Where</th><th>Price</th><th>Sales</th><th>Status</th></tr></thead><tbody>
            {s.products.map((p) => { const x = salesBy.get(p.id); return <tr key={p.id}><td>{p.status === "PUBLISHED" ? <Link href={`/p/${p.slug}`}>{p.title}</Link> : p.title}</td><td>{p.section === "marketplace" ? "Marketplace" : "Digital Store"}</td><td>{p.priceMinor === 0 ? "Free" : rs(p.priceMinor)}</td><td>{x ? `${x.n} · ${rs(x.sum)}` : "-"}</td><td><span className={p.status === "PUBLISHED" ? "chip live" : p.status === "PENDING_REVIEW" ? "chip new" : "chip wait"}>{LABEL[p.status] ?? p.status}</span></td></tr>; })}
          </tbody></table>)}</div>
      <div className="panel"><h2>Recent sales <Link href="/seller/sales">See all</Link></h2>
        {items.length === 0 ? <div className="empty"><b>No sales yet</b>Share your product link and keep your description clear and honest. Sales appear here after payment is confirmed.</div> :
          <table className="dtable"><thead><tr><th>Date</th><th>Item</th><th>Your share</th></tr></thead><tbody>{items.slice(0, 6).map((i) => <tr key={i.id}><td>{i.order.createdAt.toLocaleDateString("en-IN")}</td><td>{i.titleSnapshot}</td><td>{rs(i.priceMinor - i.commissionMinor)}</td></tr>)}</tbody></table>}</div>
    </div><div>
      <div className="panel"><h2>Getting started</h2>
        <ul className="todo">{steps.map(([l, ok]) => <li key={l} className={ok ? "done" : ""}><i>{ok ? "✓" : ""}</i><span>{l}</span></li>)}</ul></div>
      <div className="panel"><h2>How payouts work</h2>
        <p style={{ margin: 0, lineHeight: 1.7, color: "#42526e" }}>When a buyer pays, the sale shows here. We keep our fee and pay the rest to you by bank transfer or UPI. Our team records each payout, and you get a notification when one is sent.</p></div>
    </div></div>
  </div></section></>);
}
