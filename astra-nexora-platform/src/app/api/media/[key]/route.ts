import { db } from "@/lib/db";
import { readFile } from "@/lib/storage";

const TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };
/** Public cover images only, and only for published products. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const img = await db.productImage.findFirst({ where: { storageKey: key, product: { status: "PUBLISHED" } } });
  const buf = img ? readFile(key) : null;
  if (!buf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": TYPES[key.split(".").pop()!] ?? "application/octet-stream", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } });
}
