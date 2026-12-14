import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { razorpayEnabled } from "@/lib/razorpay";
import { requestRefund } from "../actions/refunds";

export const metadata = { title: "My purchases", robots: { index: false } };
export default async function Orders({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams; const u = await requireUser("/orders");
  const orders = await db.order.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, include: { refunds: true, items: { include: { product: { include: { files: true } } } } } });
  const upi = process.env.PAYMENT_UPI_ID; const online = razorpayEnabled();
  return (<section className="section"><div className="wrap"><h1>My purchases</h1><Flash ok={sp.ok} error={sp.error} />
    {orders.length === 0 && <p>No purchases yet. <Link href="/browse">Browse listings</Link></p>}
    {orders.map((o) => (<div className="card" key={o.id} style={{ marginBottom: 14 }}>
      <h3>{o.number} <span className="tag">{o.status === "PAID" ? "Paid" : o.status === "PENDING_PAYMENT" ? "Waiting for payment" : o.status.toLowerCase()}</span></h3>
      <p className="muted">{o.createdAt.toLocaleDateString("en-IN")} · Total Rs {o.totalMinor / 100}</p>
      {o.items.map((it) => (<p key={it.id}><Link href={`/p/${it.product.slug}`}>{it.titleSnapshot}</Link>
        {o.status === "PAID" && it.product.files[0] && <> · <a className="btn" href={`/api/download/${it.product.files[0].id}`}>Download</a></>}
        {o.status === "PAID" && it.product.link && <> · <a href={it.product.link} target="_blank" rel="noopener nofollow">Open product</a></>}</p>))}
      {o.status === "PENDING_PAYMENT" && online && <p><button type="button" className="btn pay-now" data-order={o.id}>Pay Rs {o.totalMinor / 100} online</button> <small className="muted">UPI, cards, net banking. Your download unlocks as soon as payment is confirmed.</small></p>}
      {o.status === "PENDING_PAYMENT" && !online && <p className="notice">Pay Rs {o.totalMinor / 100}{upi ? <> by UPI to <b>{upi}</b></> : <> using the details we send you</>}, and quote <b>{o.number}</b> as the note. Then tell us on <Link href="/contact">the contact page</Link>. We confirm manually, usually within a day, and your download unlocks here.</p>}
      {o.status === "PAID" && <p><a className="btn ghost small" href={`/invoice/order/${o.id}`}>Invoice</a></p>}
      {o.status === "PAID" && !o.refunds.some((r) => r.status === "PENDING") && (Date.now() - (o.paidAt ?? o.createdAt).getTime()) < 7 * 86400_000 && <details><summary>Problem with this product? Ask for a refund</summary><form action={requestRefund} className="stack"><input type="hidden" name="orderId" value={o.id} /><label>What went wrong?<textarea name="reason" required minLength={15} maxLength={1000} /></label><button className="btn ghost" type="submit">Request refund</button></form></details>}
      {o.refunds.some((r) => r.status === "PENDING") && <p className="notice">Refund requested. We will reply within two working days.</p>}
    </div>))}
  </div>{online && <script src="/js/pay.js" defer />}</section>);
}
