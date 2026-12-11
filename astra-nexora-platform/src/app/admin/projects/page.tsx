import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/project-flow";
import type { ProjectStatus } from "@prisma/client";

export const metadata = { title: "Projects (admin)", robots: { index: false } };
export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireRole("ADMIN", "/admin/projects");
  const { status } = await searchParams;
  const where = status && status in STATUS_LABEL ? { status: status as ProjectStatus } : {};
  const list = await db.project.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
  return (<section className="section"><div className="wrap">
    <h1>Projects</h1>
    <p className="row"><Link href="/admin/projects">All</Link>{Object.entries(STATUS_LABEL).map(([k, v]) => <Link key={k} href={`/admin/projects?status=${k}`}>{v}</Link>)}</p>
    <table><thead><tr><th>Ref</th><th>Title</th><th>Customer</th><th>Category</th><th>Status</th></tr></thead><tbody>
      {list.map((p) => <tr key={p.id}><td><Link href={`/admin/projects/${p.id}`}>{p.ref}</Link></td><td>{p.title}</td><td>{p.contactName}</td><td>{p.category}</td><td><span className="tag">{STATUS_LABEL[p.status]}</span></td></tr>)}
    </tbody></table>
    {list.length === 0 && <p>No projects.</p>}
  </div></section>);
}
