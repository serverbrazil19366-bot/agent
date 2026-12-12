import "server-only";
import { db } from "./db";

/** Marks an order paid once, unlocks the download and tells the buyer and sellers. Safe to call twice. */
export async function settleOrder(orderId: string, providerPaymentId?: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { items: { include: { product: { include: { seller: true } } } } } });
  if (!o || o.status === "PAID") return o?.status === "PAID";
  if (o.status !== "PENDING_PAYMENT") return false;
  await db.order.update({ where: { id: o.id }, data: { status: "PAID" } });
  await db.payment.updateMany({ where: { orderId: o.id }, data: { status: "CAPTURED", ...(providerPaymentId ? { providerPaymentId } : {}) } });
  await db.notification.create({ data: { userId: o.userId, title: "Payment confirmed", body: `${o.number} is paid. Your download is ready.`, href: "/orders" } });
  for (const it of o.items) await db.notification.create({ data: { userId: it.product.seller.userId, title: "You made a sale", body: `${it.titleSnapshot} (${o.number})`, href: "/seller/sales" } });
  return true;
}
