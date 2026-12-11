import "server-only";
import { db } from "./db";

export async function audit(actorId: string | null, action: string, entity: string, entityId?: string, detail?: object) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, detail: detail as object | undefined } });
}
