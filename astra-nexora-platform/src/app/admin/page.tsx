import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Admin", robots: { index: false } };
export default async function Admin() {
  await requireRole("ADMIN", "/admin");
  const [orders, sellers, products, freelancers, messages, projects, users, subs, jobsPending] = await Promise.all([
    db.order.count({ where: { status: "PENDING_PAYMENT" } }),
    db.sellerProfile.count({ where: { status: "PENDING" } }),
    db.product.count({ where: { status: "PENDING_REVIEW" } }),
    db.freelancerProfile.count({ where: { status: "PENDING" } }),
    db.contactMessage.count(),
    db.project.count({ where: { status: "SUBMITTED" } }),
    db.user.count(), db.newsletterSubscriber.count(), db.job.count({ where: { status: "PENDING" } }),
  ]);
  const todo: [string, number, string][] = [["Orders waiting for payment", orders, "/admin/orders"], ["Sellers to review", sellers, "/admin/sellers"], ["Products to review", products, "/admin/products"], ["Freelancers to review", freelancers, "/admin/freelancers"], ["New projects", projects, "/admin/projects"], ["Job postings to review", jobsPending, "/admin/jobs"]];
  const open = todo.reduce((s, t) => s + t[1], 0);
  return (<section className="section"><div className="wrap">
    <h1>Today</h1><p><Link className="btn" href="/admin/add">+ Quick add a tool or resource</Link></p><p className="lead">{open === 0 ? "Nothing is waiting for you." : `${open} thing${open > 1 ? "s" : ""} waiting for you.`}</p>
    <div className="grid g3">{todo.map(([t, n, h]) => <div className="card" key={t}><h3>{t}</h3><p style={{ fontSize: 32, fontWeight: 800 }}>{n}</p><Link href={h}>Open</Link></div>)}
      <div className="card"><h3>Messages received</h3><p style={{ fontSize: 32, fontWeight: 800 }}>{messages}</p><Link href="/admin/messages">Read</Link></div></div>
    <p className="muted" style={{ marginTop: 18 }}>{users} users · {subs} newsletter subscribers</p>
  </div></section>);
}
