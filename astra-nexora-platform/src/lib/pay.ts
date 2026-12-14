import "server-only";
import { db } from "./db";
import { notifyUser } from "./audit";

/** Marks an order paid once, unlocks the download and tells the buyer and sellers. Safe to call twice. */
export async function settleOrder(orderId: string, providerPaymentId?: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { items: { include: { product: { include: { seller: true } } } } } });
  if (!o || o.status === "PAID") return o?.status === "PAID";
  if (o.status !== "PENDING_PAYMENT") return false;
  await db.order.update({ where: { id: o.id }, data: { status: "PAID", paidAt: new Date() } });
  await db.payment.updateMany({ where: { orderId: o.id }, data: { status: "CAPTURED", ...(providerPaymentId ? { providerPaymentId } : {}) } });
  await notifyUser(o.userId, "Payment confirmed", `${o.number} is paid. Your download is ready.`, "/orders");
  for (const it of o.items) await notifyUser(it.product.seller.userId, "You made a sale", `${it.titleSnapshot} (${o.number})`, "/seller/sales");
  return true;
}
