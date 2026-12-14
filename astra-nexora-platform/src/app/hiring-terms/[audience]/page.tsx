import { notFound } from "next/navigation";
import { AUDIENCES, TERMS_VERSION, type Audience } from "@/lib/terms";

export default async function AudienceTerms({ params }: { params: Promise<{ audience: string }> }) {
  const { audience } = await params; if (!(audience in AUDIENCES)) notFound();
  const t = AUDIENCES[audience as Audience];
  return (<section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
    <h1>{t.title}</h1><p className="muted">Version {TERMS_VERSION}. <a href="/hiring-terms">Other terms</a></p>
    {t.sections.map((s) => <div key={s.h}><h2>{s.h}</h2>{s.p.map((x, i) => <p key={i}>{x}</p>)}</div>)}
  </div></section>);
}
