import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveSeekerProfile } from "../../actions/jobs";
import { Flash } from "@/components/Shell";

export const metadata = { title: "My job profile", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function SeekerProfile({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const u = await requireUser("/jobs/profile"); const sp = await searchParams;
  const p = await db.jobSeekerProfile.findUnique({ where: { userId: u.id } });
  return (<section className="section"><div className="wrap" style={{ maxWidth: 760 }}><h1>My job profile</h1>
    <p>Free. Only employers whose openings you apply to can see this, never the public.</p><Flash error={sp.error} ok={sp.ok} />
    <form className="stack" action={saveSeekerProfile} encType="multipart/form-data">
      <label>Headline<input name="headline" required minLength={4} maxLength={140} defaultValue={p?.headline} placeholder="e.g. BCom graduate, looking for an accounts internship" /></label>
      <label>Location<input name="location" maxLength={100} defaultValue={p?.location ?? ""} /></label>
      <label>Skills (comma separated)<input name="skills" maxLength={400} defaultValue={p?.skills ?? ""} /></label>
      <label>Experience<textarea name="experience" maxLength={2000} defaultValue={p?.experience ?? ""} /></label>
      <label>Education<textarea name="education" maxLength={1000} defaultValue={p?.education ?? ""} style={{ minHeight: 80 }} /></label>
      <label>About you<textarea name="about" maxLength={2000} defaultValue={p?.about ?? ""} style={{ minHeight: 80 }} /></label>
      <label>Resume (PDF, up to 2 MB){p?.resumeKey ? " – a resume is saved, choose a file only to replace it" : ""}<input name="resume" type="file" accept="application/pdf" /></label>
      <label>Or a resume link (Google Drive or similar, optional)<input name="resumeUrl" maxLength={300} defaultValue={p?.resumeUrl ?? ""} placeholder="https://" /></label>
      <button className="btn" type="submit">Save profile</button></form></div></section>);
}
