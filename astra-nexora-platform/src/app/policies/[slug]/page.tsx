import { notFound } from "next/navigation";
import { POLICIES } from "@/lib/pages-content";

export function generateStaticParams() { return Object.keys(POLICIES).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const p = POLICIES[(await params).slug]; return p ? { title: p.title } : {}; }
export default async function Policy({ params }: { params: Promise<{ slug: string }> }) {
  const p = POLICIES[(await params).slug]; if (!p) notFound();
  return (<section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
    <h1>{p.title}</h1><p className="notice">Draft for legal review. Not final.</p>
    {p.sections.map(([h, t]) => <div key={h}><h2>{h}</h2><p>{t}</p></div>)}
  </div></section>);
}
