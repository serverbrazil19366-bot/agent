import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminReviewSeller } from "../../actions/seller";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Sellers (admin)", robots: { index: false } };
export default async function AdminSellers({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireRole("ADMIN", "/admin/sellers");
  const sp = await searchParams;
  const list = await db.sellerProfile.findMany({ include: { user: true, _count: { select: { products: true } } }, orderBy: { createdAt: "desc" } });
  return (<section className="section"><div className="wrap"><h1>Seller applications</h1><Flash ok={sp.ok} />
    {list.length === 0 && <p>None yet.</p>}
    {list.map((s) => (<div className="card" key={s.id} style={{ marginBottom: 14 }}>
      <h3>{s.storeName} <span className="tag">{s.status}</span></h3><p>{s.about}</p><p className="muted">{s.user.name} · {s.user.email} · {s._count.products} products</p>
      <div className="row">{(["approve", "reject", "suspend"] as const).map((d) => <form key={d} action={adminReviewSeller}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="decision" value={d} /><button className={d === "approve" ? "btn" : "btn ghost"} type="submit">{d[0].toUpperCase() + d.slice(1)}</button></form>)}</div>
    </div>))}</div></section>);
}
