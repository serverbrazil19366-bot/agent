import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { setApplicationStatus } from "../../../actions/jobs";

export const metadata = { title: "Applicants", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Applicants({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser("/jobs/mine"); const { id } = await params;
  const job = await db.job.findUnique({ where: { id } });
  if (!job || job.employerId !== u.id) notFound();
  const apps = await db.jobApplication.findMany({ where: { jobId: id }, orderBy: { createdAt: "desc" }, include: { seeker: { select: { name: true, email: true, phone: true, jobProfile: true } } } });
  return (<section className="section"><div className="wrap"><p><Link href="/jobs/mine">← My postings</Link></p>
    <h1>Applicants for {job.title}</h1>
    {apps.length === 0 && <p>No applicants yet.</p>}
    {apps.map((a) => { const p = a.seeker.jobProfile; return (<div className="card" key={a.id} style={{ marginBottom: 12 }}>
      <p><strong>{a.seeker.name}</strong> <span className="tag">{a.status}</span></p>
      <p>{a.seeker.email}{a.seeker.phone ? ` · ${a.seeker.phone}` : ""}</p>
      {p && <><p><b>{p.headline}</b>{p.location ? ` · ${p.location}` : ""}</p>{p.skills && <p>Skills: {p.skills}</p>}{p.experience && <p style={{ whiteSpace: "pre-wrap" }}>{p.experience}</p>}{p.education && <p>Education: {p.education}</p>}
        {p.resumeKey && <p><a href={`/api/resume/${a.seekerId}`} target="_blank" rel="noopener">Download resume (PDF)</a></p>}{p.resumeUrl && <p><a href={p.resumeUrl} target="_blank" rel="noopener noreferrer nofollow">Resume link</a></p>}</>}
      {a.message && <p><i>“{a.message}”</i></p>}
      <div className="row">{(["SHORTLISTED", "REJECTED", "NEW"] as const).filter((s) => s !== a.status).map((s) => (<form action={setApplicationStatus} key={s}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value={s} /><button className="btn ghost" type="submit">{s === "SHORTLISTED" ? "Shortlist" : s === "REJECTED" ? "Reject" : "Reset"}</button></form>))}</div>
    </div>); })}</div></section>);
}
