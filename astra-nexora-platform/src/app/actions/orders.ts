"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getSetting } from "@/lib/settings";

const enc = (s: string) => encodeURIComponent(s);

/** Manual order: buyer places the order, pays the seller or us directly, admin confirms, download unlocks. */
export async function placeOrder(fd: FormData) {
  const id = String(fd.get("productId") || "");
  const u = await requireUser("/orders");
  const p = await db.product.findFirst({ where: { id, status: "PUBLISHED" }, include: { seller: true } });
  if (!p || p.priceMinor <= 0) redirect("/browse");
  if (p.seller.userId === u.id) redirect(`/p/${p.slug}`);
  const open = await db.order.findFirst({ where: { userId: u.id, status: { in: ["PENDING_PAYMENT", "PAID"] }, items: { some: { productId: p.id } } } });
  if (open) redirect("/orders?ok=" + enc("You already have an order for this item."));
  const pct = await getSetting("commission.marketplace_pct");
  const number = "AN-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  await db.order.create({ data: { number, userId: u.id, totalMinor: p.priceMinor, items: { create: { productId: p.id, titleSnapshot: p.title, priceMinor: p.priceMinor, commissionMinor: Math.round(p.priceMinor * pct / 100), sellerId: p.sellerId } } } });
  await audit(u.id, "order.place", "Order", number);
  const admins = await db.user.findMany({ where: { roles: { some: { role: "ADMIN" } } }, select: { id: true } });
  for (const a of admins) await db.notification.create({ data: { userId: a.id, title: "New order waiting for payment", body: `${number}: ${p.title}`, href: "/admin/orders" } });
  redirect("/orders?ok=" + enc(`Order ${number} placed. Follow the payment steps below and we will unlock your download once payment is confirmed.`));
}

export async function adminOrder(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/orders");
  const id = String(fd.get("id") || ""); const d = String(fd.get("decision") || "");
  const o = await db.order.findUnique({ where: { id }, include: { items: { include: { product: { include: { seller: true } } } } } });
  if (!o) redirect("/admin/orders?error=" + enc("Order not found"));
  if (d === "paid" && o.status === "PENDING_PAYMENT") {
    await db.order.update({ where: { id }, data: { status: "PAID" } });
    await db.notification.create({ data: { userId: o.userId, title: "Payment confirmed", body: `${o.number} is paid. Your download is ready.`, href: "/orders" } });
    for (const it of o.items) await db.notification.create({ data: { userId: it.product.seller.userId, title: "You made a sale", body: `${it.titleSnapshot} (${o.number})`, href: "/seller/sales" } });
  } else if (d === "cancel" && o.status === "PENDING_PAYMENT") {
    await db.order.update({ where: { id }, data: { status: "CANCELLED" } });
    await db.notification.create({ data: { userId: o.userId, title: "Order cancelled", body: o.number, href: "/orders" } });
  } else redirect("/admin/orders?error=" + enc("Nothing to change"));
  await audit(a.id, "order." + d, "Order", o.number);
  redirect("/admin/orders?ok=" + enc(`${o.number} updated`));
}
