import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Shell";
import { adminQuickAdd } from "../../actions/adminAdd";

export const metadata = { title: "Quick add (admin)", robots: { index: false } };
export default async function Add({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireRole("ADMIN", "/admin/add"); const sp = await searchParams;
  return (<section className="section"><div className="wrap"><h1>Quick add</h1>
    <p className="lead">Write a few rough lines, attach the file or link, and the assistant drafts the title, summary, description and category. Nothing goes live until you read it and press Publish.</p>
    <Flash error={sp.error} />{!process.env.ANTHROPIC_API_KEY && <p className="notice">AI is not switched on (no ANTHROPIC_API_KEY). Your notes will be saved as the text and you can edit them.</p>}
    <form action={adminQuickAdd} className="card stack" encType="multipart/form-data">
      <label>Rough notes about the item<textarea name="notes" rows={6} required minLength={15} placeholder="Example: Excel tracker for clinic daily income and expenses, monthly summary sheet, made for small dental clinics in India" /></label>
      <label>Type<select name="section"><option value="marketplace">Tool or product (opens a link)</option><option value="store">Downloadable resource (a file)</option></select></label>
      <label>Product link (for tools)<input name="link" type="url" placeholder="https://" /></label>
      <label>File to download (for resources)<input name="file" type="file" /></label>
      <label>Cover image (optional, PNG/JPG/WebP)<input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
      <label>Price in Rs (0 = free)<input name="price" type="number" min="0" defaultValue={0} /></label>
      <button className="btn" type="submit">Draft the listing</button>
    </form></div></section>);
}
