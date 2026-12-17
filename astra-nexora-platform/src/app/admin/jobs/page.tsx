import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminDecideJob } from "../../actions/jobs";

export const metadata = { title: "Jobs (admin)", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function AdminJobs() {
  await requireRole("ADMIN", "/admin/jobs");
  const jobs = await db.job.findMany({ where: { status: { in: ["PENDING", "LIVE"] } }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100, include: { employer: { select: { name: true, email: true } }, reports: { select: { reason: true } } } });
  return (<section className="section"><div className="wrap"><h1>Job postings</h1>
    {jobs.length === 0 && <p>Nothing here.</p>}
    {jobs.map((j) => (<div className="card" key={j.id} style={{ marginBottom: 12 }}>
      <p><strong>{j.title}</strong> · {j.company} · {j.location} <span className="tag">{j.status}</span></p>
      <p className="muted">{j.employer.name} ({j.employer.email}) · AI: {j.aiVerdict}. {j.aiNote}</p>
      {j.reports.length > 0 && <p><b>{j.reports.length} report(s):</b> {j.reports.map((r) => r.reason).join(" | ")}</p>}
      <p style={{ whiteSpace: "pre-wrap" }}>{j.description}</p>{j.requirements && <p style={{ whiteSpace: "pre-wrap" }}>{j.requirements}</p>}
      <div className="row">
        {j.status === "PENDING" && <form action={adminDecideJob}><input type="hidden" name="id" value={j.id} /><input type="hidden" name="decision" value="approve" /><button className="btn" type="submit">Approve</button></form>}
        <form action={adminDecideJob} className="row"><input type="hidden" name="id" value={j.id} /><input type="hidden" name="decision" value="reject" /><input name="note" placeholder="Note to employer (shown if rejected)" maxLength={400} style={{ flex: "1 1 240px" }} /><button className="btn ghost" type="submit">Reject / take down</button></form>
      </div>
    </div>))}</div></section>);
}
