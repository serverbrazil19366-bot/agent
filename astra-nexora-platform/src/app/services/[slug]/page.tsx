import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICES } from "@/lib/pages-content";

export function generateStaticParams() { return Object.keys(SERVICES).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = SERVICES[(await params).slug];
  return s ? { title: `${s.title} Services`, description: s.desc, alternates: { canonical: `/services/${(await params).slug}` } } : {};
}
export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const s = SERVICES[slug]; if (!s) notFound();
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (<>
    <section className="hero"><div className="wrap">
      <span className="tag">Service</span><h1 style={{ marginTop: 14 }}>{s.title}</h1><p className="lead">{s.intro}</p>
      <div className="row"><Link className="btn" href={`/projects/submit?category=${encodeURIComponent(s.category)}`}>Start a {s.title.toLowerCase()} project</Link><Link className="btn ghost" href="/solutions/">All solutions</Link></div>
    </div></section>
    <section className="section"><div className="wrap"><div className="grid g2">
      <div><h2>What is included</h2><ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul></div>
      <div><h2>How it works</h2><ol>{s.process.map((b) => <li key={b}>{b}</li>)}</ol></div>
    </div></div></section>
    <section className="section soft"><div className="wrap"><h2>Questions</h2>{s.faq.map(([q, a]) => <div key={q} style={{ marginBottom: 16 }}><h3>{q}</h3><p>{a}</p></div>)}</div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
  </>);
}
