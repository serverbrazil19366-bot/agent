import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { verifyCheckoutSignature } from "@/lib/razorpay";
import { settleOrder } from "@/lib/pay";
import { settleServiceOrder } from "@/lib/service-orders";

export async function POST(req: Request) {
  const u = await getUser(); if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const oid = String(b.razorpay_order_id || ""), pid = String(b.razorpay_payment_id || ""), sig = String(b.razorpay_signature || "");
  if (!oid || !pid || !sig || !verifyCheckoutSignature(oid, pid, sig)) return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
  const p = await db.payment.findUnique({ where: { providerOrderId: oid }, include: { order: true, serviceOrder: true } });
  if (p?.serviceOrder && p.serviceOrder.clientId === u.id) { await settleServiceOrder(p.serviceOrder.id, pid); return NextResponse.json({ ok: true }); }
  if (!p || !p.order || p.order.userId !== u.id) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  await settleOrder(p.order.id, pid);
  return NextResponse.json({ ok: true });
}
