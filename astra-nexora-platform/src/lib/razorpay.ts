import "server-only";
import crypto from "node:crypto";

/** Razorpay is switched on only when both keys are set. Without them the site keeps the manual UPI flow. */
export const razorpayEnabled = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const razorpayKeyId = () => process.env.RAZORPAY_KEY_ID || "";

export async function createRazorpayOrder(amountMinor: number, receipt: string, currency = "INR") {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const r = await fetch("https://api.razorpay.com/v1/orders", { method: "POST", signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: JSON.stringify({ amount: amountMinor, currency, receipt: receipt.slice(0, 40), notes: { site: "astranexora.in" } }) });
  if (!r.ok) throw new Error("Razorpay order failed: " + r.status);
  return (await r.json()) as { id: string; amount: number; currency: string };
}

const safeEq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
/** Checks the signature Razorpay Checkout returns to the browser. */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const h = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "").update(`${orderId}|${paymentId}`).digest("hex");
  return safeEq(h, signature);
}
/** Checks the X-Razorpay-Signature header on a webhook body. */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const h = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET || "").update(rawBody).digest("hex");
  return safeEq(h, signature);
}
