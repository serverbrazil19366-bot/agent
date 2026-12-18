import TermsBox from "@/components/TermsBox";
import { applyFreelancer } from "../actions/freelancer";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { FREELANCER_CATEGORIES } from "@/lib/validators";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Join as a freelancer" };
export default async function Apply({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/become-a-freelancer");
  const phone = (await db.user.findUnique({ where: { id: u.id }, select: { phone: true } }))?.phone ?? "";
  const p = await db.freelancerProfile.findUnique({ where: { userId: u.id } });
  const links = (p?.links ?? {}) as Record<string, string | null>;
  return (<section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
    <h1>{p ? "Edit your freelancer profile" : "Join as a freelancer"}</h1>
    <p className="lead">Free to join. You set your own price and <b>you keep 100% of it</b>. The client pays our small service fee on top, the payment is held safely, and you are paid after the client confirms your work.</p>
    <p>Our team reviews every profile before it appears in the directory. Status: <span className="tag">{p?.status ?? "Not applied"}</span></p>
    <Flash error={sp.error} />
    <form className="stack jf" action={applyFreelancer}>
      <div className="jf-card"><h2><span>1</span> Who you are</h2>
        <label>Your name<input name="displayName" required minLength={2} maxLength={80} defaultValue={u.name} placeholder="Name clients will see" /></label>
        <label>Professional headline<input name="headline" required minLength={5} maxLength={100} defaultValue={p?.headline} placeholder="e.g. WordPress developer for small businesses" /></label>
        <div className="jf-two">
          <label>Profile photo {p?.photoKey && <em className="muted">(added, upload to replace)</em>}<input name="photo" type="file" accept="image/png,image/jpeg,image/webp" /><small className="muted">A clear face photo. PNG, JPG or WebP, up to 3 MB.</small></label>
          <label>Banner image {p?.coverKey && <em className="muted">(added, upload to replace)</em>}<input name="cover" type="file" accept="image/png,image/jpeg,image/webp" /><small className="muted">Wide image at the top of your page, about 1600×500. Up to 4 MB.</small></label>
        </div>
        <label>Location<input name="location" maxLength={80} defaultValue={p?.location ?? ""} placeholder="City, Tamil Nadu" /></label>
      </div>
      <div className="jf-card"><h2><span>2</span> Your work</h2>
        <label>Category<select name="category" required defaultValue={p?.category ?? ""}><option value="" disabled>Select</option>{FREELANCER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>About you<textarea name="about" required minLength={60} maxLength={2000} defaultValue={p?.about} placeholder="What you do, who you help, how you work. At least 60 characters." /></label>
        <label>Skills (comma separated)<input name="skills" required defaultValue={p?.skills.join(", ")} placeholder="WordPress, WooCommerce, SEO" /></label>
        <label>Services you offer (comma separated)<input name="services" defaultValue={p?.services.join(", ")} placeholder="Logo design, 5 page website" /></label>
        <div className="jf-two">
          <label>Years of experience<input name="experienceYears" type="number" min={0} max={50} required defaultValue={p?.experienceYears ?? 0} /></label>
          <label>Pricing type<select name="pricingType" defaultValue={p?.pricingType ?? "project"}><option value="project">Per project</option><option value="hourly">Per hour</option></select></label>
        </div>
        <label>Typical rate in rupees (optional)<input name="rate" type="number" min={0} defaultValue={p?.rateMinor ? p.rateMinor / 100 : undefined} /></label>
      </div>
      <div className="jf-card"><h2><span>3</span> Contact and links</h2>
        <label>Mobile / WhatsApp number<input name="phone" type="tel" required inputMode="tel" defaultValue={phone} placeholder="+91 98765 43210" /></label>
        <p className="muted" style={{ marginTop: -6 }}>Private. Only our team sees it, clients never do. We use it to confirm your profile and send job alerts.</p>
        <label>WhatsApp button for clients (optional)<input name="whatsapp" type="tel" defaultValue={links.whatsapp ?? ""} placeholder="Shown on your page after a client pays" /></label>
        <div className="jf-two">
          <label>LinkedIn<input name="linkedin" type="url" defaultValue={links.linkedin ?? ""} placeholder="https://linkedin.com/in/…" /></label>
          <label>Instagram<input name="instagram" type="url" defaultValue={links.instagram ?? ""} placeholder="https://instagram.com/…" /></label>
          <label>GitHub<input name="github" type="url" defaultValue={links.github ?? ""} placeholder="https://github.com/…" /></label>
          <label>Behance<input name="behance" type="url" defaultValue={links.behance ?? ""} placeholder="https://behance.net/…" /></label>
          <label>YouTube<input name="youtube" type="url" defaultValue={links.youtube ?? ""} placeholder="https://youtube.com/…" /></label>
          <label>Website or portfolio<input name="portfolioUrl" type="url" defaultValue={links.portfolio ?? ""} placeholder="https://…" /></label>
        </div>
      </div>
      <div className="jf-card"><h2><span>4</span> Terms</h2>
        <TermsBox audience="freelancer" />
        <label>Type your full name as your signature<input name="signedName" required minLength={3} maxLength={80} /></label>
        <label className="check"><input type="checkbox" name="consent" required /><span>I have read and accept the freelancer terms, and the details above are accurate. I will get a signed PDF copy by email.</span></label>
      </div>
      <button className="btn" type="submit" style={{ alignSelf: "flex-start", padding: "13px 30px" }}>{p ? "Save profile" : "Create my profile"}</button>
      <p className="muted">Next step: add your projects and pick a portfolio template.</p>
    </form></div></section>);
}
