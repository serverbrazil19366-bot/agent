"use server";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { emailOtpRequired, sendEmailOtp, checkEmailOtp } from "@/lib/otp";
import { turnstileOk } from "@/lib/turnstile";
import { hashPassword, verifyPassword, startSession, endSession, grantPreviewIfAdmin } from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

const enc = (s: string) => encodeURIComponent(s);
async function ip() { const h = await headers(); return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"; }
const nextQs = (fd: FormData) => { const n = String(fd.get("next") || ""); return n.startsWith("/") && !n.startsWith("//") ? "&next=" + enc(n) : ""; };
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function register(fd: FormData) {
  if (!rateLimit(`reg:${await ip()}`, 8, 60 * 60_000)) redirect("/register?error=" + enc("Too many attempts. Please try again later."));
  if (!(await turnstileOk(fd, await ip()))) redirect("/register?error=" + enc("Please complete the human check and try again."));
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/register?error=" + enc(parsed.error.issues[0].message) + nextQs(fd));
  const d = parsed.data;
  const exists = await db.user.findUnique({ where: { email: d.email } });
  if (exists) redirect("/register?error=" + enc("An account with this email already exists. Try signing in.") + nextQs(fd));
  const user = await db.user.create({
    data: { email: d.email, name: d.name, phone: d.phone || null, passwordHash: await hashPassword(d.password), roles: { create: [{ role: "CUSTOMER" }] } },
  });
  const raw = crypto.randomBytes(32).toString("hex");
  await db.emailToken.create({ data: { userId: user.id, kind: "VERIFY_EMAIL", tokenHash: sha(raw), expiresAt: new Date(Date.now() + 48 * 3600_000) } });
  await sendEmail(user.email, "Verify your Astra Nexora email", `Hi ${user.name},\n\nConfirm your email: ${process.env.SITE_URL}/verify?token=${raw}\n\nThe link expires in 48 hours.`);
  const next = String(fd.get("next") || "");
  const dest = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard?welcome=1";
  if (emailOtpRequired()) { await sendEmailOtp(user.id, user.email, user.name); redirect(`/verify-email?e=${enc(user.email)}&next=${enc(dest)}`); }
  await startSession(user.id);
  redirect(dest);
}

export async function login(fd: FormData) {
  const next = String(fd.get("next") || "/dashboard");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  if (!rateLimit(`login:${await ip()}`, 15, 15 * 60_000)) redirect("/login?error=" + enc("Too many attempts. Please wait a few minutes."));
  if (!(await turnstileOk(fd, await ip()))) redirect("/login?error=" + enc("Please complete the human check and try again."));
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/login?error=" + enc("Enter your email and password."));
  const { email, password } = parsed.data;
  const user = await db.user.findUnique({ where: { email } });
  const generic = "Email or password is incorrect.";
  if (!user || user.status !== "ACTIVE") redirect("/login?error=" + enc(generic));
  if (user.lockedUntil && user.lockedUntil > new Date()) redirect("/login?error=" + enc("Account temporarily locked. Try again in a few minutes."));
  if (!(await verifyPassword(password, user.passwordHash))) {
    const fails = user.failedLogins + 1;
    await db.user.update({ where: { id: user.id }, data: { failedLogins: fails, lockedUntil: fails >= 5 ? new Date(Date.now() + 15 * 60_000) : null } });
    redirect("/login?error=" + enc(generic));
  }
  await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  if (emailOtpRequired() && !user.emailVerifiedAt) { await sendEmailOtp(user.id, user.email, user.name); redirect(`/verify-email?e=${enc(user.email)}&next=${enc(safeNext)}`); }
  await startSession(user.id);
  await grantPreviewIfAdmin(user.id);
  redirect(safeNext);
}

export async function logout() { await endSession(); redirect("/"); }

const safe = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");
/** Checks the 6 digit code from the email. Only then does the person get signed in. */
export async function verifyEmailCode(fd: FormData) {
  const email = String(fd.get("email") || "").trim().toLowerCase(); const next = safe(String(fd.get("next") || "/dashboard"));
  const back = `/verify-email?e=${enc(email)}&next=${enc(next)}`;
  if (!rateLimit(`vemail:${await ip()}`, 20, 15 * 60_000)) redirect(back + "&error=" + enc("Too many attempts. Please wait a few minutes."));
  const user = await db.user.findUnique({ where: { email } });
  const ok = user && user.status === "ACTIVE" ? await checkEmailOtp(user.id, user.email, String(fd.get("code") || "")) : false;
  if (!ok || !user) redirect(back + "&error=" + enc("That code is wrong or has expired. Check the email or ask for a new code."));
  await startSession(user.id);
  redirect(next);
}

export async function resendEmailCode(fd: FormData) {
  const email = String(fd.get("email") || "").trim().toLowerCase(); const next = safe(String(fd.get("next") || "/dashboard"));
  const back = `/verify-email?e=${enc(email)}&next=${enc(next)}`;
  if (!rateLimit(`resend:${await ip()}`, 6, 60 * 60_000)) redirect(back + "&error=" + enc("Too many requests. Please try later."));
  const user = await db.user.findUnique({ where: { email } });
  if (user && user.status === "ACTIVE" && !user.emailVerifiedAt) await sendEmailOtp(user.id, user.email, user.name);
  redirect(back + "&sent=1");
}
