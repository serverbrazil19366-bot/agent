import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminReviewFreelancer } from "../../actions/freelancer";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Freelancers (admin)", robots: { index: false } };
export default async function AdminFreelancers({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireRole("ADMIN", "/admin/freelancers");
  const sp = await searchParams;
  const list = await db.freelancerProfile.findMany({ include: { user: true }, orderBy: { createdAt: "desc" } });
  return (<section className="section"><div className="wrap">
    <h1>Freelancer applications</h1><Flash ok={sp.ok} />
    {list.map((f) => (<div className="card" key={f.id} style={{ marginBottom: 14 }}>
      <h3>{f.user.name} <span className="tag">{f.status}</span></h3>
      {f.aiVerdict && <p className={f.aiVerdict === "clean" ? "note" : "note error"}><b>AI check: {f.aiVerdict}.</b> {f.aiNote} <small>(a suggestion only, you decide)</small></p>}
      {!f.user.phoneVerifiedAt && <p className="muted">WhatsApp number not verified yet: {f.user.phone ?? "none"}</p>}
      {f.user.phoneVerifiedAt && <p className="muted">WhatsApp verified: {f.user.phone}</p>}
      <p>{f.headline} · {f.category} · {f.experienceYears} yrs</p><p>{f.about}</p><p className="muted">{f.skills.join(", ")} · {f.user.email}</p>
      <div className="row">
        {(["approve", "reject", "suspend"] as const).map((d) => (
          <form key={d} action={adminReviewFreelancer} className="row"><input type="hidden" name="id" value={f.id} /><input type="hidden" name="decision" value={d} />
            {d === "approve" && <label className="check"><input type="checkbox" name="verified" /><span>Verified</span></label>}
            <button className={d === "approve" ? "btn" : "btn ghost"} type="submit">{d[0].toUpperCase() + d.slice(1)}</button></form>))}
      </div>
    </div>))}
    {list.length === 0 && <p>No applications.</p>}
  </div></section>);
}
