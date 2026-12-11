import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Admin", robots: { index: false } };
export default async function Admin() {
  await requireRole("ADMIN", "/admin");
  const [byStatus, pendingF, users] = await Promise.all([
    db.project.groupBy({ by: ["status"], _count: true }),
    db.freelancerProfile.count({ where: { status: "PENDING" } }),
    db.user.count(),
  ]);
  return (<section className="section"><div className="wrap">
    <h1>Admin overview</h1>
    <div className="grid g3">
      <div className="card"><h3>Users</h3><p>{users}</p></div>
      <div className="card"><h3>Freelancers waiting for review</h3><p>{pendingF}</p><Link href="/admin/freelancers">Review</Link></div>
      <div className="card"><h3>Projects</h3><p>{byStatus.map((s) => `${s.status}: ${s._count}`).join(" · ") || "None yet"}</p><Link href="/admin/projects">Manage</Link></div>
    </div></div></section>);
}
