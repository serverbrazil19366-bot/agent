import { db } from "@/lib/db";
import { readFile } from "@/lib/storage";
import { getUser } from "@/lib/auth";

const TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };
/** Freelancer photo, cover and project images. Public for approved profiles; owners and admins can see their own while pending. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const match = { OR: [{ photoKey: key }, { coverKey: key }, { portfolio: { some: { imageKey: key } } }] };
  let ok = await db.freelancerProfile.findFirst({ where: { status: "APPROVED", ...match }, select: { id: true } });
  if (!ok) {
    const u = await getUser();
    if (u) ok = await db.freelancerProfile.findFirst({ where: { ...match, ...(u.roles.includes("ADMIN") ? {} : { userId: u.id }) }, select: { id: true } });
  }
  const buf = ok ? readFile(key) : null;
  if (!buf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": TYPES[key.split(".").pop()!] ?? "application/octet-stream", "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
