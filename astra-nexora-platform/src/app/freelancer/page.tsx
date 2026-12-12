import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { freelancerRespond, freelancerProgress } from "../actions/projects";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Freelancer dashboard", robots: { index: false } };
export default async function FreelancerHome({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const u = await requireRole("FREELANCER", "/freelancer");
  const profile = await db.freelancerProfile.findUnique({ where: { userId: u.id } });
  const assignments = profile ? await db.projectAssignment.findMany({ where: { freelancerId: profile.id }, include: { project: true }, orderBy: { createdAt: "desc" } }) : [];
  return (<section className="section"><div className="wrap">
    <h1>Freelancer dashboard</h1><Flash ok={sp.ok} error={sp.error} />
    <p>Profile status: <span className="tag">{profile?.status ?? "No profile"}</span> <Link href="/become-a-freelancer">Edit details</Link> · <Link href="/freelancer/portfolio">Portfolio builder</Link>{profile && <> · <Link href={`/freelancers/${profile.slug}`}>View my page</Link></>}</p>
    <h2>My assignments</h2>
    {assignments.length === 0 ? <p>No project offers yet.</p> : assignments.map((a) => (
      <div className="card" key={a.id} style={{ marginBottom: 16 }}>
        <h3>{a.project.title} <span className="tag">{a.status}</span></h3>
        <p className="muted">{a.project.ref} · {a.project.category} · Budget: {a.project.budget ?? "n/a"} · Timeline: {a.project.timeline ?? "n/a"}</p>
        <p>{a.project.description}</p>
        {a.status === "OFFERED" && (
          <div className="row">
            <form action={freelancerRespond}><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="decision" value="accept" /><button className="btn" type="submit">Accept</button></form>
            <form action={freelancerRespond}><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="decision" value="reject" /><button className="btn ghost" type="submit">Decline</button></form></div>)}
        {a.status === "ACCEPTED" && (<>
          <form action={freelancerProgress} className="stack"><input type="hidden" name="assignmentId" value={a.id} />
            <label>Progress update<textarea name="message" required maxLength={2000} /></label>
            <div className="row"><button className="btn" type="submit">Save update</button></div></form>
          <form action={freelancerProgress} className="stack"><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="submit" value="1" />
            <label>Final note<textarea name="message" required maxLength={2000} /></label>
            <button className="btn ghost" type="submit">Submit work for review</button></form></>)}
      </div>))}
  </div></section>);
}
