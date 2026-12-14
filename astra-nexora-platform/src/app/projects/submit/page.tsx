import { submitProject } from "../../actions/projects";
import { PROJECT_CATEGORIES } from "@/lib/validators";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Submit a project", description: "Describe your project and Astra Nexora will review it and match it with a suitable freelancer." };
export default async function Submit({ searchParams }: { searchParams: Promise<{ error?: string; category?: string }> }) {
  const sp = await searchParams;
  return (<section className="section"><div className="wrap">
    <h1>Submit your project</h1>
    <p>Tell us what you need. Our team reviews every request, then recommends and assigns a suitable freelancer. No payment is taken on this form.</p>
    <Flash error={sp.error} />
    <form className="stack" action={submitProject}>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Your name<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Phone / WhatsApp<input name="phone" type="tel" maxLength={25} autoComplete="tel" /></label>
      <label>Company (optional)<input name="company" maxLength={120} /></label>
      <label>Project title<input name="title" required minLength={4} maxLength={140} /></label>
      <label>Category<select name="category" required defaultValue={PROJECT_CATEGORIES.find((c) => c === sp.category) ?? ""}><option value="" disabled>Select a category</option>{PROJECT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Describe the project<textarea name="description" required minLength={30} maxLength={4000} placeholder="What do you need, who is it for, and what does success look like?" /></label>
      <label>Estimated budget<input name="budget" maxLength={60} placeholder="e.g. Rs 25,000 to 50,000" /></label>
      <label>Expected timeline<input name="timeline" maxLength={60} placeholder="e.g. 4 weeks" /></label>
      <label>Reference links<textarea name="links" maxLength={1000} placeholder="Websites, folders or files you want us to look at (paste links)" style={{ minHeight: 80 }} /></label>
      <label>Anything else<textarea name="extra" maxLength={2000} style={{ minHeight: 80 }} /></label>
      <div className="agree-box"><b>Agreement</b>
        <p className="muted">Please read the <a href="/hiring-terms" target="_blank">hiring terms</a>. In short: you pay Astra Nexora, we hold the money, the freelancer works, and payment is released only after you confirm the work. Your signature and this request are stored as a record.</p>
        <label>Type your full name as your signature (or your company name)<input name="signedName" required minLength={3} maxLength={80} /></label>
        <label className="check"><input type="checkbox" name="consent" required /><span>I have read and accept the hiring terms, and Astra Nexora may contact me about this project.</span></label></div>
      <button className="btn" type="submit">Submit project</button>
    </form></div></section>);
}
