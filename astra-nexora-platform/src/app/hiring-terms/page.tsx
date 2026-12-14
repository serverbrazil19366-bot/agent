import Link from "next/link";
import { AUDIENCES, TERMS_VERSION, type Audience } from "@/lib/terms";

export const metadata = { title: "Terms for clients, freelancers, sellers and buyers", description: "Plain-language terms for each way of using Astra Nexora." };
export default function Terms() {
  return (<section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
    <h1>Terms, in plain language</h1>
    <p className="muted">Version {TERMS_VERSION}. Pick what applies to you. Each page shows only the rules for that role.</p>
    <div className="grid g2">{(Object.keys(AUDIENCES) as Audience[]).map((k) => <div className="card" key={k}><h3>{AUDIENCES[k].title}</h3><p>{AUDIENCES[k].blurb}</p><p><Link className="btn" href={`/hiring-terms/${k}`}>Read</Link></p></div>)}</div>
  </div></section>);
}
