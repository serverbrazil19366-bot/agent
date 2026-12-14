import { Flash } from "@/components/Shell";
import { verifyEmailCode, resendEmailCode } from "../actions/auth";

export const metadata = { title: "Enter your code", robots: { index: false } };
export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ e?: string; next?: string; error?: string; sent?: string }> }) {
  const sp = await searchParams; const email = sp.e ?? ""; const next = sp.next ?? "/dashboard";
  const masked = email.replace(/^(.).*(@.*)$/, "$1***$2");
  return (<section className="section"><div className="wrap" style={{ maxWidth: 480 }}>
    <h1>Check your email</h1>
    <p>We sent a 6 digit code to <b>{masked}</b>. Enter it to continue. It works for 10 minutes.</p>
    <Flash error={sp.error} ok={sp.sent ? "A new code has been sent." : undefined} />
    <form className="stack" action={verifyEmailCode}>
      <input type="hidden" name="email" value={email} /><input type="hidden" name="next" value={next} />
      <label>Code<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code" autoFocus /></label>
      <button className="btn" type="submit">Verify and continue</button></form>
    <form action={resendEmailCode} style={{ marginTop: 14 }}><input type="hidden" name="email" value={email} /><input type="hidden" name="next" value={next} />
      <button className="btn ghost" type="submit">Send a new code</button> <small className="muted">Also check your spam folder.</small></form>
  </div></section>);
}
