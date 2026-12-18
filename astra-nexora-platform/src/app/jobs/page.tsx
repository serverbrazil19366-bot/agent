import Link from "next/link";
import { db } from "@/lib/db";

export const metadata = { title: "Jobs and internships", description: "Jobs and internships from employers verified on Astra Nexora. Applying is free." };
export const dynamic = "force-dynamic";

export default async function Jobs({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string; remote?: string; when?: string; sort?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 60);
  const jobs = await db.job.findMany({
    where: { status: "LIVE", expiresAt: { gt: new Date() }, ...(sp.kind === "JOB" || sp.kind === "INTERNSHIP" ? { kind: sp.kind } : {}), ...(sp.remote === "1" ? { remote: true } : {}),
      ...(sp.when === "7" || sp.when === "30" ? { postedAt: { gte: new Date(Date.now() - Number(sp.when) * 86400000) } } : {}),
      ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { company: { contains: q, mode: "insensitive" } }, { location: { contains: q, mode: "insensitive" } }] } : {}) },
    orderBy: sp.sort === "old" ? { postedAt: "asc" } : { postedAt: "desc" }, take: 60 });
  return (<section className="section"><div className="wrap">
    <h1>Jobs and internships</h1>
    <p className="lead">Applying is always free. Employers are checked before a posting goes live. Never pay anyone to get a job, and report any posting that asks you to.</p>
    <div className="row"><Link className="btn" href="/jobs/post">Post a job or internship</Link><Link className="btn ghost" href="/jobs/profile">My job profile</Link><Link className="btn ghost" href="/jobs/applications">My applications</Link><Link className="btn ghost" href="/jobs/saved">Saved jobs</Link></div>
    <form className="row" style={{ margin: "18px 0" }}>
      <input name="q" defaultValue={q} placeholder="Search title, company or place" aria-label="Search" style={{ flex: "1 1 240px", padding: 10 }} />
      <select name="kind" defaultValue={sp.kind || ""}><option value="">Jobs and internships</option><option value="JOB">Jobs</option><option value="INTERNSHIP">Internships</option></select>
      <select name="when" defaultValue={sp.when || ""} aria-label="Posted"><option value="">Any time</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select>
      <select name="sort" defaultValue={sp.sort || ""} aria-label="Sort"><option value="">Newest first</option><option value="old">Oldest first</option></select>
      <label className="check"><input type="checkbox" name="remote" value="1" defaultChecked={sp.remote === "1"} /><span>Remote</span></label>
      <button className="btn" type="submit">Search</button>
    </form>
    {jobs.length === 0 && <p>No openings match right now. Check back soon, or <Link href="/jobs/post">post one</Link>.</p>}
    <div className="grid g3">{jobs.map((j) => (<div className="card" key={j.id}>
      <span className="tag">{j.kind === "INTERNSHIP" ? "Internship" : "Job"}{j.remote ? " · Remote" : ""}</span>
      <h3 style={{ marginTop: 10 }}><Link href={`/jobs/${j.slug}`}>{j.title}</Link></h3>
      <p>{j.company} · {j.location}</p>{j.salary && <p>{j.salary}</p>}
    </div>))}</div>
  </div></section>);
}
