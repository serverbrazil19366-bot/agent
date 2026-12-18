import WherePicker from "@/components/WherePicker";
import Link from "next/link";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { toggleSaveJob } from "../actions/jobs";
import { jobMode } from "@/lib/jobs";

export const metadata = { title: "Jobs and internships", description: "Jobs and internships from employers verified on Astra Nexora. Applying is free." };
export const dynamic = "force-dynamic";

type SP = { q?: string; l?: string; kind?: string; remote?: string; when?: string; sort?: string; sel?: string };

function ago(d?: Date | null) {
  if (!d) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  return days <= 0 ? "Posted today" : days === 1 ? "Posted 1 day ago" : `Posted ${days} days ago`;
}
const snippet = (s: string, n = 150) => { const t = s.replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n).trimEnd() + "…" : t; };

export default async function Jobs({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 60), l = (sp.l || "").trim().slice(0, 60);
  const kind = sp.kind === "JOB" || sp.kind === "INTERNSHIP" ? sp.kind : "";
  const where = {
    status: "LIVE" as const, expiresAt: { gt: new Date() },
    ...(kind ? { kind: kind as "JOB" | "INTERNSHIP" } : {}), ...(sp.remote === "1" ? { remote: true } : {}),
    ...(sp.when === "7" || sp.when === "30" ? { postedAt: { gte: new Date(Date.now() - Number(sp.when) * 86400000) } } : {}),
    AND: [
      ...(q ? [{ OR: [{ title: { contains: q, mode: "insensitive" as const } }, { company: { contains: q, mode: "insensitive" as const } }, { description: { contains: q, mode: "insensitive" as const } }, { requirements: { contains: q, mode: "insensitive" as const } }] }] : []),
      ...(l ? [{ location: { contains: l.split(",")[0].trim(), mode: "insensitive" as const } }] : []),
    ],
  };
  const [jobs, total, u] = await Promise.all([
    db.job.findMany({ where, orderBy: sp.sort === "old" ? { postedAt: "asc" } : { postedAt: "desc" }, take: 40 }),
    db.job.count({ where }), getUser(),
  ]);
  const mode = await jobMode(u?.id);
  const sel = jobs.find((j) => j.slug === sp.sel) || jobs[0];
  const saved = u && sel ? !!(await db.savedJob.findUnique({ where: { userId_jobId: { userId: u.id, jobId: sel.id } } })) : false;
  const applied = u && sel ? !!(await db.jobApplication.findUnique({ where: { jobId_seekerId: { jobId: sel.id, seekerId: u.id } } })) : false;
  const keep = (over: Partial<SP>) => {
    const o: Record<string, string> = {}; const base: SP = { q, l, kind, remote: sp.remote, when: sp.when, sort: sp.sort, ...over };
    for (const [k, v] of Object.entries(base)) if (v) o[k] = String(v);
    const s = new URLSearchParams(o).toString(); return "/jobs" + (s ? `?${s}` : "");
  };
  const chip = (label: string, href: string, on: boolean) => <Link key={label} href={href} className={"jchip" + (on ? " on" : "")}>{label}</Link>;

  return (<>
    <section className="jhero"><div className="wrap">
      <h1>Find your next job or internship</h1>
      <form className="jsearch" action="/jobs">
        <label className="jfield"><span>What</span><input name="q" defaultValue={q} placeholder="Job title, skill or company" aria-label="What" /></label>
        <label className="jfield"><span>Where</span><WherePicker name="l" initial={l} /></label>
        {kind && <input type="hidden" name="kind" value={kind} />}{sp.remote === "1" && <input type="hidden" name="remote" value="1" />}
        <button className="btn" type="submit">Find jobs</button>
      </form>
      <div className="jchips">
        {chip("All", keep({ kind: "" }), !kind)}{chip("Jobs", keep({ kind: "JOB" }), kind === "JOB")}{chip("Internships", keep({ kind: "INTERNSHIP" }), kind === "INTERNSHIP")}
        {chip("Remote", keep({ remote: sp.remote === "1" ? "" : "1" }), sp.remote === "1")}
        {chip("Last 7 days", keep({ when: sp.when === "7" ? "" : "7" }), sp.when === "7")}{chip("Last 30 days", keep({ when: sp.when === "30" ? "" : "30" }), sp.when === "30")}
        {chip(sp.sort === "old" ? "Oldest first" : "Newest first", keep({ sort: sp.sort === "old" ? "" : "old" }), false)}
      </div>
    </div></section>
    <section className="section" style={{ paddingTop: 22 }}><div className="wrap">
      <div className="jbar">
        <strong>{total} {total === 1 ? "opening" : "openings"}</strong>
        <span className="muted">Applying is always free. Employers are checked before a posting goes live.</span>
        <span className="jlinks">{(mode === "seeker" || mode === "new") && <><Link href="/jobs/saved">Saved jobs</Link><Link href="/jobs/applications">My applications</Link><Link href="/jobs/profile">My job profile</Link></>}{mode === "employer" && <Link href="/jobs/mine">My postings</Link>}{mode !== "seeker" && <Link className="btn small" href="/jobs/post">Post a job</Link>}{mode === "guest" && <Link href="/login?next=/jobs">Sign in</Link>}</span>
      </div>
      {jobs.length === 0 ? <div className="card" style={{ marginTop: 16 }}><h3>No openings match right now</h3><p>Try fewer words or a wider place, or <Link href="/jobs">clear the search</Link>. Employers: <Link href="/jobs/post">post an opening</Link> for free.</p></div> :
      <div className="jsplit">
        <div className="jlist">{jobs.map((j) => (
          <div key={j.id} className={"jcard" + (sel && j.id === sel.id ? " sel" : "")}>
            <Link className="jc-sel" href={keep({ sel: j.slug })} scroll={false} aria-label={`${j.title} at ${j.company}`} />
            <Link className="jc-full" href={`/jobs/${j.slug}`} aria-label={`${j.title} at ${j.company}`} />
            <h3>{j.title}</h3>
            <div className="jco">{j.company}</div>
            <div className="jloc">{j.location}{j.remote ? " · Remote" : ""}</div>
            <div className="jmeta">{j.salary && <span className="jsal">{j.salary}</span>}<span className="jtype">{j.kind === "INTERNSHIP" ? "Internship" : "Full time / job"}</span></div>
            <p className="jsnip">{snippet(j.description)}</p>
            <div className="jago">{ago(j.postedAt)}</div>
          </div>))}
        </div>
        {sel && <aside className="jpane">
          <h2>{sel.title}</h2>
          <div className="jco">{sel.companyUrl ? <a href={sel.companyUrl} rel="nofollow noopener" target="_blank">{sel.company}</a> : sel.company}</div>
          <div className="jloc">{sel.location}{sel.remote ? " · Remote" : ""}</div>
          <div className="jmeta">{sel.salary && <span className="jsal">{sel.salary}</span>}<span className="jtype">{sel.kind === "INTERNSHIP" ? "Internship" : "Job"}</span></div>
          <div className="jactions">
            {mode === "employer" ? <Link className="btn ghost" href="/jobs/mine">Manage my postings</Link> : <>
              {applied ? <Link className="btn ghost" href="/jobs/applications">Applied ✓ Track it</Link> : <Link className="btn" href={`/jobs/${sel.slug}#apply`}>Apply now</Link>}
              {u ? <form action={toggleSaveJob}><input type="hidden" name="slug" value={sel.slug} /><button className="btn ghost" type="submit">{saved ? "Saved ✓" : "Save"}</button></form> : <Link className="btn ghost" href={`/login?next=${encodeURIComponent(keep({ sel: sel.slug }))}`}>Sign in to save</Link>}</>}
            <Link className="jfull" href={`/jobs/${sel.slug}`}>Open full page ↗</Link>
          </div>
          <h4>Job details</h4>
          <dl className="jdl"><dt>Type</dt><dd>{sel.kind === "INTERNSHIP" ? "Internship" : "Job"}</dd><dt>Location</dt><dd>{sel.location}{sel.remote ? " (remote possible)" : ""}</dd>{sel.salary && <><dt>Pay</dt><dd>{sel.salary}</dd></>}<dt>Posted</dt><dd>{ago(sel.postedAt).replace("Posted ", "")}</dd></dl>
          <h4>About the role</h4><p className="jdesc">{sel.description}</p>
          {sel.requirements && <><h4>Requirements</h4><p className="jdesc">{sel.requirements}</p></>}
          <p className="muted jsafe">Astra Nexora never charges applicants. Never pay anyone to get a job, and report any posting that asks you to.</p>
        </aside>}
      </div>}
    </div></section>
  </>);
}
