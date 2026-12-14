"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { audit, notifyAdmins, notifyUser } from "@/lib/audit";
import { priceBreakdown, settleServiceOrder } from "@/lib/service-orders";
import { readPackages } from "@/lib/portfolio";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";
import { signAgreement } from "@/lib/agreements";
import { readFile } from "@/lib/storage";
import { sendEmail } from "@/lib/email";
import { TERMS_VERSION } from "@/lib/terms";

const enc = encodeURIComponent;

/** Client confirms a package and the brief. Creates the order and sends them to the payment step. */
export async function orderPackage(fd: FormData) {
  const slug = String(fd.get("slug") || ""); const idx = Number(fd.get("pkg"));
  const back = `/freelancers/${encodeURIComponent(slug)}/hire?pkg=${idx}`;
  const u = await requireUser(back);
  const brief = String(fd.get("brief") || "").trim().slice(0, 2000); const phone = String(fd.get("phone") || "").trim().slice(0, 20);
  if (brief.length < 20) redirect(`${back}&error=${enc("Please describe what you need in at least a couple of sentences.")}`);
  const signedName = String(fd.get("signedName") || "").trim().slice(0, 80);
  if (fd.get("agree") !== "on" || signedName.length < 3) redirect(`${back}&error=${enc("Please accept the terms and type your full name as your signature.")}`);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`so:${u.id}`, 8, 60 * 60_000)) redirect(`${back}&error=${enc("Too many orders. Try again later.")}`);
  const f = await db.freelancerProfile.findFirst({ where: { slug, status: "APPROVED" } });
  const k = f ? readPackages(f.packages)[idx] : undefined;
  if (!f || !k || k.price <= 0) redirect("/freelancers");
  if (f.userId === u.id) redirect(`${back}&error=${enc("You cannot hire yourself.")}`);
  const b = await priceBreakdown(k.price);
  const number = "SV-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  const o = await db.serviceOrder.create({ data: { number, clientId: u.id, freelancerId: f.id, title: k.title, priceMinor: b.priceMinor, feeMinor: b.feeMinor, totalMinor: b.totalMinor, brief, clientPhone: phone || null, signedName, agreedAt: new Date(), agreedIp: ip, termsVersion: TERMS_VERSION } });
  await signAgreement({ userId: u.id, audience: "client", signedName, ip, refType: "ServiceOrder", refId: o.id, extra: [{ label: "Order", value: number }, { label: "Service", value: k.title }, { label: "Freelancer price", value: `Rs ${b.priceMinor / 100}` }, { label: "Service fee", value: `Rs ${b.feeMinor / 100}` }, { label: "Client pays", value: `Rs ${b.totalMinor / 100}` }, { label: "Brief", value: brief }] });
  await audit(u.id, "service.order", "ServiceOrder", o.id);
  await notifyAdmins("New service order waiting for payment", `${number}: ${k.title}`, "/admin/service-orders");
  redirect(`/service-orders?ok=${enc(`Order ${number} created. Complete the payment below so ${f.slug.split("-")[0]} can start.`)}`);
}

/** Freelancer marks the work as delivered with a short note. */
export async function deliverService(fd: FormData) {
  const u = await requireRole("FREELANCER", "/freelancer");
  const id = String(fd.get("id")); const note = String(fd.get("note") || "").trim().slice(0, 2000);
  const o = await db.serviceOrder.findFirst({ where: { id, status: { in: ["ACCEPTED", "REVISION"] }, freelancer: { userId: u.id } } });
  if (!o) redirect("/freelancer?error=" + enc("Order not found. Accept the job first."));
  if (note.length < 5) redirect("/freelancer?error=" + enc("Add a short delivery note for your client."));
  await db.serviceOrder.update({ where: { id }, data: { status: "DELIVERED", deliveryNote: note, deliveredAt: new Date() } });
  await notifyUser(o.clientId, "Work delivered", `${o.number}: please review and confirm.`, "/service-orders");
  await notifyAdmins("Work delivered", `${o.number} was delivered and is waiting for the client`, "/admin/service-orders");
  redirect("/freelancer?ok=" + enc("Delivered. We told your client to review it."));
}

