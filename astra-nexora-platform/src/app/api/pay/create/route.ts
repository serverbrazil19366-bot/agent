import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { razorpayEnabled, razorpayKeyId, createRazorpayOrder } from "@/lib/razorpay";

export async function POST(req: Request) {
  const u = await getUser(); if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if (!razorpayEnabled()) return NextResponse.json({ error: "Online payment is not switched on yet" }, { status: 503 });
  const { orderId, serviceOrderId } = await req.json().catch(() => ({}));
  const so = serviceOrderId ? await db.serviceOrder.findFirst({ where: { id: String(serviceOrderId), clientId: u.id, status: "PENDING_PAYMENT" } }) : null;
  const o = so ? null : await db.order.findFirst({ where: { id: String(orderId || ""), userId: u.id, status: "PENDING_PAYMENT" } });
  const t = so ?? o;
  if (!t) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  try {
    const existing = await db.payment.findFirst({ where: so ? { serviceOrderId: so.id, status: "CREATED" } : { orderId: o!.id, status: "CREATED" } });
    const ro = existing ? { id: existing.providerOrderId, amount: existing.amountMinor, currency: existing.currency } : await createRazorpayOrder(t.totalMinor, t.number, t.currency);
    if (!existing) await db.payment.create({ data: { ...(so ? { serviceOrderId: so.id } : { orderId: o!.id }), providerOrderId: ro.id, amountMinor: t.totalMinor, currency: t.currency } });
    return NextResponse.json({ key: razorpayKeyId(), orderId: ro.id, amount: ro.amount, currency: ro.currency, name: "Astra Nexora", image: `${process.env.SITE_URL || "https://astranexora.in"}/logo.webp`, description: `Order ${t.number}`, prefill: { name: u.name, email: u.email } });
  } catch { return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 }); }
}
