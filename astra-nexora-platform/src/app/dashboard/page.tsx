import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/project-flow";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Dashboard", robots: { index: false } };
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string; ok?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/dashboard");
  const [projects, notes] = await Promise.all([
    db.project.findMany({ where: { OR: [{ customerId: u.id }, { contactEmail: u.email.toLowerCase() }] }, orderBy: { createdAt: "desc" } }),
    db.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return (<section className="section"><div className="wrap">
    <h1>Hello, {u.name}</h1>
    {sp.welcome && <Flash ok="Account created. Check your email for a confirmation link." />}
    {!u.emailVerified && <p className="notice">Your email is not confirmed yet.</p>}
    <div className="row" style={{ margin: "16px 0" }}><Link className="btn" href="/projects/submit">Submit a project</Link>
      <Link className="btn ghost" href="/become-a-freelancer">Freelancer profile</Link></div>
    <h2>My projects</h2>
    {projects.length === 0 ? <p>No projects yet.</p> : (
      <table><thead><tr><th>Reference</th><th>Title</th><th>Status</th><th>Submitted</th></tr></thead><tbody>
        {projects.map((p) => (<tr key={p.id}><td><Link href={`/projects/track?ref=${p.ref}&email=${encodeURIComponent(p.contactEmail)}`}>{p.ref}</Link></td><td>{p.title}</td><td><span className="tag">{STATUS_LABEL[p.status]}</span></td><td>{p.createdAt.toLocaleDateString("en-IN")}</td></tr>))}
      </tbody></table>)}
    <h2 style={{ marginTop: 32 }}>Notifications</h2>
    {notes.length === 0 ? <p>Nothing yet.</p> : <ul>{notes.map((n) => <li key={n.id}><strong>{n.title}</strong> {n.body}</li>)}</ul>}
  </div></section>);
}
