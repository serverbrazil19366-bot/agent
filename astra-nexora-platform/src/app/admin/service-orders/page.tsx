import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { adminServicePaid, adminRefundService } from "../../actions/service-orders";

export const metadata = { title: "Service orders (admin)", robots: { index: false } };
export const dynamic = "force-dynamic";
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN");
export default async function AdminServiceOrders({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/service-orders"); const sp = await searchParams;
  const list = await db.serviceOrder.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { client: { select: { name: true, email: true } }, freelancer: { include: { user: { select: { name: true } } } } } });
  return (<section className="section"><div className="wrap"><h1>Service orders</h1><Flash ok={sp.ok} error={sp.error} />
    <p className="lead">Clients who hired a freelancer package. When payment arrives (online or by UPI), mark it paid so the freelancer can start.</p>
    {list.length === 0 && <p>None yet.</p>}
    {list.map((o) => <div className="card" key={o.id} style={{ marginBottom: 12 }}>
      <h3>{o.number} · {o.title} <span className="tag">{o.status}</span></h3>
      <p className="muted">{o.client.name} ({o.client.email}) hired {o.freelancer.user.name} · client pays {rs(o.totalMinor)} = {rs(o.priceMinor)} freelancer + {rs(o.feeMinor)} fee</p>
      <p style={{ whiteSpace: "pre-wrap" }}>{o.brief}</p>
      <p className="muted">Agreement: signed by {o.signedName ?? "-"} on {o.agreedAt ? o.agreedAt.toLocaleString("en-IN") : "-"} · <a href={`/service-orders/${o.id}/agreement`} target="_blank">open</a>{o.acceptedAt ? ` · freelancer accepted ${o.acceptedAt.toLocaleDateString("en-IN")}` : ""}{o.deliveredAt ? ` · delivered ${o.deliveredAt.toLocaleDateString("en-IN")}` : ""}{o.revisionCount ? ` · ${o.revisionCount} change request(s)` : ""}</p>
      {o.revisionNote && o.status === "REVISION" && <p><b>Client wants:</b> {o.revisionNote}</p>}
      {["PAID", "ACCEPTED", "DELIVERED", "REVISION", "CANCELLED"].includes(o.status) && <form action={adminRefundService} className="row"><input type="hidden" name="id" value={o.id} /><input name="note" placeholder="Refund reason / reference" /><button className="btn ghost" type="submit">Refund client</button></form>}
      {o.status === "PENDING_PAYMENT" && <form action={adminServicePaid}><input type="hidden" name="id" value={o.id} /><button className="btn" type="submit">Mark paid</button></form>}
    </div>)}
  </div></section>);
}
