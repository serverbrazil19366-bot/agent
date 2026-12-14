import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordPayout } from "../../actions/payouts";
import { getSetting } from "@/lib/settings";

export const metadata = { title: "Seller payouts (admin)", robots: { index: false } };
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export default async function Payouts({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/payouts");
  const sp = await searchParams;
  const hold = await getSetting("payout.hold_days"); const cutoff = Date.now() - hold * 86400_000;
  const items = await db.orderItem.findMany({ where: { order: { status: "PAID" } }, select: { order: { select: { paidAt: true, createdAt: true } }, sellerId: true, priceMinor: true, commissionMinor: true, product: { select: { seller: { select: { storeName: true, user: { select: { id: true, name: true, email: true } } } } } } } });
  const paid = await db.payout.groupBy({ by: ["userId"], where: { account: "SELLER", status: "PAID" }, _sum: { amountMinor: true } });
  const paidMap = new Map(paid.map((p) => [p.userId, p._sum.amountMinor || 0]));
  const rows = new Map<string, { id: string; store: string; name: string; email: string; gross: number; fee: number; held: number }>();
  for (const it of items) {
    const s = it.product.seller; if (!s) continue;
    const r = rows.get(s.user.id) || { id: s.user.id, store: s.storeName, name: s.user.name, email: s.user.email, gross: 0, fee: 0, held: 0 };
    const ready = (it.order.paidAt ?? it.order.createdAt).getTime() <= cutoff;
    if (ready) { r.gross += it.priceMinor; r.fee += it.commissionMinor; } else r.held += it.priceMinor - it.commissionMinor; rows.set(s.user.id, r);
  }
  const list = [...rows.values()].map((r) => ({ ...r, earned: r.gross - r.fee, paid: paidMap.get(r.id) || 0 })).map((r) => ({ ...r, due: r.earned - r.paid })).sort((a, b) => b.due - a.due);
  const history = await db.payout.findMany({ where: { account: "SELLER" }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 30 });
  const fjobs = await db.serviceOrder.findMany({ where: { status: "COMPLETED" }, select: { priceMinor: true, freelancer: { select: { user: { select: { id: true, name: true, email: true, phone: true } } } } } });
  const fpaid = await db.payout.groupBy({ by: ["userId"], where: { account: "FREELANCER", status: "PAID" }, _sum: { amountMinor: true } });
  const fpaidMap = new Map(fpaid.map((p) => [p.userId, p._sum.amountMinor || 0]));
  const frows = new Map<string, { id: string; name: string; email: string; phone: string | null; earned: number }>();
  for (const j of fjobs) { const u = j.freelancer.user; const r = frows.get(u.id) || { id: u.id, name: u.name, email: u.email, phone: u.phone, earned: 0 }; r.earned += j.priceMinor; frows.set(u.id, r); }
  const flist = [...frows.values()].map((r) => ({ ...r, paid: fpaidMap.get(r.id) || 0 })).map((r) => ({ ...r, due: r.earned - r.paid })).sort((a, b) => b.due - a.due);
  const fhistory = await db.payout.findMany({ where: { account: "FREELANCER" }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 30 });
  return (<section className="section"><div className="wrap"><h1>Seller payouts</h1>
    <p className="lead">What each seller has earned from paid orders, after our fee, and what is still to be paid. Pay them by bank transfer or UPI, then record it here. This page only keeps the record; it does not move money.</p>
    {sp.ok && <p className="note" role="status">{sp.ok}</p>}{sp.error && <p className="note error" role="alert">{sp.error}</p>}
    {list.length === 0 ? <p>No payable orders yet. New sales become payable after the hold period.</p> :
      <div style={{ overflowX: "auto" }}><table className="table" style={{ width: "100%" }}><thead><tr><th>Seller</th><th>Sales</th><th>Our fee</th><th>Earned</th><th>Already paid</th><th>To pay now</th><th>Held ({hold}d)</th><th>Record a payment</th></tr></thead><tbody>
        {list.map((r) => <tr key={r.id}><td><b>{r.store}</b><br /><small>{r.name} · {r.email}</small></td><td>{rs(r.gross)}</td><td>{rs(r.fee)}</td><td>{rs(r.earned)}</td><td>{rs(r.paid)}</td><td><b>{rs(r.due)}</b></td><td>{rs(r.held)}</td>
          <td>{r.due > 0 ? <form action={recordPayout} className="row"><input type="hidden" name="userId" value={r.id} /><input name="amount" type="number" step="0.01" min="1" defaultValue={(r.due / 100).toFixed(2)} style={{ width: 110 }} aria-label="Amount in rupees" /><input name="note" placeholder="UPI / bank reference" /><button className="btn" type="submit">Mark paid</button></form> : <span className="tag">Settled</span>}</td></tr>)}
      </tbody></table></div>}
    <h2 style={{ marginTop: 28 }}>Recent payments</h2>
    {history.length === 0 ? <p>None recorded yet.</p> : <ul>{history.map((h) => <li key={h.id}>{h.createdAt.toLocaleDateString("en-IN")} · {h.user.name} · {rs(h.amountMinor)}{h.note ? ` · ${h.note}` : ""}</li>)}</ul>}
    <h1 style={{ marginTop: 40 }}>Freelancer payouts</h1>
    <p className="lead">Jobs the client has confirmed as done. The freelancer gets their full price. Our fee was charged to the client on top. Pay by UPI or bank transfer, then record it here.</p>
    {flist.length === 0 ? <p>No completed freelancer jobs yet.</p> :
      <div style={{ overflowX: "auto" }}><table className="table" style={{ width: "100%" }}><thead><tr><th>Freelancer</th><th>Earned</th><th>Already paid</th><th>To pay now</th><th>Record a payment</th></tr></thead><tbody>
        {flist.map((r) => <tr key={r.id}><td><b>{r.name}</b><br /><small>{r.email}{r.phone ? ` · ${r.phone}` : ""}</small></td><td>{rs(r.earned)}</td><td>{rs(r.paid)}</td><td><b>{rs(r.due)}</b></td>
          <td>{r.due > 0 ? <form action={recordPayout} className="row"><input type="hidden" name="userId" value={r.id} /><input type="hidden" name="account" value="FREELANCER" /><input name="amount" type="number" step="0.01" min="1" defaultValue={(r.due / 100).toFixed(2)} style={{ width: 110 }} aria-label="Amount in rupees" /><input name="note" placeholder="UPI / bank reference" /><button className="btn" type="submit">Mark paid</button></form> : <span className="tag">Settled</span>}</td></tr>)}
      </tbody></table></div>}
    {fhistory.length > 0 && <ul>{fhistory.map((h) => <li key={h.id}>{h.createdAt.toLocaleDateString("en-IN")} · {h.user.name} · {rs(h.amountMinor)}{h.note ? ` · ${h.note}` : ""}</li>)}</ul>}
  </div></section>);
}
