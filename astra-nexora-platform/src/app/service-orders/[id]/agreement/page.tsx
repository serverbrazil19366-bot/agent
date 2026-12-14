import fs from "fs";
import path from "path";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { AUDIENCES, COMPANY, COMPANY_PLACE } from "@/lib/terms";

export const metadata = { title: "Service agreement", robots: { index: false } };
export const dynamic = "force-dynamic";
const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN");
export default async function Agreement({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const u = await requireUser(`/service-orders/${id}/agreement`);
  const o = await db.serviceOrder.findUnique({ where: { id }, include: { client: { select: { name: true, email: true } }, freelancer: { include: { user: { select: { name: true, email: true } } } } } });
  if (!o) notFound();
  const isAdmin = u.roles.includes("ADMIN");
  if (!isAdmin && o.clientId !== u.id && o.freelancer.userId !== u.id) notFound();
  const ag = await db.agreement.findFirst({ where: { refType: "ServiceOrder", refId: id } });
  const seal = fs.existsSync(path.join(process.cwd(), "public", "img", "seal.png"));
  return (<section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
    <h1>Service agreement {o.number}</h1>
    <p className="muted">Between the client, the freelancer and {COMPANY} ({COMPANY_PLACE}). <button type="button" className="btn ghost small" id="print-agreement">Print</button> {ag && <a className="btn small" href={`/api/agreements/${ag.id}`}>Download signed PDF</a>}</p>
    <table className="table" style={{ width: "100%" }}><tbody>
      <tr><th>Client</th><td>{o.client.name} ({o.client.email})</td></tr>
      <tr><th>Freelancer</th><td>{o.freelancer.user.name}</td></tr>
      <tr><th>Service</th><td>{o.title}</td></tr>
      <tr><th>Freelancer's price</th><td>{rs(o.priceMinor)}</td></tr>
      <tr><th>Service fee</th><td>{rs(o.feeMinor)}</td></tr>
      <tr><th>Client pays</th><td><b>{rs(o.totalMinor)}</b></td></tr>
      <tr><th>Project brief</th><td style={{ whiteSpace: "pre-wrap" }}>{o.brief}</td></tr>
    </tbody></table>
    <h2 style={{ marginTop: 24 }}>Terms (version {o.termsVersion ?? "n/a"})</h2>
    {AUDIENCES.client.sections.map((t) => <div key={t.h}><h3>{t.h}</h3>{t.p.map((x, i) => <p key={i}>{x}</p>)}</div>)}
    <div className="grid g2" style={{ marginTop: 28 }}>
      <div className="card"><h3>Client signature</h3><p style={{ fontFamily: "cursive", fontSize: 26 }}>{o.signedName ?? "-"}</p><p className="muted">Signed {o.agreedAt ? o.agreedAt.toLocaleString("en-IN") : "-"}{isAdmin ? ` · IP ${o.agreedIp}` : ""}</p></div>
      <div className="card"><h3>For {COMPANY}</h3>{seal ? <img src="/img/seal.png" alt={`${COMPANY} seal`} style={{ maxWidth: 140 }} /> : <p className="muted">Authorised signatory</p>}<p>Saktheeswaran S, Founder &amp; CEO</p></div>
    </div>
    <script dangerouslySetInnerHTML={{ __html: "document.getElementById('print-agreement').onclick=function(){window.print()}" }} />
  </div></section>);
}
