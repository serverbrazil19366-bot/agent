import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { MARKET_CATS, STORE_CATS } from "@/lib/catalog";
import { adminEditProduct } from "../../../actions/adminAdd";

export const metadata = { title: "Edit listing (admin)", robots: { index: false } };
export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/products"); const sp = await searchParams;
  const p = await db.product.findUnique({ where: { id: (await params).id }, include: { files: true } }); if (!p) notFound();
  const cats = p.section === "marketplace" ? MARKET_CATS : STORE_CATS;
  return (<section className="section"><div className="wrap"><h1>Edit listing <span className="tag">{p.status}</span></h1><Flash ok={sp.ok} error={sp.error} />
    <form action={adminEditProduct} className="card stack"><input type="hidden" name="id" value={p.id} />
      <label>Title<input name="title" defaultValue={p.title} required /></label>
      <label>Summary<input name="summary" defaultValue={p.summary} required /></label>
      <label>Description<textarea name="description" rows={9} defaultValue={p.description} required /></label>
      <label>Category<select name="categoryName" defaultValue={p.categoryName ?? undefined}>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Link<input name="link" defaultValue={p.link || ""} /></label>
      <label>Price in Rs<input name="price" type="number" min="0" defaultValue={p.priceMinor / 100} /></label>
      {p.files[0] && <p className="muted">File: {p.files[0].fileName}</p>}
      <label className="row"><input type="checkbox" name="publish" value="1" style={{ width: "auto" }} defaultChecked={p.status === "PUBLISHED"} /> Published (visible to everyone)</label>
      <button className="btn" type="submit">Save</button>
    </form></div></section>);
}
