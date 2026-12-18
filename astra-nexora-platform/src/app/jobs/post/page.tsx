import WherePicker from "@/components/WherePicker";
import { requireUser } from "@/lib/auth";
import { freePostingsLeft, FREE_POSTINGS, PRICE_JOB, PRICE_INTERNSHIP } from "@/lib/jobs";
import { postJob } from "../../actions/jobs";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Post a job or internship", robots: { index: false } };
export default async function PostJob({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const u = await requireUser("/jobs/post");
  const left = await freePostingsLeft(u.id);
  const sp = await searchParams;
  return (<section className="section"><div className="wrap" style={{ maxWidth: 760 }}>
    <h1>Post a job or internship</h1>
    <p>Postings are checked automatically and by our team. Clean postings go live straight away and stay for 30 days.</p>
    <p><b>Launch offer:</b> your first {FREE_POSTINGS} postings are free ({left} left). After that: Rs {PRICE_JOB} for a job, Rs {PRICE_INTERNSHIP} for an internship, for 30 days. Applying is always free for job seekers.</p>
    <Flash error={sp.error} />
    <form className="stack" action={postJob}>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Company or organisation name<input name="company" required minLength={2} maxLength={120} /></label>
      <label>Company website (optional)<input name="companyUrl" maxLength={300} placeholder="https://" /></label>
      <label>Title<input name="title" required minLength={4} maxLength={140} /></label>
      <label>Type<select name="kind" defaultValue="JOB"><option value="JOB">Job</option><option value="INTERNSHIP">Internship</option></select></label>
      <label>Location<WherePicker name="location" placeholder="e.g. Chennai" required /></label>
      <label className="check"><input type="checkbox" name="remote" value="1" /><span>Remote work is possible</span></label>
      <label>Pay (optional, only if real)<input name="salary" maxLength={80} placeholder="e.g. Rs 15,000 to 20,000 a month" /></label>
      <label>What is the work?<textarea name="description" required minLength={60} maxLength={5000} /></label>
      <label>Requirements (optional)<textarea name="requirements" maxLength={3000} /></label>
      <label className="check"><input type="checkbox" name="consent" required /><span>I confirm this is a real opening, I will not ask applicants for money, and applicants will apply through Astra Nexora.</span></label>
      <button className="btn" type="submit">Submit posting</button>
    </form></div></section>);
}
