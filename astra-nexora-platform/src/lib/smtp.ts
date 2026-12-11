import "server-only";

// Placeholder transport: wire a provider (Resend, SES, SMTP) here before launch.
// It is deliberate that this does not pretend to send: it reports delivered:false until configured.
export default async function smtp(_to: string, _subject: string, _text: string) {
  return { delivered: false as const, reason: "smtp-not-implemented" };
}
