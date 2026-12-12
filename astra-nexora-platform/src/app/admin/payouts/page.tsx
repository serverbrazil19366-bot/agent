import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordPayout } from "../../actions/payouts";

export const metadata = { title: "Seller payouts (admin)", robots: { index: false } };
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export default async function Payouts({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/payouts");
  const sp = await searchParams;
  const items = await db.orderItem.findMany({ where: { order: { status: "PAID" } }, select: { sellerId: true, priceMinor: true, commissionMinor: true, product: { select: { seller: { select: { storeName: true, user: { select: { id: true, name: true, email: true } } } } } } } });
  const paid = await db.payout.groupBy({ by: ["userId"], where: { account: "SELLER", status: "PAID" }, _sum: { amountMinor: true } });
  const paidMap = new Map(paid.map((p) => [p.userId, p._sum.amountMinor || 0]));
  const rows = new Map<string, { id: string; store: string; name: string; email: string; gross: number; fee: number }>();
  for (const it of items) {
    const s = it.product.seller; if (!s) continue;
    const r = rows.get(s.user.id) || { id: s.user.id, store: s.storeName, name: s.user.name, email: s.user.email, gross: 0, fee: 0 };
    r.gross += it.priceMinor; r.fee += it.commissionMinor; rows.set(s.user.id, r);
  }
  const list = [...rows.values()].map((r) => ({ ...r, earned: r.gross - r.fee, paid: paidMap.get(r.id) || 0 })).map((r) => ({ ...r, due: r.earned - r.paid })).sort((a, b) => b.due - a.due);
  const history = await db.payout.findMany({ where: { account: "SELLER" }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 30 });
  return (<section className="section"><div className="wrap"><h1>Seller payouts</h1>
    <p className="lead">What each seller has earned from paid orders, after our fee, and what is still to be paid. Pay them by bank transfer or UPI, then record it here. This page only keeps the record; it does not move money.</p>
    {sp.ok && <p className="note" role="status">{sp.ok}</p>}{sp.error && <p className="note error" role="alert">{sp.error}</p>}
    {list.length === 0 ? <p>No paid orders yet, so nothing is owed.</p> :
      <div style={{ overflowX: "auto" }}><table className="table" style={{ width: "100%" }}><thead><tr><th>Seller</th><th>Sales</th><th>Our fee</th><th>Earned</th><th>Already paid</th><th>To pay now</th><th>Record a payment</th></tr></thead><tbody>
        {list.map((r) => <tr key={r.id}><td><b>{r.store}</b><br /><small>{r.name} · {r.email}</small></td><td>{rs(r.gross)}</td><td>{rs(r.fee)}</td><td>{rs(r.earned)}</td><td>{rs(r.paid)}</td><td><b>{rs(r.due)}</b></td>
          <td>{r.due > 0 ? <form action={recordPayout} className="row"><input type="hidden" name="userId" value={r.id} /><input name="amount" type="number" step="0.01" min="1" defaultValue={(r.due / 100).toFixed(2)} style={{ width: 110 }} aria-label="Amount in rupees" /><input name="note" placeholder="UPI / bank reference" /><button className="btn" type="submit">Mark paid</button></form> : <span className="tag">Settled</span>}</td></tr>)}
      </tbody></table></div>}
    <h2 style={{ marginTop: 28 }}>Recent payments</h2>
    {history.length === 0 ? <p>None recorded yet.</p> : <ul>{history.map((h) => <li key={h.id}>{h.createdAt.toLocaleDateString("en-IN")} · {h.user.name} · {rs(h.amountMinor)}{h.note ? ` · ${h.note}` : ""}</li>)}</ul>}
  </div></section>);
}
