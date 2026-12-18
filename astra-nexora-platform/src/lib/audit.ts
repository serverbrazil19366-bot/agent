import "server-only";
import { db } from "./db";
import { sendEmail } from "./email";

export async function audit(actorId: string | null, action: string, entity: string, entityId?: string, detail?: object) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, detail: detail as object | undefined } });
}

/** Bell notification for every admin, so new sellers, products and requests are never missed. */
export async function notifyAdmins(title: string, body: string, href: string) {
  const admins = await db.userRole.findMany({ where: { role: "ADMIN" }, select: { userId: true } });
  if (admins.length) await db.notification.createMany({ data: admins.map((a) => ({ userId: a.userId, title, body, href })) });
  try { await sendEmail(process.env.ADMIN_NOTIFY_EMAIL || "astranexora.connect@gmail.com", `[Admin] ${title}`, `${body}\n\n${process.env.SITE_URL || ""}${href}`); } catch { /* best effort */ }
}

/** Bell notification plus an email to the same person (best effort, never blocks the action). */
export async function notifyUser(userId: string, title: string, body: string, href: string) {
  await db.notification.create({ data: { userId, title, body, href } });
  try {
    const u = await db.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
    if (u) await sendEmail(u.email, title, `Hi ${u.name.split(" ")[0]},\n\n${body}\n\nOpen: ${process.env.SITE_URL || ""}${href}\n\nAstra Nexora`);
  } catch { /* email is best effort */ }
}
