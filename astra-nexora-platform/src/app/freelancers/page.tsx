import Link from "next/link";
import { db } from "@/lib/db";
import { FREELANCER_CATEGORIES } from "@/lib/validators";
import { initials } from "@/lib/portfolio";

export const metadata = { title: "Find freelancers in Tamil Nadu and across India", description: "Browse reviewed freelancers on Astra Nexora. Open a profile to see photos, skills and real project work, then hire directly." };
export const dynamic = "force-dynamic";

export default async function Directory({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; city?: string }> }) {
  const { q, category, city } = await searchParams;
  const list = await db.freelancerProfile.findMany({
    where: {
      status: "APPROVED",
      ...(category ? { category } : {}),
      ...(city ? { location: { contains: city, mode: "insensitive" } } : {}),
      ...(q ? { OR: [{ headline: { contains: q, mode: "insensitive" } }, { skills: { has: q } }, { about: { contains: q, mode: "insensitive" } }, { user: { name: { contains: q, mode: "insensitive" } } }] } : {}),
    },
    include: { user: { select: { name: true } }, _count: { select: { portfolio: true } }, portfolio: { take: 1, where: { imageKey: { not: null } }, select: { imageKey: true } } },
  });
  const ids = list.map((f) => f.id);
  const rated = ids.length ? await db.review.groupBy({ by: ["freelancerId"], where: { freelancerId: { in: ids }, approved: true }, _avg: { rating: true }, _count: true }) : [];
  const rating = new Map(rated.map((r) => [r.freelancerId, r]));
  const score = (f: (typeof list)[number]) => (f.photoKey ? 3 : 0) + Math.min(f._count.portfolio, 3) + (f.verified ? 2 : 0);
  list.sort((a, b) => score(b) - score(a));
  const cities = [...new Set((await db.freelancerProfile.findMany({ where: { status: "APPROVED", location: { not: null } }, select: { location: true } })).map((x) => x.location!.split(",")[0].trim()).filter(Boolean))].sort();
  return (<>
    <link rel="stylesheet" href="/css/portfolio.css" precedence="default" />
    <section className="pfd-hero"><div className="wrap">
      <span className="tag">Freelancers</span>
      <h1>Hire people who show their work.</h1>
      <p className="lead">Every profile links to a full portfolio. Open one, look at the real projects, then send your brief. We pass it on and help keep scope and payment clear.</p>
      <form className="pfd-filters" method="get">
        <input name="q" defaultValue={q} placeholder="Search a skill or name" aria-label="Search" />
        <select name="category" defaultValue={category ?? ""} aria-label="Category"><option value="">All skills</option>{FREELANCER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select name="city" defaultValue={city ?? ""} aria-label="City"><option value="">Anywhere</option>{cities.map((c) => <option key={c}>{c}</option>)}</select>
        <button className="btn" type="submit">Search</button>
      </form>
    </div></section>
    <section className="section"><div className="wrap">
      {list.length === 0 ? (
        <div className="pfd-empty"><h2>{q || category || city ? "No freelancer matches this search." : "Profiles are being reviewed."}</h2>
          <p>We approve every profile by hand, so the list grows steadily. Are you a freelancer? Build your portfolio page and get your own address like <strong>yourname.astranexora.com</strong>.</p>
          <p><Link className="btn" href="/become-a-freelancer">Create your portfolio</Link> <Link className="btn ghost" href="/projects/submit">Post a project instead</Link></p></div>
      ) : <div className="pfd-grid">{list.map((f) => {
        const r = rating.get(f.id);
        const thumb = f.coverKey ?? f.portfolio[0]?.imageKey;
        return (
          <Link key={f.id} href={`/freelancers/${f.slug}`} className="pfd-card" aria-label={`Open ${f.user.name}'s portfolio`}>
            <div className="pfd-cover" style={thumb ? { backgroundImage: `url(/api/pf/${thumb})` } : { background: `linear-gradient(135deg, ${f.accent}, #061632)` }} />
            <div className="pfd-body">
              {f.photoKey ? <img className="pfd-av" src={`/api/pf/${f.photoKey}`} alt={f.user.name} width={72} height={72} /> : <span className="pfd-av pfd-ini" style={{ background: f.accent }}>{initials(f.user.name)}</span>}
              <h3>{f.user.name} {f.verified && <span className="tag live">Verified</span>}</h3>
              <p className="pfd-head">{f.headline}</p>
              <p className="pfd-meta">{f.location || "Remote"} · {f.experienceYears} yrs · {f.availability}</p>
              <p className="pfd-skills">{f.skills.slice(0, 4).map((s) => <span key={s}>{s}</span>)}</p>
              <p className="pfd-foot"><span>{r ? `${(r._avg.rating ?? 0).toFixed(1)}/5 (${r._count})` : `${f._count.portfolio} project${f._count.portfolio === 1 ? "" : "s"}`}</span><b>View portfolio</b></p>
            </div>
          </Link>);
      })}</div>}
    </div></section>
  </>);
}
