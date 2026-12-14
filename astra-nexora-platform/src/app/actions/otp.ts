"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { sendPhoneOtp, checkPhoneOtp } from "@/lib/otp";

const enc = encodeURIComponent;
export async function sendCode() {
  const u = await requireUser("/verify-phone");
  const row = await db.user.findUnique({ where: { id: u.id }, select: { phone: true } });
  if (!row?.phone) redirect("/verify-phone?error=" + enc("Add your WhatsApp number first on the freelancer profile page."));
  const r = await sendPhoneOtp(u.id, row.phone);
  redirect(r.ok ? "/verify-phone?sent=1" : "/verify-phone?error=" + enc(r.error || "Could not send the code."));
}
export async function confirmCode(fd: FormData) {
  const u = await requireUser("/verify-phone");
  const row = await db.user.findUnique({ where: { id: u.id }, select: { phone: true } });
  const ok = row?.phone ? await checkPhoneOtp(u.id, row.phone, String(fd.get("code") || "")) : false;
  redirect(ok ? "/freelancer?ok=" + enc("Your WhatsApp number is verified.") : "/verify-phone?sent=1&error=" + enc("That code is wrong or expired."));
}
