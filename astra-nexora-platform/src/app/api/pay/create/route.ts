import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { razorpayEnabled, razorpayKeyId, createRazorpayOrder } from "@/lib/razorpay";

export async function POST(req: Request) {
  const u = await getUser(); if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if (!razorpayEnabled()) return NextResponse.json({ error: "Online payment is not switched on yet" }, { status: 503 });
  const { orderId } = await req.json().catch(() => ({}));
  const o = await db.order.findFirst({ where: { id: String(orderId || ""), userId: u.id, status: "PENDING_PAYMENT" } });
  if (!o) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  try {
    const existing = await db.payment.findFirst({ where: { orderId: o.id, status: "CREATED" } });
    const ro = existing ? { id: existing.providerOrderId, amount: existing.amountMinor, currency: existing.currency } : await createRazorpayOrder(o.totalMinor, o.number, o.currency);
    if (!existing) await db.payment.create({ data: { orderId: o.id, providerOrderId: ro.id, amountMinor: o.totalMinor, currency: o.currency } });
    return NextResponse.json({ key: razorpayKeyId(), orderId: ro.id, amount: ro.amount, currency: ro.currency, name: "Astra Nexora", description: `Order ${o.number}`, prefill: { name: u.name, email: u.email } });
  } catch { return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 }); }
}
