"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";

const enc = (s: string) => encodeURIComponent(s);
/** Admin records that a seller was paid outside the site (bank/UPI). This is bookkeeping, not a gateway. */
export async function recordPayout(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/payouts");
  const userId = String(fd.get("userId")); const account = fd.get("account") === "FREELANCER" ? "FREELANCER" : "SELLER"; const rupees = Number(fd.get("amount")); const note = String(fd.get("note") || "").trim().slice(0, 300);
  if (!userId || !(rupees > 0)) redirect("/admin/payouts?error=" + enc("Enter an amount greater than zero."));
  const amountMinor = Math.round(rupees * 100);
  await db.payout.create({ data: { userId, account, amountMinor, status: "PAID", note: note || null, approvedBy: a.id } });
  await db.ledgerEntry.create({ data: { account, ownerId: userId, amountMinor: -amountMinor, kind: "payout", refType: "Payout", refId: userId } });
  await audit(a.id, "payout.record", "User", userId);
  await db.notification.create({ data: { userId, title: "Payout sent", body: `Rs ${rupees} was paid to you by Astra Nexora.`, href: account === "FREELANCER" ? "/freelancer#earnings" : "/seller" } });
  redirect("/admin/payouts?ok=" + enc("Payout recorded."));
}
