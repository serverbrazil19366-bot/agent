import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toggleSaveJob } from "../../actions/jobs";

export const metadata = { title: "Saved jobs" };
export const dynamic = "force-dynamic";

export default async function SavedJobs() {
  const u = await requireUser("/jobs/saved");
  const rows = await db.savedJob.findMany({ where: { userId: u.id }, include: { job: true }, orderBy: { createdAt: "desc" }, take: 100 });
  const now = new Date();
  return (<section className="section"><div className="wrap">
    <p><Link href="/jobs">← All openings</Link></p>
    <h1>Saved jobs</h1>
    {rows.length === 0 && <p>You have not saved any openings yet. Open a job and choose “Save this job”.</p>}
    <div className="grid g3">{rows.map(({ job: j }) => { const live = j.status === "LIVE" && !!j.expiresAt && j.expiresAt > now; return (<div className="card" key={j.id}>
      <span className="tag">{j.kind === "INTERNSHIP" ? "Internship" : "Job"}{j.remote ? " · Remote" : ""}{live ? "" : " · Closed"}</span>
      <h3 style={{ marginTop: 10 }}>{live ? <Link href={`/jobs/${j.slug}`}>{j.title}</Link> : j.title}</h3>
      <p>{j.company} · {j.location}</p>
      <form action={toggleSaveJob}><input type="hidden" name="slug" value={j.slug} /><input type="hidden" name="back" value="saved" /><button className="btn ghost" type="submit">Remove</button></form>
    </div>); })}</div>
  </div></section>);
}
