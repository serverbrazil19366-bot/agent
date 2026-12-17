"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getSetting } from "@/lib/settings";

const enc = encodeURIComponent;

export async function addToCart(fd: FormData) {
  const id = String(fd.get("productId") || "");
  const u = await requireUser("/cart");
  const p = await db.product.findFirst({ where: { id, status: "PUBLISHED" }, include: { seller: true } });
  if (!p || p.priceMinor <= 0) redirect("/browse");
  if (p.seller.userId === u.id) redirect(`/p/${p.slug}?error=` + enc("You cannot buy your own listing."));
  const owned = await db.order.findFirst({ where: { userId: u.id, status: { in: ["PENDING_PAYMENT", "PAID"] }, items: { some: { productId: p.id } } } });
  if (owned) redirect("/orders?ok=" + enc("You already have an order for this item."));
  await db.cartItem.upsert({ where: { userId_productId: { userId: u.id, productId: p.id } }, update: {}, create: { userId: u.id, productId: p.id } });
  redirect("/cart?ok=" + enc("Added to your cart."));
}

export async function removeFromCart(fd: FormData) {
  const u = await requireUser("/cart");
  await db.cartItem.deleteMany({ where: { userId: u.id, productId: String(fd.get("productId") || "") } });
  redirect("/cart");
}

/** One order for everything in the cart. Payment then works exactly like a single order (Razorpay or manual UPI). */
export async function checkoutCart() {
  const u = await requireUser("/cart");
  const rows = await db.cartItem.findMany({ where: { userId: u.id }, include: { product: { include: { seller: true } } } });
  const ok = rows.map((r) => r.product).filter((p) => p.status === "PUBLISHED" && p.priceMinor > 0 && p.seller.userId !== u.id);
  if (!ok.length) redirect("/cart?error=" + enc("Your cart has nothing to buy."));
  const taken = await db.order.findMany({ where: { userId: u.id, status: { in: ["PENDING_PAYMENT", "PAID"] } }, select: { items: { select: { productId: true } } } });
  const have = new Set(taken.flatMap((o) => o.items.map((i) => i.productId)));
  const items = ok.filter((p) => !have.has(p.id));
  if (!items.length) { await db.cartItem.deleteMany({ where: { userId: u.id } }); redirect("/orders?ok=" + enc("You already have orders for these items.")); }
  const pct = await getSetting("commission.marketplace_pct");
  const number = "AN-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  await db.order.create({ data: { number, userId: u.id, totalMinor: items.reduce((s, p) => s + p.priceMinor, 0),
    items: { create: items.map((p) => ({ productId: p.id, titleSnapshot: p.title, priceMinor: p.priceMinor, commissionMinor: Math.round(p.priceMinor * pct / 100), sellerId: p.sellerId })) } } });
  await db.cartItem.deleteMany({ where: { userId: u.id } });
  await audit(u.id, "order.place", "Order", number);
  const admins = await db.user.findMany({ where: { roles: { some: { role: "ADMIN" } } }, select: { id: true } });
  for (const a of admins) await db.notification.create({ data: { userId: a.id, title: "New order waiting for payment", body: `${number}: ${items.length} item(s)`, href: "/admin/orders" } });
  redirect("/orders?ok=" + enc(`Order ${number} placed. Pay below and your downloads unlock once payment is confirmed.`));
}
