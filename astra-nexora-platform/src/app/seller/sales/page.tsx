import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "My sales", robots: { index: false } };
export default async function Sales() {
  const u = await requireRole("SELLER", "/seller/sales");
  const seller = await db.sellerProfile.findUnique({ where: { userId: u.id } });
  const items = seller ? await db.orderItem.findMany({ where: { sellerId: seller.id }, include: { order: true }, orderBy: { order: { createdAt: "desc" } } }) : [];
  const paid = items.filter((i) => i.order.status === "PAID");
  const gross = paid.reduce((s, i) => s + i.priceMinor, 0), fee = paid.reduce((s, i) => s + i.commissionMinor, 0);
  const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  const pend = items.filter((i) => i.order.status === "PENDING_PAYMENT").length;
  return (<>
    <link rel="stylesheet" href="/css/dash.css" precedence="default" />
    <section className="section"><div className="wrap">
    <div className="dh"><div><h1>My sales</h1><p>Every order for your products, and your share after our fee.</p></div><div className="dh-actions"><a className="btn ghost" href="/seller">Back to dashboard</a></div></div>
    <div className="kpis"><div className="kpi"><small>Paid orders</small><b>{paid.length}</b><span>{pend} waiting for payment</span></div><div className="kpi"><small>Sales total</small><b>{rs(gross)}</b><span>before our fee</span></div><div className="kpi"><small>Our fee</small><b>{rs(fee)}</b><span>platform share</span></div><div className="kpi hi"><small>Your share</small><b>{rs(gross - fee)}</b><span>earned so far</span></div></div>
    <div className="panel"><h2>Orders</h2>
    {items.length === 0 ? <div className="empty"><b>No orders yet</b>Orders appear here as soon as a buyer places one.</div> : <table className="dtable"><thead><tr><th>Date</th><th>Item</th><th>Price</th><th>Status</th></tr></thead><tbody>
      {items.map((i) => <tr key={i.id}><td>{i.order.createdAt.toLocaleDateString("en-IN")}</td><td>{i.titleSnapshot}</td><td>{rs(i.priceMinor)}</td><td><span className={i.order.status === "PAID" ? "chip live" : "chip wait"}>{i.order.status === "PAID" ? "Paid" : i.order.status === "PENDING_PAYMENT" ? "Waiting for payment" : i.order.status.toLowerCase()}</span></td></tr>)}
    </tbody></table>}</div>
    <p className="muted">Payouts are sent by bank transfer or UPI. You get a notification each time one is recorded.</p>
  </div></section></>);
}
