import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { freelancerRespond, freelancerProgress } from "../actions/projects";
import { Flash } from "@/components/Shell";
import { readPackages, ROOT_DOMAIN } from "@/lib/portfolio";
import { deliverService, acceptService, declineService } from "../actions/service-orders";
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN");

export const metadata = { title: "Freelancer dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";
const initialsOf = (n: string) => n.split(" ")[0];
export default async function FreelancerHome({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const u = await requireRole("FREELANCER", "/freelancer");
  const profile = await db.freelancerProfile.findUnique({ where: { userId: u.id }, include: { _count: { select: { portfolio: true } } } });
  const assignments = profile ? await db.projectAssignment.findMany({ where: { freelancerId: profile.id }, include: { project: true }, orderBy: { createdAt: "desc" } }) : [];
  const [hires, reviews] = profile ? await Promise.all([
    db.contactMessage.findMany({ where: { source: `hire:${profile.slug}` }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.review.findMany({ where: { freelancerId: profile.id, approved: true }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]) : [[], []];
  const jobs = profile ? await db.serviceOrder.findMany({ where: { freelancerId: profile.id, status: { notIn: ["PENDING_PAYMENT", "REFUNDED"] } }, include: { client: { select: { name: true, email: true, phone: true } } }, orderBy: { createdAt: "desc" } }) : [];
  const paidOut = (await db.payout.aggregate({ where: { userId: u.id, account: "FREELANCER", status: "PAID" }, _sum: { amountMinor: true } }))._sum.amountMinor || 0;
  const earned = jobs.filter((j) => j.status === "COMPLETED").reduce((a, j) => a + j.priceMinor, 0);
  const holding = jobs.filter((j) => ["PAID", "ACCEPTED", "DELIVERED", "REVISION"].includes(j.status)).reduce((a, j) => a + j.priceMinor, 0);
  const phoneOk = (await db.user.findUnique({ where: { id: u.id }, select: { phoneVerifiedAt: true } }))?.phoneVerifiedAt;
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const links = (profile?.links ?? {}) as Record<string, string | null>;
  const pkgs = readPackages(profile?.packages);
  const steps: [string, boolean, string][] = profile ? [
    ["Profile approved by our team", profile.status === "APPROVED", "/become-a-freelancer"],
    ["WhatsApp number verified", !!phoneOk, "/verify-phone"],
    ["Profile photo added", !!profile.photoKey, "/freelancer/portfolio"],
    ["Cover image added", !!profile.coverKey, "/freelancer/portfolio"],
    ["3 or more projects in your portfolio", profile._count.portfolio >= 3, "/freelancer/portfolio#projects"],
    ["At least one priced service package", pkgs.length > 0, "/freelancer/portfolio"],
    ["WhatsApp or LinkedIn link", !!(links.whatsapp || links.linkedin), "/freelancer/portfolio"],
  ] : [];
  const done = steps.filter((x) => x[1]).length;
  const active = assignments.filter((a) => a.status === "ACCEPTED").length;
  const offers = assignments.filter((a) => a.status === "OFFERED").length;
  const url = profile ? `${profile.slug}.${ROOT_DOMAIN}` : "";
  return (<>
    <link rel="stylesheet" href="/css/dash.css" precedence="default" />
    <section className="section"><div className="wrap">
    <div className="dh"><div><h1>Welcome, {initialsOf(u.name)}</h1><p>{profile?.headline ?? "Set up your freelancer profile to start getting requests."}</p></div>
      <div className="dh-actions"><Link className="btn" href="/freelancer/portfolio">Edit portfolio</Link>{profile && <Link className="btn ghost" href={`/freelancers/${profile.slug}`}>View my page</Link>}<Link className="btn ghost" href="/become-a-freelancer">Profile details</Link></div></div>
    <Flash ok={sp.ok} error={sp.error} />
    {!profile ? <div className="dh-banner warn"><b>No profile yet.</b> <Link href="/become-a-freelancer">Create your freelancer profile</Link></div>
      : profile.status === "PENDING" ? <div className="dh-banner warn"><b>Under review.</b> Our team checks every profile, usually within a day. You can keep improving your portfolio while you wait.</div>
      : profile.status === "APPROVED" ? <div className="dh-banner ok"><b>You are live.</b> Share your page: <code>{url}</code> or <code>/freelancers/{profile.slug}</code></div>
      : <div className="dh-banner bad"><b>Needs changes.</b> Please update your profile and save it again so we can review it.</div>}
    {profile && <>
      <div className="kpis">
        <div className="kpi hi"><small>Hire requests</small><b>{hires.length}</b><span>from your portfolio</span></div>
        <div className="kpi"><small>Project offers</small><b>{offers}</b><span>waiting for you</span></div>
        <div className="kpi"><small>Active projects</small><b>{active}</b><span>in progress</span></div>
        <div className="kpi"><small>Rating</small><b>{reviews.length ? avg.toFixed(1) : "-"}</b><span>{reviews.length} review{reviews.length === 1 ? "" : "s"}</span></div>
      </div>
      <div className="kpis" id="earnings">
        <div className="kpi hi"><small>Ready to be paid</small><b>{rs(Math.max(0, earned - paidOut))}</b><span>jobs the client confirmed</span></div>
        <div className="kpi"><small>Held for you</small><b>{rs(holding)}</b><span>paid by clients, in progress</span></div>
        <div className="kpi"><small>Paid to you</small><b>{rs(paidOut)}</b><span>total so far</span></div>
      </div>
      <div className="dgrid"><div>
        <div className="panel" id="jobs"><h2>Paid jobs <span className="chip">{jobs.length}</span></h2>
          {jobs.length === 0 ? <div className="empty"><b>No paid jobs yet</b>When a client hires one of your packages and pays, the job and the client's contact details appear here. Your full price is held safely until they confirm the work.</div>
            : jobs.map((j) => (<div className="req" key={j.id}>
              <header><b>{j.title}</b><span className={j.status === "COMPLETED" ? "chip live" : "chip new"}>{({ PAID: "New: accept or decline", ACCEPTED: "In progress", REVISION: "Client wants changes", DELIVERED: "Waiting for client", COMPLETED: "Completed", CANCELLED: "Declined" } as Record<string, string>)[j.status]}</span></header>
              <div className="meta">{j.number} · you earn {rs(j.priceMinor)}</div>
              <p style={{ whiteSpace: "pre-wrap" }}>{j.brief}</p>
              {j.status === "REVISION" && <div className="dh-banner warn"><b>Client asked for changes:</b> {j.revisionNote}</div>}
              {j.status === "PAID" ? <><p className="meta">Client contact details open up after you accept. Your full price {rs(j.priceMinor)} is held for you.</p>
                <div className="acts"><form action={acceptService}><input type="hidden" name="id" value={j.id} /><button className="btn small" type="submit">Accept this job</button></form><form action={declineService}><input type="hidden" name="id" value={j.id} /><button className="btn ghost small" type="submit">Decline</button></form></div></>
              : j.status !== "CANCELLED" && <div className="acts"><b>{j.client.name}</b><a className="btn ghost small" href={`mailto:${j.client.email}`}>Email</a>{(j.clientPhone || j.client.phone) && <a className="btn ghost small" href={`https://wa.me/${(j.clientPhone || j.client.phone || "").replace(/[^\d]/g, "")}`} target="_blank" rel="noopener">WhatsApp</a>}<a className="btn ghost small" href={`/service-orders/${j.id}/agreement`}>Agreement</a></div>}
              {(j.status === "ACCEPTED" || j.status === "REVISION") && <form action={deliverService} className="stack"><input type="hidden" name="id" value={j.id} /><label>Delivery note (links to files, what you did)<textarea name="note" required minLength={10} maxLength={2000} /></label><button className="btn small" type="submit">Mark as delivered</button></form>}
            </div>))}
        </div>
        <div className="panel"><h2>Hire requests <span className="chip">{hires.length}</span></h2>
          {hires.length === 0 ? <div className="empty"><b>No requests yet</b>{profile.status === "APPROVED" ? "Share your page link on WhatsApp, LinkedIn and Instagram. Add priced packages to get more requests." : "Requests will appear here once your profile is live."}</div>
            : hires.map((m) => (<div className="req" key={m.id}>
              <header><b>{m.name}</b><span className={m.handled ? "chip live" : "chip new"}>{m.handled ? "Contact shared" : "New"}</span></header>
              <div className="meta">{m.createdAt.toLocaleDateString("en-IN")}</div>
              <p style={{ whiteSpace: "pre-wrap" }}>{m.message}</p>
              {m.handled ? <div className="acts"><a className="btn small" href={`mailto:${m.email}?subject=${encodeURIComponent("Your request on Astra Nexora")}`}>Email {m.name.split(" ")[0]}</a>{m.phone && <a className="btn ghost small" href={`https://wa.me/${m.phone.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener">WhatsApp</a>}</div>
                : <p className="meta">Our team is confirming this request. Contact details will appear here once it is shared with you.</p>}
            </div>))}</div>
        <div className="panel"><h2>Project offers and active work</h2>
          {assignments.length === 0 ? <div className="empty"><b>No project offers yet</b>Clients who submit projects to us can be matched with you once your profile is complete.</div> : assignments.map((a) => (
            <div className="req" key={a.id}>
              <header><b>{a.project.title}</b><span className="chip">{a.status}</span></header>
              <div className="meta">{a.project.ref} · {a.project.category} · Budget: {a.project.budget ?? "n/a"} · Timeline: {a.project.timeline ?? "n/a"}</div>
              <p>{a.project.description}</p>
              {a.status === "OFFERED" && (<div className="acts">
                <form action={freelancerRespond}><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="decision" value="accept" /><button className="btn small" type="submit">Accept</button></form>
                <form action={freelancerRespond}><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="decision" value="reject" /><button className="btn ghost small" type="submit">Decline</button></form></div>)}
              {a.status === "ACCEPTED" && (<>
                <form action={freelancerProgress} className="stack"><input type="hidden" name="assignmentId" value={a.id} />
                  <label>Progress update<textarea name="message" required maxLength={2000} /></label>
                  <div className="row"><button className="btn small" type="submit">Save update</button></div></form>
                <form action={freelancerProgress} className="stack"><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="submit" value="1" />
                  <label>Final note<textarea name="message" required maxLength={2000} /></label>
                  <button className="btn ghost small" type="submit">Submit work for review</button></form></>)}
            </div>))}</div>
      </div><div>
        <div className="panel"><h2>Profile strength <span className="chip">{done} of {steps.length}</span></h2>
          <div className="bar"><i style={{ width: `${Math.round((done / steps.length) * 100)}%` }} /></div>
          <ul className="todo">{steps.map(([l, ok, href]) => <li key={l} className={ok ? "done" : ""}><i>{ok ? "✓" : ""}</i><span>{l}</span>{!ok && <Link href={href}>Do this</Link>}</li>)}</ul></div>
        <div className="panel"><h2>Your services <Link href="/freelancer/portfolio">Edit</Link></h2>
          {pkgs.length === 0 ? <p className="muted">No packages yet. Add up to 3 priced packages so clients can hire you in one click.</p> : <ul style={{ margin: 0, paddingLeft: 18 }}>{pkgs.map((k) => <li key={k.title}><b>{k.title}</b>{k.price ? ` · Rs ${k.price.toLocaleString("en-IN")}` : ""}{k.days ? ` · ${k.days} days` : ""}</li>)}</ul>}</div>
        <div className="panel"><h2>Latest reviews</h2>
          {reviews.length === 0 ? <p className="muted">No reviews yet. After a project, ask your client to leave a review on your page.</p> : reviews.map((r) => <div className="rv" key={r.id}><b>{r.rating}/5 · {r.user.name}</b>{r.body}</div>)}</div>
      </div></div></>}
  </div></section></>);
}
