import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/project-flow";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export const metadata = { title: "Track a project" };
export default async function Track({ searchParams }: { searchParams: Promise<{ ref?: string; email?: string }> }) {
  const { ref, email } = await searchParams;
  let result: Awaited<ReturnType<typeof find>> = null; let limited = false;
  async function find() {
    return db.project.findFirst({
      where: { ref: ref!, contactEmail: (email ?? "").toLowerCase() },
      include: { updates: { where: { internal: false }, orderBy: { createdAt: "desc" } } },
    });
  }
  if (ref && email) {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!rateLimit(`track:${ip}`, 20, 15 * 60_000)) limited = true; else result = await find();
  }
  return (<section className="section"><div className="wrap">
    <h1>Track your project</h1>
    <form className="stack" method="get">
      <label>Project reference<input name="ref" defaultValue={ref} placeholder="AN-2026-12345" required /></label>
      <label>Email used when submitting<input name="email" type="email" defaultValue={email} required /></label>
      <button className="btn" type="submit">Check status</button>
    </form>
    {limited && <p className="flash err">Too many lookups. Try again shortly.</p>}
    {ref && email && !limited && !result && <p className="flash err">No project matches that reference and email.</p>}
    {result && (<div className="card" style={{ marginTop: 24 }}>
      <h2>{result.title}</h2><p><span className="tag">{STATUS_LABEL[result.status]}</span> &nbsp; {result.ref}</p>
      <ul className="timeline">{result.updates.map((u) => <li key={u.id}>{u.message}<br /><small>{u.createdAt.toLocaleString("en-IN")}</small></li>)}</ul>
    </div>)}
  </div></section>);
}
