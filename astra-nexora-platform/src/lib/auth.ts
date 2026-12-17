import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { db } from "./db";
import type { RoleName } from "@prisma/client";

const COOKIE = "an_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function startSession(userId: string) {
  const token = await new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && (process.env.SITE_URL || "https://").startsWith("https"), path: "/", maxAge: MAX_AGE,
  });
}

export async function endSession() { const c = await cookies(); c.delete(COOKIE); c.delete("an_preview"); }

/** Pre-launch preview for admins: logging in as an admin unlocks the full site in that browser (same token the middleware checks). */
export async function grantPreviewIfAdmin(userId: string) {
  const isAdmin = await db.userRole.findFirst({ where: { userId, role: "ADMIN" }, select: { userId: true } });
  if (!isAdmin) return;
  const token = crypto.createHmac("sha256", process.env.AUTH_SECRET || "").update("prelaunch-preview").digest("hex");
  (await cookies()).set("an_preview", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && (process.env.SITE_URL || "https://").startsWith("https"), path: "/", maxAge: MAX_AGE });
}

export type SessionUser = { id: string; email: string; name: string; roles: RoleName[]; emailVerified: boolean };

/** Always re-reads the user from the database, so disabled users and role changes apply immediately. */
export async function getUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const u = await db.user.findUnique({ where: { id: String(payload.uid) }, include: { roles: true } });
    if (!u || u.status !== "ACTIVE") return null;
    return { id: u.id, email: u.email, name: u.name, roles: u.roles.map((r) => r.role), emailVerified: !!u.emailVerifiedAt };
  } catch { return null; }
}

export async function requireUser(next = "/dashboard"): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

/** Server-side role gate. Pages and actions must call this; hiding links is never enough. */
export async function requireRole(role: RoleName, next = "/dashboard"): Promise<SessionUser> {
  const u = await requireUser(next);
  if (!u.roles.includes(role)) redirect("/forbidden");
  return u;
}
