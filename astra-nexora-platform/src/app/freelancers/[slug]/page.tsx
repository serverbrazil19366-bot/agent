import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { readSections, SECTION_LABEL, initials, ROOT_DOMAIN, validAccent } from "@/lib/portfolio";

type P = { params: Promise<{ slug: string }>; searchParams?: Promise<{ embed?: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: P) {
  const f = await db.freelancerProfile.findFirst({ where: { slug: (await params).slug, status: "APPROVED" }, include: { user: true } });
  return f ? { title: `${f.user.name}, ${f.headline}`, description: f.about.slice(0, 150), openGraph: { title: f.user.name, description: f.headline, images: f.photoKey ? [`/api/pf/${f.photoKey}`] : undefined } } : { title: "Freelancer", robots: { index: false } };
}

export default async function Portfolio({ params, searchParams }: P) {
  const embed = !!(await searchParams)?.embed;
  const slug = (await params).slug;
  const f = await db.freelancerProfile.findFirst({ where: { slug }, include: { user: { select: { name: true } }, portfolio: { orderBy: [{ sortOrder: "desc" }, { createdAt: "desc" }] } } });
  if (!f) notFound();
  const viewer = await getUser();
  const owner = !!viewer && (viewer.id === f.userId || viewer.roles.includes("ADMIN"));
  if (f.status !== "APPROVED" && !owner) notFound();
  const reviews = await db.review.findMany({ where: { freelancerId: f.id, approved: true }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 12 });
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const links = (f.links ?? {}) as Record<string, string | null>;
  const accent = validAccent(f.accent);
  const sections = readSections(f.sections).filter((s) => s.show);
  const name = f.user.name;
  const wa = links.whatsapp ? `https://wa.me/${links.whatsapp.replace(/\D/g, "")}` : null;
  const social = [["Website", links.portfolio], ["LinkedIn", links.linkedin], ["GitHub", links.github], ["Behance", links.behance], ["Instagram", links.instagram], ["YouTube", links.youtube]].filter(([, u]) => u) as [string, string][];
  const hire = `/freelancers/${f.slug}/hire`;
  const body: Record<string, React.ReactNode> = {
    about: <p className="pf-about">{f.about}</p>,
    skills: <p className="pf-chips">{f.skills.map((s) => <span key={s}>{s}</span>)}</p>,
    services: f.services.length ? <ul className="pf-list">{f.services.map((s) => <li key={s}>{s}</li>)}</ul> : null,
    projects: f.portfolio.length ? (
      <div className="pf-projects">{f.portfolio.map((p) => {
        const inner = (<>
          {p.imageKey ? <img src={`/api/pf/${p.imageKey}`} alt={p.title} loading="lazy" /> : <div className="pf-noimg" style={{ background: accent }}>{p.title.slice(0, 1).toUpperCase()}</div>}
          <div className="pf-pbody"><h3>{p.title}</h3>{p.description && <p>{p.description}</p>}{p.tags.length > 0 && <p className="pf-chips sm">{p.tags.map((t) => <span key={t}>{t}</span>)}</p>}{p.url && <b>View project</b>}</div></>);
        return p.url ? <a key={p.id} className="pf-proj" href={p.url} target="_blank" rel="noopener nofollow">{inner}</a> : <div key={p.id} className="pf-proj">{inner}</div>;
      })}</div>) : <p className="pf-empty">Projects are being added. Send a message to see relevant past work.</p>,
    reviews: reviews.length ? <div>{reviews.map((r) => <blockquote key={r.id} className="pf-quote"><b>{r.rating}/5</b> {r.body}<cite>{r.user.name}</cite></blockquote>)}</div> : null,
    contact: (<div className="pf-contact">
      <p>{f.contactNote || `Tell ${name.split(" ")[0]} what you need and when. Replies usually come through Astra Nexora, so your details stay private.`}</p>
      <p><Link className="pf-btn" href={hire}>Hire {name.split(" ")[0]}</Link>{wa && <a className="pf-btn ghost" href={wa} target="_blank" rel="noopener">WhatsApp</a>}</p>
      {social.length > 0 && <p className="pf-social">{social.map(([l, u]) => <a key={l} href={u} target="_blank" rel="noopener nofollow">{l}</a>)}</p>}</div>),
  };
  return (<>
    <link rel="stylesheet" href="/css/portfolio.css" precedence="default" />
    {embed && <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('pf-embed')" }} />}
    {f.status !== "APPROVED" && <div className="pf-banner">Only you and the Astra Nexora team can see this page. Status: {f.status}. {viewer?.id === f.userId && <Link href="/freelancer/portfolio">Back to editor</Link>}</div>}
    <div className={`pf pf-${f.template}`} style={{ ["--ac" as string]: accent }}>
      <header className={`pf-hero${f.coverKey ? " pf-cover" : ""}`} style={f.coverKey ? { backgroundImage: `linear-gradient(rgba(6,22,50,.55),rgba(6,22,50,.75)), url(/api/pf/${f.coverKey})` } : undefined}>
        <div className="pf-wrap pf-hero-in">
          {f.photoKey ? <img className="pf-av" src={`/api/pf/${f.photoKey}`} alt={name} width={140} height={140} /> : <span className="pf-av pf-ini">{initials(name)}</span>}
          <div>
            <p className="pf-kicker">{f.category}{f.verified ? " · Verified on Astra Nexora" : ""}</p>
            <h1>{name}</h1><p className="pf-head">{f.headline}</p>
            <p className="pf-meta">{f.location || "Remote"} · {f.experienceYears} years experience · {f.availability === "available" ? "Available for work" : f.availability === "busy" ? "Busy, limited slots" : "Not taking work right now"}{f.rateMinor ? ` · from Rs ${f.rateMinor / 100} per ${f.pricingType === "hourly" ? "hour" : "project"}` : ""}{reviews.length ? ` · ${avg.toFixed(1)}/5 from ${reviews.length} reviews` : ""}</p>
            <p><Link className="pf-btn" href={hire}>Hire {name.split(" ")[0]}</Link> <a className="pf-btn ghost" href="#projects">See work</a></p>
          </div>
        </div>
      </header>
      <div className="pf-wrap">
        {sections.map((s) => body[s.id] ? <section key={s.id} id={s.id} className="pf-sec"><h2>{SECTION_LABEL[s.id]}</h2>{body[s.id]}</section> : null)}
      </div>
      <footer className="pf-foot"><div className="pf-wrap">
        <span>{f.slug}.{ROOT_DOMAIN}</span>
        <span>Portfolio built on <a href="https://astranexora.com/freelancers">Astra Nexora</a>. <Link href="/become-a-freelancer">Make yours</Link></span>
      </div></footer>
    </div>
  </>);
}
