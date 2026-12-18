import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/project-flow";
import { Flash } from "@/components/Shell";
import { submitReview } from "../actions/reviews";
import { jobMode } from "@/lib/jobs";

export const metadata = { title: "Dashboard", robots: { index: false } };
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string; ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/dashboard");
  const [sites, reviewed] = await Promise.all([
    db.portfolioSite.findMany({ where: { customerEmail: u.email.toLowerCase() }, orderBy: { createdAt: "desc" } }),
    db.review.findMany({ where: { userId: u.id, projectId: { not: null } }, select: { projectId: true } }),
  ]);
  const doneReview = new Set(reviewed.map((r) => r.projectId));
  const [projects, notes] = await Promise.all([
    db.project.findMany({ where: { OR: [{ customerId: u.id }, { contactEmail: u.email.toLowerCase() }] }, orderBy: { createdAt: "desc" } }),
    db.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const mode = await jobMode(u.id);
  const [appCount, postCount, isFl] = await Promise.all([db.jobApplication.count({ where: { seekerId: u.id } }), db.job.count({ where: { employerId: u.id } }), db.freelancerProfile.count({ where: { userId: u.id } })]);
  const orderCount = await db.order.count({ where: { userId: u.id, status: "PAID" } });
  const unread = notes.filter((n) => !n.readAt).length;
  const open = projects.filter((p) => p.status !== "COMPLETED").length;
  return (<><link rel="stylesheet" href="/css/dash.css" precedence="default" /><section className="section"><div className="wrap">
    <div className="dh"><div><h1>Hello, {u.name.split(" ")[0]}</h1><p>Your projects, purchases and tools in one place.</p></div><div className="dh-actions"><Link className="btn" href="/projects/submit">Submit a project</Link></div></div>
    <div className="kpis"><div className="kpi hi"><small>Open projects</small><b>{open}</b><span>{projects.length} in total</span></div><div className="kpi"><small>Purchases</small><b>{orderCount}</b><span>paid orders</span></div><div className="kpi"><small>Notifications</small><b>{unread}</b><span>unread</span></div></div>
    {sp.welcome && <Flash ok="Account created. Check your email for a confirmation link." />}
    <Flash ok={sp.ok} error={sp.error} />
    {!u.emailVerified && <p className="notice">Your email is not confirmed yet.</p>}
    <div className="qlinks">
      <Link href="/projects/submit"><b>Submit a project</b><span>Tell us what you need built</span></Link>
      <Link href="/marketplace"><b>Free tools</b><span>32 tools that run in your browser</span></Link>
      <Link href="/digital-store"><b>Free downloads</b><span>Templates, trackers and checklists</span></Link>
      <Link href="/orders"><b>My purchases</b><span>Orders and downloads</span></Link>
      <Link href="/sell"><b>Sell on Astra Nexora</b><span>List your tool or resource</span></Link>
      <Link href="/become-a-freelancer"><b>Freelancer profile</b><span>Join the developer network</span></Link>
      {isFl > 0 && <Link href="/freelancer"><b>Freelancer dashboard</b><span>Orders, portfolio and reviews</span></Link>}
      {(mode === "seeker" || mode === "new") && <Link href="/jobs"><b>Find jobs and internships</b><span>{appCount ? `${appCount} application${appCount === 1 ? "" : "s"} so far` : "Apply for free"}</span></Link>}
      {mode === "seeker" && <Link href="/jobs/applications"><b>My applications</b><span>Track every opening you applied to</span></Link>}
      {mode === "employer" && <Link href="/jobs/mine"><b>My job postings</b><span>{postCount} posting{postCount === 1 ? "" : "s"} and their applicants</span></Link>}
      {mode !== "seeker" && <Link href="/jobs/post"><b>Post a job or internship</b><span>Hire through Astra Nexora</span></Link>}
    </div>
    <h2>My projects</h2>
    {projects.length === 0 ? <div className="empty"><b>No projects yet</b>Tell us what you need built and track it here. <Link href="/projects/submit">Submit a project</Link></div> : (
      <table><thead><tr><th>Reference</th><th>Title</th><th>Status</th><th>Submitted</th></tr></thead><tbody>
        {projects.map((p) => (<tr key={p.id}><td><Link href={`/projects/track?ref=${p.ref}&email=${encodeURIComponent(p.contactEmail)}`}>{p.ref}</Link></td><td>{p.title}</td><td><span className="tag">{STATUS_LABEL[p.status]}</span></td><td>{p.createdAt.toLocaleDateString("en-IN")}</td></tr>))}
      </tbody></table>)}
    {projects.filter((p) => p.status === "COMPLETED" && !doneReview.has(p.id)).map((p) => (
      <form key={p.id} action={submitReview} className="card stack" style={{ marginTop: 16 }}>
        <h3>Rate your completed project: {p.title}</h3><input type="hidden" name="projectId" value={p.id} />
        <label>Rating<select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label>Comment (optional)<textarea name="body" maxLength={1000} /></label>
        <button className="btn" type="submit">Send review</button>
      </form>))}
    {sites.length > 0 && (<><h2 style={{ marginTop: 32 }}>My websites and hosting</h2>
      <table><thead><tr><th>Plan</th><th>Domain</th><th>Status</th><th>Renews</th></tr></thead><tbody>
        {sites.map((x) => <tr key={x.id}><td>{x.plan}</td><td>{x.customDomain || x.subdomain || "n/a"}</td><td><span className="tag">{x.hostingStatus}</span></td><td>{x.renewsAt?.toLocaleDateString("en-IN") ?? "n/a"}</td></tr>)}
      </tbody></table></>)}
    <h2 style={{ marginTop: 32 }}>Notifications</h2>
    {notes.length === 0 ? <div className="empty">Nothing yet. Updates about your orders and projects will show here.</div> : <ul className="notes">{notes.map((n) => <li key={n.id} className={n.readAt ? "" : "unread"}><strong>{n.title}</strong><span>{n.body}</span><small>{n.createdAt.toLocaleDateString("en-IN")}</small></li>)}</ul>}
  </div></section></>);
}
