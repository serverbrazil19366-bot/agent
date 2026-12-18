import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { applyToJob, reportJob, toggleSaveJob } from "../../actions/jobs";
import { Flash } from "@/components/Shell";
import { jobMode } from "@/lib/jobs";

export const dynamic = "force-dynamic";
async function load(slug: string) {
  const j = await db.job.findUnique({ where: { slug } });
  return j && j.status === "LIVE" && j.expiresAt && j.expiresAt > new Date() ? j : null;
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const j = await load((await params).slug);
  return j ? { title: `${j.title} at ${j.company}`, description: j.description.slice(0, 150) } : { title: "Job not found" };
}

export default async function JobPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { slug } = await params; const sp = await searchParams;
  const j = await load(slug); if (!j) notFound();
  const u = await getUser();
  const mode = await jobMode(u?.id);
  const own = !!u && j.employerId === u.id;
  const applied = u ? !!(await db.jobApplication.findUnique({ where: { jobId_seekerId: { jobId: j.id, seekerId: u.id } } })) : false;
  const saved = u ? !!(await db.savedJob.findUnique({ where: { userId_jobId: { userId: u.id, jobId: j.id } } })) : false;
  const base = process.env.SITE_URL || "";
  const ld = { "@context": "https://schema.org", "@type": "JobPosting", title: j.title, description: j.description, datePosted: j.postedAt?.toISOString(), validThrough: j.expiresAt?.toISOString(),
    employmentType: j.kind === "INTERNSHIP" ? "INTERN" : "FULL_TIME", hiringOrganization: { "@type": "Organization", name: j.company, ...(j.companyUrl ? { sameAs: j.companyUrl } : {}) },
    ...(j.remote ? { jobLocationType: "TELECOMMUTE" } : {}), jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: j.location, addressCountry: "IN" } }, url: `${base}/jobs/${j.slug}` };
  return (<section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <p><Link href="/jobs">← All openings</Link></p>
    <span className="tag">{j.kind === "INTERNSHIP" ? "Internship" : "Job"}{j.remote ? " · Remote" : ""}</span>
    <h1 style={{ marginTop: 10 }}>{j.title}</h1>
    <p className="lead">{j.company} · {j.location}{j.salary ? ` · ${j.salary}` : ""}</p>
    {u && mode !== "employer" && <form action={toggleSaveJob}><input type="hidden" name="slug" value={j.slug} /><button className="btn ghost" type="submit">{saved ? "Saved ✓ (click to remove)" : "Save this job"}</button></form>}
    <h2>About the role</h2><p style={{ whiteSpace: "pre-wrap" }}>{j.description}</p>
    {j.requirements && <><h2>Requirements</h2><p style={{ whiteSpace: "pre-wrap" }}>{j.requirements}</p></>}
    <h2 id="apply">Apply</h2><Flash error={sp.error} ok={sp.ok} />
    {own ? <p>This is your posting. Manage it in <Link href="/jobs/mine">My postings</Link>.</p>
      : mode === "employer" ? <p>You are signed in as an employer, so applying is turned off. Manage your openings in <Link href="/jobs/mine">My postings</Link>, or <Link href="/jobs/profile">create a job profile</Link> if you also want to apply for jobs.</p>
      : applied ? <p>You have applied to this opening. Track it in <Link href="/jobs/applications">My applications</Link>.</p>
      : !u ? <p><Link className="btn" href={`/login?next=${encodeURIComponent(`/jobs/${j.slug}`)}`}>Sign in to apply</Link> It is free. You need a short job profile.</p>
      : <form className="stack" action={applyToJob}><input type="hidden" name="slug" value={j.slug} />
        <label>Message to the employer (optional)<textarea name="message" maxLength={1500} /></label>
        <label className="check"><input type="checkbox" name="consent" required /><span>I agree to share my name, email and job profile with this employer for this application.</span></label>
        <button className="btn" type="submit">Apply</button></form>}
    <p className="muted" style={{ marginTop: 24 }}>Astra Nexora never charges applicants. Never pay anyone to get a job.</p>
    {u && <details style={{ marginTop: 8 }}><summary>Report this posting</summary>
      <form className="stack" action={reportJob}><input type="hidden" name="slug" value={j.slug} /><label>What is wrong?<textarea name="reason" required minLength={5} maxLength={300} style={{ minHeight: 70 }} /></label><button className="btn ghost" type="submit">Send report</button></form></details>}
  </div></section>);
}
