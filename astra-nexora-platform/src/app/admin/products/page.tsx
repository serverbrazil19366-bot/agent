import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminReviewProduct, adminCreateTestProduct, adminImportStoreTemplates } from "../../actions/seller";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Products (admin)", robots: { index: false } };
export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/products");
  const sp = await searchParams;
  const list = await db.product.findMany({ include: { seller: true, files: true }, orderBy: { createdAt: "desc" }, take: 200 });
  return (<section className="section"><div className="wrap"><h1>Product review</h1><p><a className="btn" href="/admin/add">+ Quick add</a></p><form action={adminCreateTestProduct} style={{ marginBottom: 14 }}><button className="btn ghost" type="submit">Create Rs 1 payment-test product</button> <small className="muted">Archive it after testing.</small></form><form action={adminImportStoreTemplates} style={{ marginBottom: 14 }}><button className="btn" type="submit">List the 13 Digital Store templates (Rs 49)</button> <small className="muted">Safe to click twice.</small></form><Flash ok={sp.ok} error={sp.error} />
    {list.length === 0 && <p>No products yet.</p>}
    {list.map((p) => (<div className="card" key={p.id} style={{ marginBottom: 14 }}>
      <h3>{p.title} <span className="tag">{p.status}</span></h3>
      {p.aiVerdict && <p className={p.aiVerdict === "clean" ? "note" : "note error"}><b>AI check: {p.aiVerdict}.</b> {p.aiNote} <small>(a suggestion only, you decide)</small></p>}
      <p className="muted">{p.seller.storeName} ({p.seller.status}) · {p.section} · {p.categoryName} · {p.priceMinor === 0 ? "Free" : `Rs ${p.priceMinor / 100}`}{p.link ? ` · ${p.link}` : ""}{p.files[0] ? ` · file ${p.files[0].fileName}` : ""}</p>
      <p>{p.summary}</p>
      <div className="row prow"><a className="btn ghost" href={`/admin/products/${p.id}`}>Edit</a>
        <form action={adminReviewProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="decision" value="publish" /><button className="btn" type="submit">Publish</button></form>
        <form action={adminReviewProduct} className="row"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="decision" value="reject" /><input name="note" placeholder="Reason if rejecting" style={{ maxWidth: 240 }} /><button className="btn ghost" type="submit">Reject</button></form>
        <form action={adminReviewProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="decision" value="archive" /><button className="btn ghost" type="submit">Archive</button></form>
      </div>
    </div>))}</div></section>);
}