/** Freelancer accepts a paid job. Client contact details open up and the client and admins are told. */
export async function acceptService(fd: FormData) {
  const u = await requireRole("FREELANCER", "/freelancer");
  const id = String(fd.get("id"));
  const o = await db.serviceOrder.findFirst({ where: { id, status: "PAID", freelancer: { userId: u.id } }, include: { freelancer: { include: { user: { select: { name: true } } } } } });
  if (!o) redirect("/freelancer?error=" + enc("Job not found."));
  await db.serviceOrder.update({ where: { id }, data: { status: "ACCEPTED", acceptedAt: new Date() } });
  await notifyUser(o.clientId, "Your freelancer accepted the job", `${o.freelancer.user.name} accepted ${o.number} and is starting work.`, "/service-orders");
  const ag = await db.agreement.findFirst({ where: { refType: "ServiceOrder", refId: id } });
  const pdf = ag ? readFile(ag.pdfKey) : null;
  const fu = await db.user.findUnique({ where: { id: u.id }, select: { email: true } });
  if (pdf && fu) await sendEmail(fu.email, `Signed agreement for ${o.number}`, "The client signed these terms when ordering. Your copy is attached.", [{ filename: `${o.number}-agreement.pdf`, content: pdf }]).catch(() => {});
  await notifyAdmins("Freelancer accepted a job", `${o.number}: ${o.freelancer.user.name} took "${o.title}"`, "/admin/service-orders");
  redirect("/freelancer?ok=" + enc("Job accepted. Client details are now visible below. Deliver on time."));
}

/** Freelancer cannot take the job. The client is refunded by the admin. */
export async function declineService(fd: FormData) {
  const u = await requireRole("FREELANCER", "/freelancer");
  const id = String(fd.get("id"));
  const o = await db.serviceOrder.findFirst({ where: { id, status: "PAID", freelancer: { userId: u.id } } });
  if (!o) redirect("/freelancer?error=" + enc("Job not found."));
  await db.serviceOrder.update({ where: { id }, data: { status: "CANCELLED" } });
  await notifyUser(o.clientId, "The freelancer could not take the job", `${o.number}: your payment will be refunded in full.`, "/service-orders");
  await notifyAdmins("Job declined: refund the client", `${o.number} needs a refund`, "/admin/service-orders");
  redirect("/freelancer?ok=" + enc("Job declined. The client will be refunded."));
}

/** Client says the delivery does not match the brief. Payment stays held. */
export async function requestChanges(fd: FormData) {
  const u = await requireUser("/service-orders");
  const id = String(fd.get("id")); const note = String(fd.get("note") || "").trim().slice(0, 2000);
  const o = await db.serviceOrder.findFirst({ where: { id, clientId: u.id, status: "DELIVERED" }, include: { freelancer: true } });
  if (!o) redirect("/service-orders?error=" + enc("Order not found."));
  if (note.length < 10) redirect("/service-orders?error=" + enc("Please explain what needs to change."));
  await db.serviceOrder.update({ where: { id }, data: { status: "REVISION", revisionNote: note, revisionCount: { increment: 1 } } });
  await notifyUser(o.freelancer.userId, "Client asked for changes", `${o.number}: ${note.slice(0, 120)}`, "/freelancer#jobs");
  await notifyAdmins("Client asked for changes", `${o.number} (revision ${o.revisionCount + 1})`, "/admin/service-orders");
  redirect("/service-orders?ok=" + enc("Sent. Your payment stays held until you are happy."));
}

/** Admin refunds the client (done in the payment provider or by UPI). Money never goes to the freelancer. */
export async function adminRefundService(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/service-orders");
  const id = String(fd.get("id")); const note = String(fd.get("note") || "").trim().slice(0, 300);
  const o = await db.serviceOrder.findFirst({ where: { id, status: { in: ["PAID", "ACCEPTED", "DELIVERED", "REVISION", "CANCELLED"] } } });
  if (!o) redirect("/admin/service-orders?error=" + enc("This order cannot be refunded."));
  await db.serviceOrder.update({ where: { id }, data: { status: "REFUNDED", refundedAt: new Date(), refundNote: note || null } });
  await notifyUser(o.clientId, "Refund recorded", `${o.number}: Rs ${o.totalMinor / 100} is being refunded to you.`, "/service-orders");
  await audit(a.id, "service.refund", "ServiceOrder", id);
  redirect("/admin/service-orders?ok=" + enc("Marked refunded. Remember to send the money back from Razorpay or UPI."));
}

/** Client confirms the work is done. This releases the freelancer's earnings for payout. */
export async function confirmService(fd: FormData) {
  const u = await requireUser("/service-orders");
  const id = String(fd.get("id"));
  const o = await db.serviceOrder.findFirst({ where: { id, clientId: u.id, status: "DELIVERED" }, include: { freelancer: true } });
  if (!o) redirect("/service-orders?error=" + enc("Order not found."));
  await db.serviceOrder.update({ where: { id }, data: { status: "COMPLETED", completedAt: new Date() } });
  await notifyUser(o.freelancer.userId, "Client confirmed the work", `${o.number}: Rs ${o.priceMinor / 100} is now ready for payout.`, "/freelancer#earnings");
  await notifyUser(o.clientId, "How did it go?", `${o.number} is complete. A short review helps other clients and the freelancer.`, `/freelancers/${o.freelancer.slug}#reviews-form`);
  await notifyAdmins("Client approved the work", `${o.number}: payout due to the freelancer`, "/admin/payouts");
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
