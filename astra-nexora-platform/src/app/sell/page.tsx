import TermsBox from "@/components/TermsBox";
import { applySeller } from "../actions/seller";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { getSetting } from "@/lib/settings";

export const metadata = { title: "Sell on Astra Nexora", description: "List your software, tools or digital resources on the Astra Nexora marketplace and store." };
export default async function Sell({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/sell");
  const s = await db.sellerProfile.findUnique({ where: { userId: u.id } });
  const pct = await getSetting("commission.marketplace_pct");
  return (<section className="section"><div className="wrap">
    <h1>{s ? "Your store details" : "Become a seller"}</h1>
    <p className="lead">Sell your tool, template or guide to buyers who find it on Astra Nexora. You sign in once and manage everything from your seller dashboard.</p>
    <div className="grid g3" style={{ margin: "18px 0 26px" }}>
      <div className="card"><h3>1. Apply</h3><p>Tell us about your store. We check every seller by hand, usually within 1 to 2 working days.</p></div>
      <div className="card"><h3>2. List a product</h3><p>Add a title, price, cover image and your file or link. We review each listing before it goes public.</p></div>
      <div className="card"><h3>3. Get paid</h3><p>Buyers pay through Astra Nexora. We confirm each payment and your sales show in My sales. {pct > 0 ? `Our fee is ${pct}% of each sale.` : "The fee is shown here before you list; right now it is 0%."}</p></div>
    </div>
    <div className="card" style={{ marginBottom: 24 }}><h3>What you can count on</h3>
      <ul><li>Your files are only released to buyers whose payment is confirmed.</li><li>You get a bell notification when your product is approved, needs changes or sells.</li><li>If a buyer has a problem, we handle the conversation first. See the <a href="/refund-policy">refund policy</a>.</li><li>You keep ownership of what you make. List only what you made or have the right to sell.</li></ul></div>
    {s && <p>Status: <span className="tag">{s.status}</span></p>}
    <Flash error={sp.error} />
    <form className="stack" action={applySeller}>
      <label>Store or brand name<input name="storeName" required minLength={3} maxLength={80} defaultValue={s?.storeName} /></label>
      <label>What do you sell?<textarea name="about" required minLength={30} maxLength={1500} defaultValue={s?.about ?? ""} /></label>
      <TermsBox audience="seller" />
      <label>Type your full name as your signature<input name="signedName" required minLength={3} maxLength={80} /></label>
      <label className="check"><input type="checkbox" name="consent" required /><span>I have read and accept the seller terms and I own the rights to what I list. I will get a signed PDF copy by email.</span></label>
      <button className="btn" type="submit">{s ? "Save" : "Apply to sell"}</button>
    </form></div></section>);
}
