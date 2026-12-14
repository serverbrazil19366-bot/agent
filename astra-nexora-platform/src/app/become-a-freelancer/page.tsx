import TermsBox from "@/components/TermsBox";
import { applyFreelancer } from "../actions/freelancer";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { FREELANCER_CATEGORIES } from "@/lib/validators";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Become a freelancer" };
export default async function Apply({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/become-a-freelancer");
  const phone = (await db.user.findUnique({ where: { id: u.id }, select: { phone: true } }))?.phone ?? "";
  const p = await db.freelancerProfile.findUnique({ where: { userId: u.id } });
  const links = (p?.links ?? {}) as { portfolio?: string; linkedin?: string };
  return (<section className="section"><div className="wrap">
    <h1>{p ? "Edit your freelancer profile" : "Join as a freelancer"}</h1>
    <p className="lead">Free to join. You set your own price. <b>You keep 100% of it</b>: the client pays our small service fee on top, the payment is held safely, and you get paid after the client confirms your work.</p>
    <p>Profiles are reviewed by our team before they appear in the directory. Status: <span className="tag">{p?.status ?? "Not applied"}</span></p>
    <Flash error={sp.error} />
    <form className="stack" action={applyFreelancer}>
      <label>Professional headline<input name="headline" required minLength={5} maxLength={100} defaultValue={p?.headline} placeholder="e.g. WordPress developer for small businesses" /></label>
      <label>Category<select name="category" required defaultValue={p?.category ?? ""}><option value="" disabled>Select</option>{FREELANCER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>About you<textarea name="about" required minLength={60} maxLength={2000} defaultValue={p?.about} /></label>
      <label>Skills (comma separated)<input name="skills" required defaultValue={p?.skills.join(", ")} placeholder="WordPress, WooCommerce, SEO" /></label>
      <label>Services you offer (comma separated)<input name="services" defaultValue={p?.services.join(", ")} /></label>
      <label>Years of experience<input name="experienceYears" type="number" min={0} max={50} required defaultValue={p?.experienceYears ?? 0} /></label>
      <label>Pricing type<select name="pricingType" defaultValue={p?.pricingType ?? "project"}><option value="project">Per project</option><option value="hourly">Per hour</option></select></label>
      <label>Typical rate in rupees (optional)<input name="rate" type="number" min={0} defaultValue={p?.rateMinor ? p.rateMinor / 100 : undefined} /></label>
      <label>Mobile / WhatsApp number<input name="phone" type="tel" required inputMode="tel" defaultValue={phone} placeholder="+91 98765 43210" /></label>
      <p className="muted" style={{ marginTop: -8 }}>Private. Only our team sees it. Clients never see it. We use it to confirm your profile and to send you job alerts.</p>
      <label>Location<input name="location" maxLength={80} defaultValue={p?.location ?? ""} /></label>
      <label>Portfolio URL<input name="portfolioUrl" type="url" defaultValue={links.portfolio ?? ""} /></label>
      <label>LinkedIn URL<input name="linkedin" type="url" defaultValue={links.linkedin ?? ""} /></label>
      <TermsBox audience="freelancer" />
      <label>Type your full name as your signature<input name="signedName" required minLength={3} maxLength={80} /></label>
      <label className="check"><input type="checkbox" name="consent" required /><span>I have read and accept the freelancer terms, and the details above are accurate. I will get a signed PDF copy by email.</span></label>
      <button className="btn" type="submit">Save profile</button>
    </form></div></section>);
}
