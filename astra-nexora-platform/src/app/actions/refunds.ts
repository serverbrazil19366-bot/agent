"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { audit, notifyAdmins, notifyUser } from "@/lib/audit";

const enc = encodeURIComponent;
/** Buyer asks for a refund on a paid product order, within 7 days of payment. */
export async function requestRefund(fd: FormData) {
  const u = await requireUser("/orders");
  const id = String(fd.get("orderId")); const reason = String(fd.get("reason") || "").trim().slice(0, 1000);
  const o = await db.order.findFirst({ where: { id, userId: u.id, status: "PAID" }, include: { refunds: true } });
  if (!o) redirect("/orders?error=" + enc("Order not found."));
  if (reason.length < 15) redirect("/orders?error=" + enc("Please explain what went wrong, in a sentence or two."));
  if (o.refunds.some((r) => r.status === "PENDING")) redirect("/orders?error=" + enc("You already have a refund request open for this order."));
  const age = (Date.now() - (o.paidAt ?? o.createdAt).getTime()) / 86400_000;
  if (age > 7) redirect("/orders?error=" + enc("Refund requests must be made within 7 days of payment. Contact us if something is seriously wrong."));
  await db.refundRequest.create({ data: { orderId: id, userId: u.id, reason } });
  await notifyAdmins("Refund requested", `${o.number}: ${reason.slice(0, 100)}`, "/admin/refunds");
  redirect("/orders?ok=" + enc("Refund request sent. We will reply within two working days."));
}

/** Admin decides. Approving marks the order refunded (download closes, seller earnings drop). Send the money back from Razorpay or UPI. */
export async function decideRefund(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/refunds");
  const id = String(fd.get("id")); const approve = fd.get("decision") === "approve"; const note = String(fd.get("note") || "").trim().slice(0, 300);
  const r = await db.refundRequest.findFirst({ where: { id, status: "PENDING" }, include: { order: true } });
  if (!r) redirect("/admin/refunds?error=" + enc("Request not found."));
  await db.refundRequest.update({ where: { id }, data: { status: approve ? "APPROVED" : "REJECTED", note: note || null, decidedAt: new Date() } });
  if (approve) await db.order.update({ where: { id: r.orderId }, data: { status: "REFUNDED" } });
  await notifyUser(r.userId, approve ? "Refund approved" : "Refund request declined", approve ? `${r.order.number}: Rs ${r.order.totalMinor / 100} is being refunded to you.` : `${r.order.number}: ${note || "We could not approve this request."}`, "/orders");
  await audit(a.id, approve ? "refund.approve" : "refund.reject", "RefundRequest", id);
  redirect("/admin/refunds?ok=" + enc(approve ? "Approved. Now send the money back to the buyer." : "Declined."));
}
