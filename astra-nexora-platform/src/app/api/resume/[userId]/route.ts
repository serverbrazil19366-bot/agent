import { db } from "@/lib/db";
import { readFile } from "@/lib/storage";
import { getUser } from "@/lib/auth";

/** Resume PDF: the owner, an admin, or an employer the person applied to. Never public. */
export async function GET(_: Request, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const u = await getUser();
  if (!u) return new Response("Not found", { status: 404 });
  const profile = await db.jobSeekerProfile.findUnique({ where: { userId }, select: { resumeKey: true } });
  if (!profile?.resumeKey) return new Response("Not found", { status: 404 });
  let ok = u.id === userId || u.roles.includes("ADMIN");
  if (!ok) ok = !!(await db.jobApplication.findFirst({ where: { seekerId: userId, job: { employerId: u.id } }, select: { id: true } }));
  const buf = ok ? readFile(profile.resumeKey) : null;
  if (!buf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": "inline; filename=resume.pdf", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
