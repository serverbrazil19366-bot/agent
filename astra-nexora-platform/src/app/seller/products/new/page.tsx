import { createProduct } from "../../../actions/seller";
import { requireRole } from "@/lib/auth";
import { MARKET_CATS, STORE_CATS } from "@/lib/catalog";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Add a product", robots: { index: false } };
export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  await requireRole("SELLER", "/seller/products/new");
  return (<section className="section"><div className="wrap">
    <h1>Add a product</h1><p>We review every listing by hand before it appears, usually within 1 to 2 working days. You will get a bell notification either way. Paid products are delivered to buyers only after we confirm their payment.</p>
    <Flash error={sp.error} />
    <form className="stack" action={createProduct} encType="multipart/form-data">
      <label>Title<input name="title" required minLength={4} maxLength={120} /></label>
      <label>Short summary<input name="summary" required minLength={10} maxLength={200} /></label>
      <label>Description<textarea name="description" required minLength={40} maxLength={5000} /></label>
      <label>Where should it appear?<select name="section" defaultValue="marketplace"><option value="marketplace">Marketplace (software, tools: links to your product)</option><option value="store">Digital Store (downloadable resource)</option></select></label>
      <label>Category<select name="categoryName" required defaultValue=""><option value="" disabled>Select</option><optgroup label="Marketplace">{MARKET_CATS.map((c) => <option key={"m" + c}>{c}</option>)}</optgroup><optgroup label="Store">{STORE_CATS.map((c) => <option key={"s" + c}>{c}</option>)}</optgroup></select></label>
      <label>Price in rupees (0 for free)<input name="price" type="number" min={0} step="1" defaultValue={0} required /></label>
      <label>Product link (required for Marketplace)<input name="link" type="url" placeholder="https://" /></label>
      <label>Cover image (PNG, JPG, WebP, up to 3 MB)<input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
      <label>Downloadable file (required for Store, up to 25 MB)<input name="file" type="file" /></label>
      <button className="btn" type="submit">Submit for review</button>
    </form></div></section>);
}
