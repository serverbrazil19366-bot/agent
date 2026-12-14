import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { db } from "./db";
import { sendEmail } from "./email";

const hash = (userId: string, code: string) => crypto.createHash("sha256").update(`${userId}:${code}:${process.env.SESSION_SECRET || ""}`).digest("hex");

/** Sends a code to a WhatsApp number. Providers: meta (WhatsApp Cloud API) or msg91. With none set, the code is written to data/outbox (development only). */
async function sendWhatsApp(phone: string, code: string): Promise<boolean> {
  const to = phone.replace(/[^\d]/g, "");
  const provider = process.env.WHATSAPP_PROVIDER;
  try {
    if (provider === "meta" && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID) {
      const r = await fetch(`https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_ID}/messages`, { method: "POST", signal: AbortSignal.timeout(15000),
        headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "content-type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to, type: "template", template: { name: process.env.WHATSAPP_OTP_TEMPLATE || "otp", language: { code: "en" },
          components: [{ type: "body", parameters: [{ type: "text", text: code }] }, { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: code }] }] } }) });
      return r.ok;
    }
    if (provider === "msg91" && process.env.MSG91_AUTHKEY && process.env.MSG91_TEMPLATE_ID) {
      const r = await fetch("https://control.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/", { method: "POST", signal: AbortSignal.timeout(15000),
        headers: { authkey: process.env.MSG91_AUTHKEY, "content-type": "application/json" },
        body: JSON.stringify({ integrated_number: process.env.MSG91_NUMBER, content_type: "template", payload: { messaging_product: "whatsapp", type: "template", template: { name: process.env.MSG91_TEMPLATE_ID, language: { code: "en", policy: "deterministic" }, namespace: process.env.MSG91_NAMESPACE, to_and_components: [{ to: [to], components: { body_1: { type: "text", value: code } } }] } } }) });
      return r.ok;
    }
  } catch { return false; }
  if (process.env.NODE_ENV === "production" && process.env.OTP_DEV_OUTBOX !== "1") return false;
  const dir = path.join(process.cwd(), "data", "outbox"); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${Date.now()}-whatsapp-${to}.txt`), `WhatsApp OTP to +${to}: ${code}\n`);
  return true;
}

export async function sendPhoneOtp(userId: string, phone: string): Promise<{ ok: boolean; error?: string }> {
  const recent = await db.otpCode.count({ where: { userId, channel: "whatsapp", createdAt: { gt: new Date(Date.now() - 60 * 60_000) } } });
  if (recent >= 5) return { ok: false, error: "Too many codes requested. Try again in an hour." };
  const code = String(crypto.randomInt(100000, 1000000));
  await db.otpCode.create({ data: { userId, channel: "whatsapp", target: phone, codeHash: hash(userId, code), expiresAt: new Date(Date.now() + 10 * 60_000) } });
  const sent = await sendWhatsApp(phone, code);
  return sent ? { ok: true } : { ok: false, error: "We could not send the code right now. Please try again later or contact us." };
}

export async function checkPhoneOtp(userId: string, phone: string, code: string): Promise<boolean> {
  const row = await db.otpCode.findFirst({ where: { userId, channel: "whatsapp", target: phone, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!row || row.attempts >= 5) return false;
  if (row.codeHash !== hash(userId, code.trim())) { await db.otpCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } }); return false; }
  await db.otpCode.update({ where: { id: row.id }, data: { usedAt: new Date() } });
  await db.user.update({ where: { id: userId }, data: { phoneVerifiedAt: new Date() } });
  return true;
}

/** Email codes are required only when mail can really be delivered (SMTP set), so nobody is locked out before email is configured. */
export const emailOtpRequired = () => !!process.env.SMTP_URL || process.env.EMAIL_OTP_DEV === "1";

export async function sendEmailOtp(userId: string, email: string, name: string): Promise<{ ok: boolean; error?: string }> {
  const recent = await db.otpCode.count({ where: { userId, channel: "email", createdAt: { gt: new Date(Date.now() - 60 * 60_000) } } });
  if (recent >= 5) return { ok: false, error: "Too many codes requested. Please try again in an hour." };
  const code = String(crypto.randomInt(100000, 1000000));
  await db.otpCode.create({ data: { userId, channel: "email", target: email, codeHash: hash(userId, code), expiresAt: new Date(Date.now() + 10 * 60_000) } });
  await sendEmail(email, `${code} is your Astra Nexora code`, `Hi ${name.split(" ")[0]},\n\nYour verification code is ${code}.\nIt works for 10 minutes. If you did not try to sign in or create an account, ignore this email and do not share the code with anyone.\n\nAstra Nexora`);
  return { ok: true };
}

export async function checkEmailOtp(userId: string, email: string, code: string): Promise<boolean> {
  const row = await db.otpCode.findFirst({ where: { userId, channel: "email", target: email, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!row || row.attempts >= 5) return false;
  if (row.codeHash !== hash(userId, code.trim())) { await db.otpCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } }); return false; }
  await db.otpCode.update({ where: { id: row.id }, data: { usedAt: new Date() } });
  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  return true;
}
