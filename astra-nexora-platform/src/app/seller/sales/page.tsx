import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "My sales", robots: { index: false } };
export default async function Sales() {
  const u = await requireRole("SELLER", "/seller/sales");
  const seller = await db.sellerProfile.findUnique({ where: { userId: u.id } });
  const items = seller ? await db.orderItem.findMany({ where: { sellerId: seller.id }, include: { order: true }, orderBy: { order: { createdAt: "desc" } } }) : [];
  const paid = items.filter((i) => i.order.status === "PAID");
  const gross = paid.reduce((s, i) => s + i.priceMinor, 0), fee = paid.reduce((s, i) => s + i.commissionMinor, 0);
  return (<section className="section"><div className="wrap"><h1>My sales</h1>
    <div className="grid g3"><div className="card"><h3>Paid orders</h3><p>{paid.length}</p></div><div className="card"><h3>Gross</h3><p>Rs {gross / 100}</p></div><div className="card"><h3>Your share</h3><p>Rs {(gross - fee) / 100}</p></div></div>
    <p className="muted">Payouts are settled manually for now. We will contact you when a payout is due.</p>
    {items.length === 0 ? <p>No orders yet.</p> : <table><thead><tr><th>Date</th><th>Item</th><th>Price</th><th>Status</th></tr></thead><tbody>
      {items.map((i) => <tr key={i.id}><td>{i.order.createdAt.toLocaleDateString("en-IN")}</td><td>{i.titleSnapshot}</td><td>Rs {i.priceMinor / 100}</td><td><span className="tag">{i.order.status === "PAID" ? "Paid" : i.order.status === "PENDING_PAYMENT" ? "Waiting for payment" : i.order.status.toLowerCase()}</span></td></tr>)}
    </tbody></table>}
  </div></section>);
}
