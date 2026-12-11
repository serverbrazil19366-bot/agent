import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/project-flow";
import { Flash } from "@/components/Shell";
import { submitReview } from "../actions/reviews";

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
  return (<section className="section"><div className="wrap">
    <h1>Hello, {u.name}</h1>
    {sp.welcome && <Flash ok="Account created. Check your email for a confirmation link." />}
    <Flash ok={sp.ok} error={sp.error} />
    {!u.emailVerified && <p className="notice">Your email is not confirmed yet.</p>}
    <div className="qlinks">
      <Link href="/projects/submit"><b>Submit a project</b><span>Tell us what you need built</span></Link>
      <Link href="/marketplace"><b>Free tools</b><span>16 tools that run in your browser</span></Link>
      <Link href="/digital-store"><b>Free downloads</b><span>Templates, trackers and checklists</span></Link>
      <Link href="/orders"><b>My purchases</b><span>Orders and downloads</span></Link>
      <Link href="/sell"><b>Sell on Astra Nexora</b><span>List your tool or resource</span></Link>
      <Link href="/become-a-freelancer"><b>Freelancer profile</b><span>Join the developer network</span></Link>
    </div>
    <h2>My projects</h2>
    {projects.length === 0 ? <p>No projects yet.</p> : (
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
    {notes.length === 0 ? <p>Nothing yet.</p> : <ul>{notes.map((n) => <li key={n.id}><strong>{n.title}</strong> {n.body}</li>)}</ul>}
  </div></section>);
}
