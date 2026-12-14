import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { settleOrder } from "@/lib/pay";
import { settleServiceOrder } from "@/lib/service-orders";

/** Razorpay calls this even if the buyer closes the tab. Idempotent through WebhookEvent. */
export async function POST(req: Request) {
  const raw = await req.text(); const sig = req.headers.get("x-razorpay-signature") || "";
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || !sig || !verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: "bad signature" }, { status: 400 });
  const eventId = req.headers.get("x-razorpay-event-id") || ""; let ev: { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } } } };
  try { ev = JSON.parse(raw); } catch { return NextResponse.json({ error: "bad body" }, { status: 400 }); }
  if (eventId && await db.webhookEvent.findUnique({ where: { id: eventId } })) return NextResponse.json({ ok: true, duplicate: true });
  const ent = ev.payload?.payment?.entity; const p = ent?.order_id ? await db.payment.findUnique({ where: { providerOrderId: ent.order_id } }) : null;
  if (eventId) await db.webhookEvent.create({ data: { id: eventId, paymentId: p?.id, type: ev.event || "unknown" } });
  if (p && (p.orderId || p.serviceOrderId)) {
    if (ev.event === "payment.captured" || ev.event === "order.paid") { if (p.serviceOrderId) await settleServiceOrder(p.serviceOrderId, ent?.id); else await settleOrder(p.orderId!, ent?.id); }
    else if (ev.event === "payment.failed") await db.payment.update({ where: { id: p.id }, data: { status: "FAILED" } });
  }
  return NextResponse.json({ ok: true });
}
