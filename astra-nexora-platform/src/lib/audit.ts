import "server-only";
import { db } from "./db";

export async function audit(actorId: string | null, action: string, entity: string, entityId?: string, detail?: object) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, detail: detail as object | undefined } });
}

/** Bell notification for every admin, so new sellers, products and requests are never missed. */
export async function notifyAdmins(title: string, body: string, href: string) {
  const admins = await db.userRole.findMany({ where: { role: "ADMIN" }, select: { userId: true } });
  if (admins.length) await db.notification.createMany({ data: admins.map((a) => ({ userId: a.userId, title, body, href })) });
}
