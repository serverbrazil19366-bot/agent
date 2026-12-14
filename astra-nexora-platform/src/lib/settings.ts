import "server-only";
import { db } from "./db";

/** Commercial settings live in the database so admin can change them without code changes. */
export const DEFAULTS = {
  "commission.freelancer_project_pct": 10,
  "commission.marketplace_pct": 10,
  "payout.hold_days": 7,
  "fee.freelancer_min_rupees": 150,
  "fee.project_management_pct": 0,
} as const;

export async function getSetting<K extends keyof typeof DEFAULTS>(key: K): Promise<number> {
  const row = await db.platformSetting.findUnique({ where: { key } });
  return typeof row?.value === "number" ? row.value : DEFAULTS[key];
}
