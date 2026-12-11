import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const f = await db.freelancerProfile.findFirst({ where: { slug: (await params).slug, status: "APPROVED" }, include: { user: true } });
  return f ? { title: `${f.user.name}, ${f.headline}`, description: f.about.slice(0, 150) } : { title: "Freelancer" };
}
export default async function Profile({ params }: { params: Promise<{ slug: string }> }) {
  const f = await db.freelancerProfile.findFirst({ where: { slug: (await params).slug, status: "APPROVED" }, include: { user: { select: { name: true } }, portfolio: true } });
  if (!f) notFound();
  const reviews = await db.review.findMany({ where: { freelancerId: f.id, approved: true }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 20 });
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const links = (f.links ?? {}) as { portfolio?: string; linkedin?: string };
  return (<section className="section"><div className="wrap">
    <h1>{f.user.name}</h1><p className="lead">{f.headline}</p>
    <p><span className="tag">{f.category}</span> {f.verified && <span className="tag live">Verified</span>} <span className="tag plan">{f.availability}</span></p>
    <h2>About</h2><p>{f.about}</p>
    <h2>Skills</h2><p>{f.skills.map((s) => <span className="tag" style={{ marginRight: 6 }} key={s}>{s}</span>)}</p>
    {f.services.length > 0 && <><h2>Services</h2><ul>{f.services.map((s) => <li key={s}>{s}</li>)}</ul></>}
    <p className="muted">{f.experienceYears} years experience{f.location ? ` · ${f.location}` : ""}{f.rateMinor ? ` · from Rs ${f.rateMinor / 100} per ${f.pricingType === "hourly" ? "hour" : "project"}` : ""}</p>
    <div className="row">
      {links.portfolio && <a className="btn ghost" href={links.portfolio} rel="noopener nofollow" target="_blank">Portfolio</a>}
      {links.linkedin && <a className="btn ghost" href={links.linkedin} rel="noopener nofollow" target="_blank">LinkedIn</a>}
      <Link className="btn" href="/projects/submit">Hire through Astra Nexora</Link>
    </div>
    {reviews.length > 0 && (<><h2 style={{ marginTop: 28 }}>Client reviews ({avg.toFixed(1)}/5 from {reviews.length})</h2>
      {reviews.map((r) => <div key={r.id} style={{ marginBottom: 12 }}><strong>{r.rating}/5</strong> {r.user.name}{r.body ? `: ${r.body}` : ""}</div>)}</>)}
    <p className="muted" style={{ marginTop: 18 }}>Projects are managed through Astra Nexora so that scope, updates and payment stay in one place.</p>
  </div></section>);
}
