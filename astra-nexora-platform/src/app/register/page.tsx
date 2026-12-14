import Turnstile from "@/components/Turnstile";
import Link from "next/link";
import { register } from "../actions/auth";
import { Flash, AuthSide } from "@/components/Shell";

export const metadata = { title: "Create account" };
export default async function Register({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const sp = await searchParams;
  return (<section className="section"><div className="wrap auth"><AuthSide mode="register" />
    <div className="auth-card"><h1>Create your free account</h1><p>One account for projects, downloads and selling.</p><Flash error={sp.error} />
    <form className="stack" action={register}>
      <input type="hidden" name="next" value={sp.next ?? ""} />
      <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={80} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={25} /></label>
      <label>Password<span className="pw-wrap"><input name="password" type="password" autoComplete="new-password" required minLength={10} /><button type="button" className="pw-toggle" aria-label="Show password">Show</button></span></label>
      <p className="muted">At least 10 characters. We will email you a link to confirm your address.</p>
      <Turnstile /><button className="btn" type="submit">Create account</button>
      <p className="muted">Already registered? <Link href={sp.next ? `/login?next=${encodeURIComponent(sp.next)}` : "/login"}>Sign in</Link></p>
    </form></div></div></section>);
}
