import { AUDIENCES, TERMS_VERSION, type Audience } from "@/lib/terms";

/** The terms for one audience in a scrollable box, with a link to the full page. Only the rules that apply to the reader are shown. */
export default function TermsBox({ audience }: { audience: Audience }) {
  const t = AUDIENCES[audience];
  return (<div className="terms-box"><b>{t.title}</b> <small className="muted">version {TERMS_VERSION}</small>
    <div className="terms-scroll" tabIndex={0} aria-label={t.title}>
      {t.sections.map((s) => <div key={s.h}><h4>{s.h}</h4>{s.p.map((x, i) => <p key={i}>{x}</p>)}</div>)}
    </div>
    <small className="muted"><a href={`/hiring-terms/${audience}`} target="_blank">Open in a new page</a> to print or save.</small></div>);
}
