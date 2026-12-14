import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { sendCode, confirmCode } from "../actions/otp";

export const metadata = { title: "Verify your WhatsApp number", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function VerifyPhone({ searchParams }: { searchParams: Promise<{ sent?: string; ok?: string; error?: string }> }) {
  const sp = await searchParams; const u = await requireUser("/verify-phone");
  const row = await db.user.findUnique({ where: { id: u.id }, select: { phone: true, phoneVerifiedAt: true } });
  const masked = row?.phone ? row.phone.slice(0, 3) + "xxxxx" + row.phone.slice(-3) : null;
  return (<section className="section"><div className="wrap" style={{ maxWidth: 520 }}>
    <h1>Verify your WhatsApp number</h1>
    <Flash ok={sp.ok} error={sp.error} />
    {row?.phoneVerifiedAt ? <p className="note">Your number {masked} is verified. <Link href="/freelancer">Back to dashboard</Link></p>
      : !row?.phone ? <p>Add your number on <Link href="/become-a-freelancer">your freelancer profile</Link> first.</p>
      : <>
        <p>We will send a 6 digit code on WhatsApp to <b>{masked}</b>. Verified freelancers get a badge and are approved faster.</p>
        <form action={sendCode}><button className="btn" type="submit">{sp.sent ? "Send a new code" : "Send code"}</button></form>
        {sp.sent && <form action={confirmCode} className="stack" style={{ marginTop: 16 }}><label>Enter the code<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code" /></label><button className="btn" type="submit">Verify</button></form>}
      </>}
  </div></section>);
}
