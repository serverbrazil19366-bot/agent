import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminReviewReview } from "../../actions/reviews";

export const metadata = { title: "Reviews (admin)", robots: { index: false } };
export default async function AdminReviews() {
  await requireRole("ADMIN", "/admin/reviews");
  const list = await db.review.findMany({ include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return (<section className="section"><div className="wrap"><h1>Reviews</h1>
    {list.length === 0 && <p>None yet.</p>}
    {list.map((r) => (<div className="card" key={r.id} style={{ marginBottom: 12 }}>
      <p><strong>{r.rating}/5</strong> by {r.user.name}{r.freelancerId ? " (freelancer review)" : r.productId ? " (product review)" : ""} <span className="tag">{r.approved ? "Approved" : "Waiting"}</span></p><p>{r.body}</p>
      <div className="row">{!r.approved && <form action={adminReviewReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="approve" /><button className="btn" type="submit">Approve</button></form>}
        <form action={adminReviewReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="delete" /><button className="btn ghost" type="submit">Delete</button></form></div>
    </div>))}</div></section>);
}
