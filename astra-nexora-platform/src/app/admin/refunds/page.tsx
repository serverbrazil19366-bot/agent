import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { decideRefund } from "../../actions/refunds";

export const metadata = { title: "Refund requests (admin)", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Refunds({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/refunds"); const sp = await searchParams;
  const list = await db.refundRequest.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { order: { include: { items: true, user: { select: { name: true, email: true } } } } } });
  return (<section className="section"><div className="wrap"><h1>Refund requests</h1><Flash ok={sp.ok} error={sp.error} />
    <p className="lead">Digital products are refunded only if broken, not as described, or not delivered. Approving closes the download and lowers the seller's earnings. Send the money back from Razorpay or UPI yourself.</p>
    {list.length === 0 && <p>None yet.</p>}
    {list.map((r) => <div className="card" key={r.id} style={{ marginBottom: 12 }}>
      <h3>{r.order.number} <span className="tag">{r.status}</span></h3>
      <p className="muted">{r.order.user.name} ({r.order.user.email}) · Rs {r.order.totalMinor / 100} · {r.order.items.map((i) => i.titleSnapshot).join(", ")} · {r.createdAt.toLocaleDateString("en-IN")}</p>
      <p>{r.reason}</p>
      {r.status === "PENDING" ? <form action={decideRefund} className="row"><input type="hidden" name="id" value={r.id} /><input name="note" placeholder="Note to the buyer" />
        <button className="btn" name="decision" value="approve" type="submit">Approve</button><button className="btn ghost" name="decision" value="reject" type="submit">Decline</button></form> : r.note && <p className="muted">Note: {r.note}</p>}
    </div>)}
  </div></section>);
}
