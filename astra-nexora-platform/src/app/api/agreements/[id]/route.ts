import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readFile } from "@/lib/storage";

export const dynamic = "force-dynamic";
/** Download a signed agreement PDF. Only the signer or an admin may. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getUser(); if (!u) return new Response("Sign in required", { status: 401 });
  const { id } = await params;
  const ag = await db.agreement.findUnique({ where: { id } });
  if (!ag) return new Response("Not found", { status: 404 });
  let allowed = ag.userId === u.id || u.roles.includes("ADMIN");
  if (!allowed && ag.refType === "ServiceOrder" && ag.refId) allowed = !!(await db.serviceOrder.findFirst({ where: { id: ag.refId, freelancer: { userId: u.id } } }));
  if (!allowed) return new Response("Not found", { status: 404 });
  const buf = readFile(ag.pdfKey); if (!buf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="astra-nexora-${ag.audience}-terms.pdf"`, "cache-control": "private, no-store" } });
}
