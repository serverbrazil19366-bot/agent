import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { razorpayEnabled } from "@/lib/razorpay";
import { confirmService } from "../actions/service-orders";

export const metadata = { title: "My hired services", robots: { index: false } };
export const dynamic = "force-dynamic";
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN");
const LABEL: Record<string, string> = { PENDING_PAYMENT: "Waiting for payment", PAID: "In progress", DELIVERED: "Delivered. Please review", COMPLETED: "Completed", CANCELLED: "Cancelled" };
export default async function ServiceOrders({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams; const u = await requireUser("/service-orders");
  const list = await db.serviceOrder.findMany({ where: { clientId: u.id }, orderBy: { createdAt: "desc" }, include: { freelancer: { include: { user: { select: { name: true } } } } } });
  const online = razorpayEnabled(); const upi = process.env.PAYMENT_UPI_ID;
  return (<><link rel="stylesheet" href="/css/dash.css" precedence="default" />
    <section className="section"><div className="wrap">
    <div className="dh"><div><h1>My hired services</h1><p>Orders you placed with freelancers. We hold your payment until you confirm the work.</p></div><div className="dh-actions"><Link className="btn" href="/freelancers">Find a freelancer</Link></div></div>
    <Flash ok={sp.ok} error={sp.error} />
    {list.length === 0 ? <div className="empty"><b>No hired services yet</b>Open a freelancer's page and choose "Hire for this".</div> : list.map((o) => (
      <div className="panel" key={o.id}>
        <h2>{o.title} <span className={o.status === "COMPLETED" ? "chip live" : o.status === "PENDING_PAYMENT" ? "chip new" : "chip"}>{LABEL[o.status]}</span></h2>
        <p className="meta" style={{ color: "#64748b" }}>{o.number} · <Link href={`/freelancers/${o.freelancer.slug}`}>{o.freelancer.user.name}</Link> · {o.createdAt.toLocaleDateString("en-IN")}</p>
        <p>You pay <b>{rs(o.totalMinor)}</b> <span className="muted">({rs(o.priceMinor)} freelancer + {rs(o.feeMinor)} service fee)</span></p>
        {o.status === "PENDING_PAYMENT" && (online ? <p><button type="button" className="btn pay-now" data-service={o.id}>Pay {rs(o.totalMinor)} online</button> <small className="muted">UPI, cards, net banking</small></p>
          : <p className="dh-banner warn">Pay {rs(o.totalMinor)}{upi ? <> by UPI to <b>{upi}</b></> : " using the details we send you"}, quoting <b>{o.number}</b> as the note. We confirm it and tell your freelancer to start. Questions? <Link href="/contact">Contact us</Link>.</p>)}
        {o.status === "DELIVERED" && <><blockquote className="rv">{o.deliveryNote}</blockquote>
          <form action={confirmService}><input type="hidden" name="id" value={o.id} /><button className="btn" type="submit">Confirm the work is done</button> <small className="muted">This releases the payment to the freelancer. Not happy? <Link href="/contact">Tell us first</Link>.</small></form></>}
        {o.status === "COMPLETED" && <p><Link className="btn ghost small" href={`/freelancers/${o.freelancer.slug}#reviews-form`}>Leave a review</Link></p>}
      </div>))}
  </div>{online && <script src="/js/pay.js" defer />}</section></>);
}
