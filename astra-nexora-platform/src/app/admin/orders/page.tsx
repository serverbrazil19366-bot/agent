import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminOrder } from "../../actions/orders";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Orders (admin)", robots: { index: false } };
export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/orders"); const sp = await searchParams;
  const list = await db.order.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 200, include: { user: true, items: true } });
  return (<section className="section"><div className="wrap"><h1>Orders</h1><Flash ok={sp.ok} error={sp.error} />
    {list.length === 0 && <p>No orders yet.</p>}
    {list.map((o) => (<div className="card" key={o.id} style={{ marginBottom: 14 }}>
      <h3>{o.number} <span className="tag">{o.status}</span></h3>
      <p className="muted">{o.user.name} ({o.user.email}) · {o.createdAt.toLocaleString("en-IN")} · Rs {o.totalMinor / 100}</p>
      <p>{o.items.map((i) => i.titleSnapshot).join(", ")}</p>
      {o.status === "PENDING_PAYMENT" && <div className="row">
        <form action={adminOrder}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="decision" value="paid" /><button className="btn" type="submit">Mark paid</button></form>
        <form action={adminOrder}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="decision" value="cancel" /><button className="btn ghost" type="submit">Cancel</button></form></div>}
    </div>))}</div></section>);
}
