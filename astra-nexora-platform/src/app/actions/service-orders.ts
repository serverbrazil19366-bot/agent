"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { audit, notifyAdmins } from "@/lib/audit";
import { priceBreakdown, settleServiceOrder } from "@/lib/service-orders";
import { readPackages } from "@/lib/portfolio";
import { rateLimit } from "@/lib/rate-limit";

const enc = encodeURIComponent;

/** Client confirms a package and the brief. Creates the order and sends them to the payment step. */
export async function orderPackage(fd: FormData) {
  const slug = String(fd.get("slug") || ""); const idx = Number(fd.get("pkg"));
  const back = `/freelancers/${encodeURIComponent(slug)}/hire?pkg=${idx}`;
  const u = await requireUser(back);
  const brief = String(fd.get("brief") || "").trim().slice(0, 2000); const phone = String(fd.get("phone") || "").trim().slice(0, 20);
  if (brief.length < 20) redirect(`${back}&error=${enc("Please describe what you need in at least a couple of sentences.")}`);
  if (!rateLimit(`so:${u.id}`, 8, 60 * 60_000)) redirect(`${back}&error=${enc("Too many orders. Try again later.")}`);
  const f = await db.freelancerProfile.findFirst({ where: { slug, status: "APPROVED" } });
  const k = f ? readPackages(f.packages)[idx] : undefined;
  if (!f || !k || k.price <= 0) redirect("/freelancers");
  if (f.userId === u.id) redirect(`${back}&error=${enc("You cannot hire yourself.")}`);
  const b = await priceBreakdown(k.price);
  const number = "SV-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  const o = await db.serviceOrder.create({ data: { number, clientId: u.id, freelancerId: f.id, title: k.title, priceMinor: b.priceMinor, feeMinor: b.feeMinor, totalMinor: b.totalMinor, brief, clientPhone: phone || null } });
  await audit(u.id, "service.order", "ServiceOrder", o.id);
  await notifyAdmins("New service order waiting for payment", `${number}: ${k.title}`, "/admin/service-orders");
  redirect(`/service-orders?ok=${enc(`Order ${number} created. Complete the payment below so ${f.slug.split("-")[0]} can start.`)}`);
}

/** Freelancer marks the work as delivered with a short note. */
export async function deliverService(fd: FormData) {
  const u = await requireRole("FREELANCER", "/freelancer");
  const id = String(fd.get("id")); const note = String(fd.get("note") || "").trim().slice(0, 2000);
  const o = await db.serviceOrder.findFirst({ where: { id, status: "PAID", freelancer: { userId: u.id } } });
  if (!o) redirect("/freelancer?error=" + enc("Order not found."));
  if (note.length < 5) redirect("/freelancer?error=" + enc("Add a short delivery note for your client."));
  await db.serviceOrder.update({ where: { id }, data: { status: "DELIVERED", deliveryNote: note, deliveredAt: new Date() } });
  await db.notification.create({ data: { userId: o.clientId, title: "Work delivered", body: `${o.number}: please review and confirm.`, href: "/service-orders" } });
  redirect("/freelancer?ok=" + enc("Delivered. We told your client to review it."));
}

/** Client confirms the work is done. This releases the freelancer's earnings for payout. */
export async function confirmService(fd: FormData) {
  const u = await requireUser("/service-orders");
  const id = String(fd.get("id"));
  const o = await db.serviceOrder.findFirst({ where: { id, clientId: u.id, status: "DELIVERED" }, include: { freelancer: true } });
  if (!o) redirect("/service-orders?error=" + enc("Order not found."));
  await db.serviceOrder.update({ where: { id }, data: { status: "COMPLETED", completedAt: new Date() } });
  await db.notification.create({ data: { userId: o.freelancer.userId, title: "Client confirmed the work", body: `${o.number}: Rs ${o.priceMinor / 100} is now ready for payout.`, href: "/freelancer#earnings" } });
  await notifyAdmins("Service order completed", `${o.number}: payout due to the freelancer`, "/admin/payouts");
  redirect("/service-orders?ok=" + enc("Thank you. The freelancer will be paid. You can leave a review on their page."));
}

/** Admin confirms a manual (UPI/bank) payment. Online payments settle automatically. */
export async function adminServicePaid(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/service-orders");
  const id = String(fd.get("id"));
  await settleServiceOrder(id);
  await audit(a.id, "service.paid", "ServiceOrder", id);
  redirect("/admin/service-orders?ok=" + enc("Marked paid. The freelancer has been told."));
}
