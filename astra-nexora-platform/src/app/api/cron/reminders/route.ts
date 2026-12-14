import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notifyAdmins, notifyUser } from "@/lib/audit";

export const dynamic = "force-dynamic";
/** Call once a day (cron, uptime service or hosting scheduler) with header x-cron-secret = CRON_SECRET. Nudges people; it never moves money. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("x-cron-secret") !== secret) return NextResponse.json({ ok: false }, { status: 401 });
  const day = 86400_000, now = Date.now();
  const out = { unaccepted: 0, unconfirmed: 0, unpaid: 0 };
  const stale = await db.serviceOrder.findMany({ where: { status: "PAID", paidAt: { lt: new Date(now - 2 * day) } }, include: { freelancer: { select: { userId: true } } } });
  for (const o of stale) { await notifyUser(o.freelancer.userId, "Please accept or decline the job", `${o.number} has been waiting for you for over 2 days. If you cannot do it, decline so the client is refunded.`, "/freelancer#jobs"); out.unaccepted++; }
  if (stale.length) await notifyAdmins("Jobs waiting for a freelancer", `${stale.length} paid job(s) not accepted in 2 days`, "/admin/service-orders");
  const waiting = await db.serviceOrder.findMany({ where: { status: "DELIVERED", deliveredAt: { lt: new Date(now - 7 * day) } } });
  for (const o of waiting) { await notifyUser(o.clientId, "Please review the delivered work", `${o.number} was delivered over 7 days ago. Confirm it, or ask for changes.`, "/service-orders"); out.unconfirmed++; }
  if (waiting.length) await notifyAdmins("Deliveries waiting for the client", `${waiting.length} delivery(ies) older than 7 days`, "/admin/service-orders");
  const unpaid = await db.serviceOrder.findMany({ where: { status: "PENDING_PAYMENT", createdAt: { lt: new Date(now - 3 * day), gt: new Date(now - 4 * day) } } });
  for (const o of unpaid) { await notifyUser(o.clientId, "Your order is waiting for payment", `${o.number}: complete the payment so the freelancer can start.`, "/service-orders"); out.unpaid++; }
  return NextResponse.json({ ok: true, ...out });
}
