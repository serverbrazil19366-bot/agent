import Link from "next/link";
import { db } from "@/lib/db";
import { FREELANCER_CATEGORIES } from "@/lib/validators";

export const metadata = { title: "Find freelancers", description: "Browse approved freelancers and developers on Astra Nexora." };
export default async function Directory({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const list = await db.freelancerProfile.findMany({
    where: {
      status: "APPROVED",
      ...(category ? { category } : {}),
      ...(q ? { OR: [{ headline: { contains: q, mode: "insensitive" } }, { skills: { has: q } }, { about: { contains: q, mode: "insensitive" } }] } : {}),
    },
    include: { user: { select: { name: true } } }, orderBy: [{ verified: "desc" }, { createdAt: "desc" }],
  });
  return (<section className="section"><div className="wrap">
    <h1>Find freelancers</h1>
    <form className="row" method="get" style={{ marginBottom: 24 }}>
      <input name="q" defaultValue={q} placeholder="Search skills or keywords" style={{ maxWidth: 320 }} aria-label="Search" />
      <select name="category" defaultValue={category ?? ""} style={{ maxWidth: 240 }} aria-label="Category"><option value="">All categories</option>{FREELANCER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <button className="btn" type="submit">Search</button>
    </form>
    {list.length === 0 ? <div className="notice">No approved freelancers match yet. The directory fills as profiles are reviewed.</div> :
      <div className="grid g3">{list.map((f) => (
        <article className="card" key={f.id}>
          <h3><Link href={`/freelancers/${f.slug}`}>{f.user.name}</Link> {f.verified && <span className="tag live">Verified</span>}</h3>
          <p>{f.headline}</p><p className="muted">{f.category} · {f.experienceYears} yrs · {f.availability}</p>
          <p>{f.skills.slice(0, 5).map((s) => <span className="tag" style={{ marginRight: 6 }} key={s}>{s}</span>)}</p>
        </article>))}</div>}
  </div></section>);
}
