"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { saveFile, IMAGE_TYPES, FILE_EXT } from "@/lib/storage";
import { slugify } from "@/lib/validators";
import { audit } from "@/lib/audit";
import { MARKET_CATS, STORE_CATS } from "@/lib/catalog";
import { draftListing } from "@/lib/ai";

const enc = (s: string) => encodeURIComponent(s);

async function ownStore(userId: string) {
  let s = await db.sellerProfile.findUnique({ where: { userId } });
  if (!s) {
    s = await db.sellerProfile.create({ data: { userId, storeName: "Astra Nexora", storeSlug: "astra-nexora", about: "Listings added by the Astra Nexora team.", status: "APPROVED" } });
    await db.userRole.upsert({ where: { userId_role: { userId, role: "SELLER" } }, update: {}, create: { userId, role: "SELLER" } });
  }
  return s;
}

/** Admin pastes rough notes, optionally attaches a file or image. AI drafts the text; the product is saved unpublished for a human to check. */
export async function adminQuickAdd(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/add");
  const notes = String(fd.get("notes") || "").trim(); const section = fd.get("section") === "store" ? "store" : "marketplace";
  const link = String(fd.get("link") || "").trim(); const price = Math.max(0, Number(fd.get("price") || 0));
  if (notes.length < 15) redirect("/admin/add?error=" + enc("Write a few lines about the item (15+ characters)."));
  if (link && !/^https?:\/\//i.test(link)) redirect("/admin/add?error=" + enc("Link must start with http:// or https://"));
  const file = fd.get("file") as File | null, img = fd.get("image") as File | null;
  let fileInfo: { key: string; name: string; size: number } | null = null, imageKey: string | null = null;
  if (file && file.size > 0) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!FILE_EXT.includes(ext) || file.size > 25 * 1024 * 1024) redirect("/admin/add?error=" + enc("File type not allowed or larger than 25 MB."));
    fileInfo = { key: saveFile(Buffer.from(await file.arrayBuffer()), ext), name: file.name.slice(0, 120), size: file.size };
  }
  if (img && img.size > 0) {
    const ext = IMAGE_TYPES[img.type]; if (!ext || img.size > 3 * 1024 * 1024) redirect("/admin/add?error=" + enc("Image must be PNG, JPG or WebP, up to 3 MB."));
    imageKey = saveFile(Buffer.from(await img.arrayBuffer()), ext);
  }
  if (section === "store" && !fileInfo) redirect("/admin/add?error=" + enc("Store resources need a file."));
  if (section === "marketplace" && !link) redirect("/admin/add?error=" + enc("Marketplace items need a product link."));
  const ai = await draftListing(notes, section, fileInfo?.name || link);
  const cats = section === "marketplace" ? MARKET_CATS : STORE_CATS;
  const first = notes.split(/\n/)[0].slice(0, 70);
  const d = ai || { title: first.length >= 4 ? first : "New listing", summary: notes.slice(0, 180), description: notes.length >= 40 ? notes.slice(0, 5000) : notes + " ".repeat(40 - notes.length) + "(add details)", categoryName: cats[0] };
  const store = await ownStore(a.id);
  let slug = slugify(d.title) || "listing"; let n = 1;
  while (await db.product.findUnique({ where: { slug } })) slug = `${slugify(d.title)}-${++n}`;
  const p = await db.product.create({ data: { sellerId: store.id, title: d.title, slug, summary: d.summary, description: d.description, section, categoryName: d.categoryName, link: link || null, priceMinor: Math.round(price * 100), status: "PENDING_REVIEW",
    images: imageKey ? { create: { storageKey: imageKey, alt: d.title } } : undefined, files: fileInfo ? { create: { storageKey: fileInfo.key, fileName: fileInfo.name, sizeBytes: fileInfo.size } } : undefined } });
  await audit(a.id, ai ? "product.ai_draft" : "product.quick_add", "Product", slug);
  redirect(`/admin/products/${p.id}?ok=` + enc(ai ? "AI wrote a draft. Read it, fix anything wrong, then publish." : "Saved. AI key is not set, so the text is just your notes. Edit it, then publish."));
}

export async function adminEditProduct(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/products");
  const id = String(fd.get("id")); const p = await db.product.findUnique({ where: { id } }); if (!p) redirect("/admin/products");
  const title = String(fd.get("title") || "").trim(), summary = String(fd.get("summary") || "").trim(), description = String(fd.get("description") || "").trim();
  const categoryName = String(fd.get("categoryName") || "").trim(), price = Math.max(0, Number(fd.get("price") || 0)), link = String(fd.get("link") || "").trim();
  if (title.length < 4 || summary.length < 10 || description.length < 40) redirect(`/admin/products/${id}?error=` + enc("Title 4+, summary 10+, description 40+ characters."));
  if (link && !/^https?:\/\//i.test(link)) redirect(`/admin/products/${id}?error=` + enc("Link must start with http:// or https://"));
  const publish = fd.get("publish") === "1";
  await db.product.update({ where: { id }, data: { title, summary, description, categoryName, link: link || null, priceMinor: Math.round(price * 100), ...(publish ? { status: "PUBLISHED" } : {}) } });
  await audit(a.id, publish ? "product.publish" : "product.edit", "Product", p.slug);
  redirect(publish ? "/admin/products?ok=" + enc("Published") : `/admin/products/${id}?ok=` + enc("Saved"));
}
