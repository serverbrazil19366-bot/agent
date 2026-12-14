"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { audit } from "@/lib/audit";

const enc = encodeURIComponent;
/** Sends one newsletter to everyone still subscribed. Each mail carries a personal unsubscribe link. */
export async function sendNewsletter(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/newsletter");
  const subject = String(fd.get("subject") || "").trim().slice(0, 150); const body = String(fd.get("body") || "").trim().slice(0, 10000);
  if (subject.length < 4 || body.length < 20) redirect("/admin/newsletter?error=" + enc("Write a subject and a message first."));
  if (fd.get("confirm") !== "on") redirect("/admin/newsletter?error=" + enc("Tick the box to confirm you want to send this to all subscribers."));
  const subs = await db.newsletterSubscriber.findMany({ where: { unsubscribedAt: null }, take: 500 });
  let sent = 0;
  for (const s of subs) {
    if (!s.unsubToken) s.unsubToken = (await db.newsletterSubscriber.update({ where: { id: s.id }, data: { unsubToken: crypto.randomUUID() } })).unsubToken;
    const r = await sendEmail(s.email, subject, `${body}\n\n--\nAstra Nexora, Ramanathapuram, Tamil Nadu\nUnsubscribe: ${process.env.SITE_URL || ""}/unsubscribe?t=${s.unsubToken}`);
    if (r.delivered !== false || !process.env.SMTP_URL) sent++;
  }
  await audit(a.id, "newsletter.send", "NewsletterSubscriber", undefined, { subject, sent });
  redirect("/admin/newsletter?ok=" + enc(`Sent to ${sent} subscriber(s).${process.env.SMTP_URL ? "" : " SMTP is not set up yet, so these were only saved in the outbox."}`));
}
