import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_LABEL, TRANSITIONS } from "@/lib/project-flow";
import { adminSetStatus, adminAssign, adminNote } from "../../../actions/projects";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Project (admin)", robots: { index: false } };
export default async function AdminProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/projects");
  const { id } = await params; const sp = await searchParams;
  const p = await db.project.findUnique({ where: { id }, include: { updates: { orderBy: { createdAt: "desc" } }, assignments: { include: { freelancer: { include: { user: true } } } } } });
  if (!p) notFound();
  const freelancers = await db.freelancerProfile.findMany({ where: { status: "APPROVED" }, include: { user: true } });
  const next = TRANSITIONS[p.status] ?? [];
  return (<section className="section"><div className="wrap">
    <h1>{p.title}</h1><Flash ok={sp.ok} error={sp.error} />
    <p><span className="tag">{STATUS_LABEL[p.status]}</span> {p.ref} · {p.category}</p>
    <div className="card"><p>{p.description}</p>
      <p className="muted">{p.contactName} · {p.contactEmail} · {p.contactPhone ?? "no phone"} · Budget {p.budget ?? "n/a"} · Timeline {p.timeline ?? "n/a"}</p>
      <p className="muted">Signed agreement: {p.signedName ?? "none"}{p.agreedAt ? ` on ${p.agreedAt.toLocaleString("en-IN")} from IP ${p.agreedIp} (terms ${p.termsVersion})` : ""}</p>
      {p.links && <p>Links: {p.links}</p>}</div>
    <h2>Move status</h2>
    <div className="row">{next.map((s) => <form key={s} action={adminSetStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value={s} /><button className="btn ghost" type="submit">{STATUS_LABEL[s]}</button></form>)}{next.length === 0 && <span>No further steps.</span>}</div>
    <h2>Assign freelancer</h2>
    {(p.status === "APPROVED" || p.status === "FREELANCER_ASSIGNED") ? (
      <form action={adminAssign} className="row"><input type="hidden" name="id" value={p.id} />
        <select name="freelancerId" required defaultValue=""><option value="" disabled>Select approved freelancer</option>{freelancers.map((f) => <option key={f.id} value={f.id}>{f.user.name} — {f.category}</option>)}</select>
        <button className="btn" type="submit">Send offer</button></form>
    ) : <p className="muted">Approve the project first.</p>}
    <ul>{p.assignments.map((a) => <li key={a.id}>{a.freelancer.user.name}: {a.status}</li>)}</ul>
    <h2>Add note</h2>
    <form action={adminNote} className="stack"><input type="hidden" name="id" value={p.id} />
      <textarea name="message" required maxLength={2000} />
      <label className="check"><input type="checkbox" name="internal" defaultChecked /><span>Internal only (hidden from customer)</span></label>
      <button className="btn" type="submit">Save</button></form>
    <h2>History</h2>
    <ul className="timeline">{p.updates.map((u) => <li key={u.id}>{u.internal && <span className="tag">internal</span>} {u.message}<br /><small>{u.createdAt.toLocaleString("en-IN")}</small></li>)}</ul>
  </div></section>);
}
