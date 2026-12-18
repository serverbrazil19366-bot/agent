"use server";
import { reviewSubmission } from "@/lib/ai-review";
import { headers } from "next/headers";
import { signAgreement } from "@/lib/agreements";
import { TERMS_VERSION } from "@/lib/terms";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { saveFile, IMAGE_TYPES, FILE_EXT } from "@/lib/storage";
import { slugify } from "@/lib/validators";
import { audit, notifyAdmins } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { MARKET_CATS, STORE_CATS } from "@/lib/catalog";

const enc = (s: string) => encodeURIComponent(s);

export async function applySeller(fd: FormData) {
  const u = await requireUser("/sell");
  const storeName = String(fd.get("storeName") || "").trim(); const about = String(fd.get("about") || "").trim();
  if (storeName.length < 3 || storeName.length > 80) redirect("/sell?error=" + enc("Store name must be 3 to 80 characters."));
  if (about.length < 30) redirect("/sell?error=" + enc("Tell us a little more about what you sell (30+ characters)."));
  if (fd.get("consent") !== "on") redirect("/sell?error=" + enc("Please accept the seller terms (draft, pending legal review)."));
  const signedName = String(fd.get("signedName") || "").trim().slice(0, 80);
  if (signedName.length < 3) redirect("/sell?error=" + enc("Please type your full name as your signature."));
  if (!(await db.agreement.findFirst({ where: { userId: u.id, audience: "seller", termsVersion: TERMS_VERSION } })))
    await signAgreement({ userId: u.id, audience: "seller", signedName, ip: (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local", refType: "SellerProfile", refId: u.id, extra: [{ label: "Role", value: "Product seller" }, { label: "Store", value: storeName }] });
  const existing = await db.sellerProfile.findUnique({ where: { userId: u.id } });
  if (existing) { await db.sellerProfile.update({ where: { id: existing.id }, data: { storeName, about } }); redirect("/seller?ok=" + enc("Store details updated")); }
  let slug = slugify(storeName); let n = 1;
  while (await db.sellerProfile.findUnique({ where: { storeSlug: slug } })) slug = `${slugify(storeName)}-${++n}`;
  await db.sellerProfile.create({ data: { userId: u.id, storeName, storeSlug: slug, about } });
  await db.userRole.upsert({ where: { userId_role: { userId: u.id, role: "SELLER" } }, update: {}, create: { userId: u.id, role: "SELLER" } });
  await audit(u.id, "seller.apply", "SellerProfile", slug);
  await notifyAdmins("New seller application", storeName, "/admin/sellers");
  redirect("/seller?ok=" + enc("Application received. You can add products now; they go live after admin review."));
}

const productSchema = z.object({
  title: z.string().trim().min(4).max(120), summary: z.string().trim().min(10).max(200),
  description: z.string().trim().min(40).max(5000), section: z.enum(["marketplace", "store"]),
  categoryName: z.string().trim().max(60), link: z.string().trim().max(300).optional().or(z.literal("")),
  price: z.coerce.number().min(0).max(1000000),
});

export async function createProduct(fd: FormData) {
  const u = await requireRole("SELLER", "/seller");
  const seller = await db.sellerProfile.findUnique({ where: { userId: u.id } });
  if (!seller || seller.status === "REJECTED" || seller.status === "SUSPENDED") redirect("/seller?error=" + enc("Your seller account cannot add products."));
  if (!rateLimit(`prod:${u.id}`, 20, 60 * 60_000)) redirect("/seller/products/new?error=" + enc("Too many uploads. Try later."));
  const parsed = productSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/seller/products/new?error=" + enc(parsed.error.issues[0].message));
  const d = parsed.data;
  if (d.link && !/^https?:\/\//i.test(d.link)) redirect("/seller/products/new?error=" + enc("Link must start with http:// or https://"));
  if (!(d.section === "marketplace" ? MARKET_CATS : STORE_CATS).includes(d.categoryName)) redirect("/seller/products/new?error=" + enc("Choose a category."));
  const img = fd.get("image") as File | null; const file = fd.get("file") as File | null;
  let imageKey: string | null = null;
  if (img && img.size > 0) {
    const ext = IMAGE_TYPES[img.type];
    if (!ext || img.size > 3 * 1024 * 1024) redirect("/seller/products/new?error=" + enc("Image must be PNG, JPG or WebP, up to 3 MB."));
    imageKey = saveFile(Buffer.from(await img.arrayBuffer()), ext);
  }
  let fileInfo: { key: string; name: string; size: number } | null = null;
  if (file && file.size > 0) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!FILE_EXT.includes(ext) || file.size > 25 * 1024 * 1024) redirect("/seller/products/new?error=" + enc("File type not allowed or larger than 25 MB."));
    fileInfo = { key: saveFile(Buffer.from(await file.arrayBuffer()), ext), name: file.name.slice(0, 120), size: file.size };
  }
  if (d.section === "store" && !fileInfo) redirect("/seller/products/new?error=" + enc("Store resources need a file to download."));
  if (d.section === "marketplace" && !d.link) redirect("/seller/products/new?error=" + enc("Marketplace listings need a product link."));
  let slug = slugify(d.title); let n = 1;
  while (await db.product.findUnique({ where: { slug } })) slug = `${slugify(d.title)}-${++n}`;
  const ai = await reviewSubmission("product listing", `Title: ${d.title}\nSummary: ${d.summary}\nDescription: ${d.description}\nSection: ${d.section}\nCategory: ${d.categoryName}\nLink: ${d.link || "none"}\nPrice: Rs ${d.price}`);
  await db.product.create({
    data: {
      aiVerdict: ai?.verdict ?? null, aiNote: ai?.note ?? null,
      sellerId: seller.id, title: d.title, slug, summary: d.summary, description: d.description, section: d.section,
      categoryName: d.categoryName, link: d.link || null, priceMinor: Math.round(d.price * 100), status: "PENDING_REVIEW",
      images: imageKey ? { create: { storageKey: imageKey, alt: d.title } } : undefined,
      files: fileInfo ? { create: { storageKey: fileInfo.key, fileName: fileInfo.name, sizeBytes: fileInfo.size } } : undefined,
    },
  });
  await audit(u.id, "product.create", "Product", slug);
  await notifyAdmins("Product waiting for review", d.title, "/admin/products");
  redirect("/seller?ok=" + enc("Submitted. We review it by hand and you will get a bell notification when it is live or needs changes."));
}

export async function adminReviewSeller(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/sellers");
  const id = String(fd.get("id")); const d = String(fd.get("decision"));
  const status = ({ approve: "APPROVED", reject: "REJECTED", suspend: "SUSPENDED" } as const)[d as "approve"];
  if (!status) redirect("/admin/sellers");
  const sp = await db.sellerProfile.update({ where: { id }, data: { status } });
  await db.notification.create({ data: { userId: sp.userId, title: status === "APPROVED" ? "Your seller account is approved" : `Seller account ${String(status).toLowerCase()}`, body: status === "APPROVED" ? "You can now add products and they can go live after review." : "Contact us if you think this is a mistake.", href: "/seller" } });
  await audit(a.id, `seller.${d}`, "SellerProfile", id);
  redirect("/admin/sellers?ok=" + enc("Updated"));
}

export async function adminReviewProduct(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/products");
  const id = String(fd.get("id")); const d = String(fd.get("decision")); const note = String(fd.get("note") || "").slice(0, 500);
  const p = await db.product.findUnique({ where: { id }, include: { seller: true } });
  if (!p) redirect("/admin/products");
  if (d === "publish") {
    if (p.seller.status !== "APPROVED") redirect("/admin/products?error=" + enc("Approve the seller first."));
    await db.product.update({ where: { id }, data: { status: "PUBLISHED", rejectionNote: null } });
  } else if (d === "reject") await db.product.update({ where: { id }, data: { status: "REJECTED", rejectionNote: note || "Does not meet listing guidelines." } });
  else if (d === "archive") await db.product.update({ where: { id }, data: { status: "ARCHIVED" } });
  await db.notification.create({ data: { userId: p.seller.userId, title: `Product ${d === "publish" ? "published" : d}`, body: p.title, href: "/seller" } });
  await audit(a.id, `product.${d}`, "Product", id);
  redirect("/admin/products?ok=" + enc("Updated"));
}

// Admin-only: creates a clearly named Rs 1 product owned by a dormant test seller,
// so the admin can buy it and check the payment flow. Archive it after testing.
export async function adminCreateTestProduct() {
  const a = await requireRole("ADMIN", "/admin/products");
  const { randomBytes } = await import("crypto");
  const email = "payment-test-seller@astranexora.invalid";
  let user = await db.user.findUnique({ where: { email } });
  if (!user) user = await db.user.create({ data: { email, name: "Payment Test Seller", passwordHash: "!disabled-" + randomBytes(24).toString("hex") } });
  let seller = await db.sellerProfile.findUnique({ where: { userId: user.id } });
  if (!seller) seller = await db.sellerProfile.create({ data: { userId: user.id, storeName: "Payment Test", storeSlug: "payment-test-" + randomBytes(3).toString("hex"), status: "APPROVED" } });
  let slug = "payment-test-rs-1"; let n = 1;
  while (await db.product.findUnique({ where: { slug } })) slug = `payment-test-rs-1-${++n}`;
  await db.product.create({ data: { sellerId: seller.id, title: "Payment test (Rs 1)", slug, summary: "Internal test listing to check the checkout. Not a real product.", description: "Internal test listing to check the checkout. Not a real product. It will be removed after testing.", section: "marketplace", categoryName: "Other", link: "https://astranexora.in", priceMinor: 100, status: "PUBLISHED" } });
  await audit(a.id, "product.test-create", "Product", slug);
  redirect("/admin/products?ok=" + enc("Rs 1 test product created. Buy it from /p/" + slug + " with your admin account, then Archive it here."));
}

const STORE_PRICE_RS = 49; // keep in step with PRICE in astra-nexora-new/data_store.py

// Admin-only, safe to click twice: lists the 13 Astra Nexora templates in the Digital Store at the set price.
// The files come from private-store/ (not publicly downloadable) and are copied into the protected file storage.
export async function adminImportStoreTemplates() {
  const a = await requireRole("ADMIN", "/admin/products");
  const fs = await import("fs"); const path = await import("path"); const { randomBytes } = await import("crypto");
  const dir = path.join(process.cwd(), "private-store");
  let cat: { slug: string; name: string; plain: string; catname: string; fmt: string }[] = [];
  try { cat = JSON.parse(fs.readFileSync(path.join(dir, "catalog.json"), "utf8")); } catch { redirect("/admin/products?error=" + enc("Template catalogue not found on the server.")); }
  const email = "store@astranexora.invalid";
  let user = await db.user.findUnique({ where: { email } });
  if (!user) user = await db.user.create({ data: { email, name: "Astra Nexora", passwordHash: "!disabled-" + randomBytes(24).toString("hex") } });
  let seller = await db.sellerProfile.findUnique({ where: { userId: user.id } });
  if (!seller) seller = await db.sellerProfile.create({ data: { userId: user.id, storeName: "Astra Nexora", storeSlug: "astra-nexora-store", status: "APPROVED" } });
  let added = 0;
  for (const r of cat) {
    const slug = "template-" + r.slug;
    if (await db.product.findUnique({ where: { slug } })) continue;
    let buf: Buffer; try { buf = fs.readFileSync(path.join(dir, `${r.slug}.${r.fmt}`)); } catch { continue; }
    const key = saveFile(buf, r.fmt);
    await db.product.create({ data: { sellerId: seller.id, title: r.name, slug, summary: r.plain, description: r.plain + "\n\nInstant download after payment. A one-time purchase for your own business use.", section: "store", categoryName: r.catname, priceMinor: STORE_PRICE_RS * 100, status: "PUBLISHED",
      files: { create: { storageKey: key, fileName: `${r.slug}.${r.fmt}`, sizeBytes: buf.length } } } });
    added++;
  }
  await audit(a.id, "store.import", "Product", String(added));
  redirect("/admin/products?ok=" + enc(`${added} templates listed at Rs ${STORE_PRICE_RS}.`));
}
