import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";

export const metadata = { title: "My applications", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function MyApplications({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const u = await requireUser("/jobs/applications"); const sp = await searchParams;
  const apps = await db.jobApplication.findMany({ where: { seekerId: u.id }, orderBy: { createdAt: "desc" }, include: { job: true } });
  return (<section className="section"><div className="wrap"><h1>My applications</h1><Flash ok={sp.ok} />
    {apps.length === 0 && <p>No applications yet. <Link href="/jobs">Browse openings</Link>.</p>}
    {apps.map((a) => (<div className="card" key={a.id} style={{ marginBottom: 12 }}><p><strong>{a.job.title}</strong> · {a.job.company} <span className="tag">{a.status === "NEW" ? "Sent" : a.status === "SHORTLISTED" ? "Shortlisted" : "Not selected"}</span></p>
      <p className="muted">Applied {a.createdAt.toLocaleDateString("en-IN")}</p></div>))}</div></section>);
}
