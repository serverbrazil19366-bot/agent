import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { hireFreelancer } from "@/app/actions/portfolio";
import { readPackages } from "@/lib/portfolio";
import { getUser } from "@/lib/auth";
import { priceBreakdown } from "@/lib/service-orders";
import { orderPackage } from "@/app/actions/service-orders";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Send a hiring request", robots: { index: false } };
export default async function Hire({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string; sent?: string; pkg?: string }> }) {
  const { slug } = await params; const sp = await searchParams;
  const f = await db.freelancerProfile.findFirst({ where: { slug, status: "APPROVED" }, include: { user: { select: { name: true } } } });
  if (!f) notFound();
  const k = readPackages(f.packages)[Number(sp.pkg)];
  const viewer = await getUser();
  const bd = k && k.price > 0 ? await priceBreakdown(k.price) : null;
  const rs = (m: number) => "Rs " + (m / 100).toLocaleString("en-IN");
  const pre = k ? `I would like to hire you for: ${k.title}${k.price ? ` (Rs ${k.price})` : ""}.\n` : "";
  return (<section className="section"><div className="wrap" style={{ maxWidth: 680 }}>
    <p><Link href={`/freelancers/${f.slug}`}>Back to {f.user.name}</Link></p>
    {!bd && <h1>Hire {f.user.name}</h1>}
    {bd && k ? (<>
      <h1>Hire {f.user.name.split(" ")[0]} for {k.title}</h1>
      <Flash error={sp.error} />
      <div className="card" style={{ marginBottom: 18 }}>
        <p style={{ margin: 0 }}><b>{k.title}</b>{k.days ? ` · delivered in about ${k.days} days` : ""}</p>{k.text && <p className="muted">{k.text}</p>}
        <table style={{ width: "100%", marginTop: 8 }}><tbody>
          <tr><td>Freelancer's price</td><td style={{ textAlign: "right" }}>{rs(bd.priceMinor)}</td></tr>
          <tr><td>Astra Nexora service fee ({bd.pct}%)</td><td style={{ textAlign: "right" }}>{rs(bd.feeMinor)}</td></tr>
          <tr><td><b>You pay</b></td><td style={{ textAlign: "right" }}><b>{rs(bd.totalMinor)}</b></td></tr></tbody></table>
        <p className="muted" style={{ marginBottom: 0 }}>You pay through us. We hold the payment, the freelancer starts, and the money is released only after you confirm the work is done.</p></div>
      {viewer ? <form className="stack" action={orderPackage}>
        <input type="hidden" name="slug" value={f.slug} /><input type="hidden" name="pkg" value={String(sp.pkg)} />
        <label>What do you need? (be specific)<textarea name="brief" required minLength={20} maxLength={2000} placeholder="What you want, who it is for, any links or examples, and when you need it." /></label>
        <label>Phone or WhatsApp (shared with the freelancer after payment)<input name="phone" maxLength={20} /></label>
        <div className="agree-box"><b>Agreement</b>
          <p className="muted">By signing you agree to the <a href="/hiring-terms" target="_blank">hiring terms</a>: you pay us, we hold the money, and it is released to the freelancer only after you confirm the work. If the work does not match your brief, you can ask for changes or a refund as described there.</p>
          <label>Type your full name as your signature<input name="signedName" required minLength={3} maxLength={80} autoComplete="name" /></label>
          <label className="check"><input type="checkbox" name="agree" required /><span>I have read and accept the hiring terms and this signature is mine.</span></label></div>
        <button className="btn" type="submit">Sign and continue to payment</button></form>
        : <p><Link className="btn" href={`/login?next=${encodeURIComponent(`/freelancers/${f.slug}/hire?pkg=${sp.pkg}`)}`}>Sign in to continue</Link> <small className="muted">New here? You can create a free account in a minute.</small></p>}
      <p className="muted" style={{ marginTop: 22 }}>Need something different from this package? <Link href={`/freelancers/${f.slug}/hire`}>Send a custom request</Link> instead.</p>
    </>) : sp.sent ? <div className="flash ok" role="status">Request sent. We will pass it to {f.user.name.split(" ")[0]} and get back to you by email, usually within one working day.</div> : (<>
      <p>{f.headline}. Describe the work and we will connect you. Your contact details go to our team first, not to the public.</p>
      <Flash error={sp.error} />
      <form className="stack" action={hireFreelancer}>
        <input type="hidden" name="slug" value={f.slug} />
        <label>Your name<input name="name" required maxLength={80} /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Phone or WhatsApp (optional)<input name="phone" maxLength={20} /></label>
        <label>Budget (optional)<input name="budget" maxLength={60} defaultValue={k?.price ? `Rs ${k.price}` : ""} placeholder="e.g. Rs 25,000 or flexible" /></label>
        <label>What do you need?<textarea name="message" required minLength={20} maxLength={2000} defaultValue={pre} placeholder="What you want built, who it is for, and when you need it." /></label>
        <button className="btn" type="submit">Send request</button>
      </form></>)}
  </div></section>);
}
