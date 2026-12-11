import crypto from "node:crypto";
import Link from "next/link";
import { db } from "@/lib/db";

export const metadata = { title: "Verify email" };
export default async function Verify({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  let ok = false;
  if (token) {
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const t = await db.emailToken.findUnique({ where: { tokenHash: hash } });
    if (t && t.kind === "VERIFY_EMAIL" && !t.usedAt && t.expiresAt > new Date()) {
      await db.$transaction([
        db.emailToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
        db.user.update({ where: { id: t.userId }, data: { emailVerifiedAt: new Date() } }),
      ]);
      ok = true;
    }
  }
  return (<section className="section"><div className="wrap">
    <h1>{ok ? "Email confirmed" : "Link not valid"}</h1>
    <p>{ok ? "Thank you. Your email address is verified." : "This link is invalid or has expired."}</p>
    <Link className="btn" href="/dashboard">Go to dashboard</Link></div></section>);
}
