import { applySeller } from "../actions/seller";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Sell on Astra Nexora", description: "List your software, tools or digital resources on the Astra Nexora marketplace and store." };
export default async function Sell({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/sell");
  const s = await db.sellerProfile.findUnique({ where: { userId: u.id } });
  return (<section className="section"><div className="wrap">
    <h1>{s ? "Your store details" : "Become a seller"}</h1>
    <p>Every seller and every listing is reviewed by our team before it goes public. Paid checkout is not open yet, so listings are currently free to download or link out to your own site.</p>
    {s && <p>Status: <span className="tag">{s.status}</span></p>}
    <Flash error={sp.error} />
    <form className="stack" action={applySeller}>
      <label>Store or brand name<input name="storeName" required minLength={3} maxLength={80} defaultValue={s?.storeName} /></label>
      <label>What do you sell?<textarea name="about" required minLength={30} maxLength={1500} defaultValue={s?.about ?? ""} /></label>
      <label className="check"><input type="checkbox" name="consent" required /><span>I accept the seller terms (draft, pending legal review) and confirm I own the rights to what I list.</span></label>
      <button className="btn" type="submit">{s ? "Save" : "Apply to sell"}</button>
    </form></div></section>);
}
