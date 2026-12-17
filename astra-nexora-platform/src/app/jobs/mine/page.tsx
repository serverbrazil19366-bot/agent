import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { closeJob } from "../../actions/jobs";
import { Flash } from "@/components/Shell";

export const metadata = { title: "My postings", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function MyJobs({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const u = await requireUser("/jobs/mine"); const sp = await searchParams;
  const jobs = await db.job.findMany({ where: { employerId: u.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { applications: true } } } });
  return (<section className="section"><div className="wrap"><h1>My postings</h1><Flash ok={sp.ok} />
    <p><Link className="btn" href="/jobs/post">Post a job or internship</Link></p>
    {jobs.length === 0 && <p>You have not posted anything yet.</p>}
    {jobs.map((j) => (<div className="card" key={j.id} style={{ marginBottom: 12 }}>
      <p><strong>{j.title}</strong> · {j.company} <span className="tag">{j.status}</span></p>
      {j.status === "REJECTED" && <p>{j.adminNote || j.aiNote}</p>}
      <p>{j._count.applications} applicant{j._count.applications === 1 ? "" : "s"}{j.expiresAt && j.status === "LIVE" ? ` · live until ${j.expiresAt.toLocaleDateString("en-IN")}` : ""}</p>
      <div className="row"><Link className="btn ghost" href={`/jobs/mine/${j.id}`}>Applicants</Link>{j.status === "LIVE" && <Link className="btn ghost" href={`/jobs/${j.slug}`}>View</Link>}
        {(j.status === "LIVE" || j.status === "PENDING") && <form action={closeJob}><input type="hidden" name="id" value={j.id} /><button className="btn ghost" type="submit">Close</button></form>}</div>
    </div>))}</div></section>);
}
