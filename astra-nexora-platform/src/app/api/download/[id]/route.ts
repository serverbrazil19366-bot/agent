import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { readFile } from "@/lib/storage";
import { audit } from "@/lib/audit";

/** Signed-in users only. Free published products only; paid downloads will go through order checks in the payment phase. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getUser();
  if (!u) return new Response("Sign in required", { status: 401 });
  const f = await db.digitalFile.findUnique({ where: { id: (await params).id }, include: { product: true } });
  if (!f || f.product.status !== "PUBLISHED") return new Response("Not found", { status: 404 });
  if (f.product.priceMinor > 0 && !u.roles.includes("ADMIN")) {
    const bought = await db.orderItem.findFirst({ where: { productId: f.productId, order: { userId: u.id, status: "PAID" } } });
    if (!bought) return new Response("Purchase required", { status: 403 });
  }
  const buf = readFile(f.storageKey);
  if (!buf) return new Response("Not found", { status: 404 });
  await audit(u.id, "download", "DigitalFile", f.id);
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${f.fileName.replace(/[^\w.\- ]/g, "_")}"`, "X-Content-Type-Options": "nosniff" } });
}
