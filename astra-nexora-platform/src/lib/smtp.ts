import "server-only";
import nodemailer from "nodemailer";

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;

/** Real SMTP delivery. Set SMTP_URL (smtp://user:pass@host:587) and MAIL_FROM. */
export default async function smtpSend(to: string, subject: string, text: string, attachments?: { filename: string; content: Buffer }[]) {
  try {
    transport ??= nodemailer.createTransport(process.env.SMTP_URL!);
    await transport.sendMail({ from: process.env.MAIL_FROM || "Astra Nexora <astranexora.connect@gmail.com>", to, subject, text, attachments });
    return { delivered: true as const };
  } catch (e) {
    console.error("smtp failed", (e as Error).message);
    return { delivered: false as const, reason: "smtp-error" };
  }
}
