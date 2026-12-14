import "server-only";
import { db } from "./db";
import { getSetting } from "./settings";
import { notifyUser } from "./audit";

/** The freelancer keeps their full price. Our fee is added on top, so the client pays price + fee. */
export async function priceBreakdown(priceRupees: number) {
  const pct = await getSetting("commission.freelancer_project_pct");
  const priceMinor = Math.round(priceRupees * 100);
  const minMinor = Math.round((await getSetting("fee.freelancer_min_rupees")) * 100);
  const feeMinor = pct > 0 ? Math.max(Math.round((priceMinor * pct) / 100), minMinor) : 0;
  return { pct, priceMinor, feeMinor, totalMinor: priceMinor + feeMinor };
}

/** Marks a service order paid once: tells the freelancer (now with the client's contact) and the client. Safe to call twice. */
export async function settleServiceOrder(id: string, providerPaymentId?: string) {
  const o = await db.serviceOrder.findUnique({ where: { id }, include: { freelancer: { select: { userId: true } } } });
  if (!o) return false;
  if (o.status === "PAID" || o.status === "DELIVERED" || o.status === "COMPLETED") return true;
  if (o.status !== "PENDING_PAYMENT") return false;
  await db.serviceOrder.update({ where: { id }, data: { status: "PAID", paidAt: new Date() } });
  await db.payment.updateMany({ where: { serviceOrderId: id }, data: { status: "CAPTURED", ...(providerPaymentId ? { providerPaymentId } : {}) } });
  await notifyUser(o.freelancer.userId, "New paid job", `${o.number}: ${o.title}. Open it to see the client's details and start.`, "/freelancer#jobs");
  await notifyUser(o.clientId, "Payment confirmed", `${o.number} is paid. Your freelancer has been told to start.`, "/service-orders");
  return true;
}
