import "server-only";
import fs from "node:fs";
import path from "node:path";
import nodemailerless from "./smtp";

/** Sends through SMTP when SMTP_URL is set. Otherwise writes the message to data/outbox (development only). */
export async function sendEmail(to: string, subject: string, text: string, attachments?: { filename: string; content: Buffer }[]) {
  if (process.env.SMTP_URL) return nodemailerless(to, subject, text, attachments);
  const dir = path.join(process.cwd(), "data", "outbox");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${Date.now()}-${to.replace(/[^a-z0-9@.]/gi, "_")}.txt`), `To: ${to}\nSubject: ${subject}\n\n${text}\n`);
  for (const a of attachments ?? []) fs.writeFileSync(path.join(dir, `${Date.now()}-${a.filename}`), a.content);
  return { delivered: false as const, reason: "no-smtp" };
}
