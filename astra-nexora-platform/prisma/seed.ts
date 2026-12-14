import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars) before seeding.");
  const passwordHash = await bcrypt.hash(password, 12);
  const u = await db.user.upsert({ where: { email }, update: {}, create: { email, name: "Administrator", passwordHash, emailVerifiedAt: new Date() } });
  await db.userRole.upsert({ where: { userId_role: { userId: u.id, role: "ADMIN" } }, update: {}, create: { userId: u.id, role: "ADMIN" } });
  for (const [key, value] of Object.entries({ "commission.freelancer_project_pct": 10, "commission.marketplace_pct": 10, "payout.hold_days": 7, "fee.freelancer_min_rupees": 150, "fee.project_management_pct": 0 }))
    await db.platformSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  console.log("Seeded admin", email);
}
main().finally(() => db.$disconnect());
