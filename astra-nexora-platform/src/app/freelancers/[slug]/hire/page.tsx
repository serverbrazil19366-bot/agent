import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { hireFreelancer } from "@/app/actions/portfolio";
import { readPackages } from "@/lib/portfolio";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Send a hiring request", robots: { index: false } };
export default async function Hire({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string; sent?: string; pkg?: string }> }) {
  const { slug } = await params; const sp = await searchParams;
  const f = await db.freelancerProfile.findFirst({ where: { slug, status: "APPROVED" }, include: { user: { select: { name: true } } } });
  if (!f) notFound();
  const k = readPackages(f.packages)[Number(sp.pkg)];
  const pre = k ? `I would like to hire you for: ${k.title}${k.price ? ` (Rs ${k.price})` : ""}.\n` : "";
  return (<section className="section"><div className="wrap" style={{ maxWidth: 680 }}>
    <p><Link href={`/freelancers/${f.slug}`}>Back to {f.user.name}</Link></p>
    <h1>Hire {f.user.name}</h1>
    {sp.sent ? <div className="flash ok" role="status">Request sent. We will pass it to {f.user.name.split(" ")[0]} and get back to you by email, usually within one working day.</div> : (<>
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
