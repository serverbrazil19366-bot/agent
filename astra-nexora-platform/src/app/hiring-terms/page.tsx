import { TERMS, TERMS_VERSION } from "@/lib/terms";

export const metadata = { title: "Hiring, selling and buying terms", description: "How payments, refunds, freelancers, clients, sellers and buyers are protected on Astra Nexora." };
export default function HiringTerms() {
  return (<section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
    <h1>Hiring, selling and buying terms</h1>
    <p className="muted">Version {TERMS_VERSION}. Written in plain language so everyone knows where they stand.</p>
    {TERMS.map((t) => <div key={t.h}><h2>{t.h}</h2>{t.p.map((x, i) => <p key={i}>{x}</p>)}</div>)}
  </div></section>);
}
