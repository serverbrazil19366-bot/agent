import Link from "next/link";
import { login } from "../actions/auth";
import { Flash, AuthSide } from "@/components/Shell";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const sp = await searchParams;
  return (<section className="section"><div className="wrap auth"><AuthSide />
    <div className="auth-card"><h1>Welcome back</h1><p>Sign in to track projects, manage your store and download free resources.</p><Flash error={sp.error} />
    <form className="stack" action={login}>
      <input type="hidden" name="next" value={sp.next ?? "/dashboard"} />
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="btn" type="submit">Sign in</button>
      <p className="muted">New here? <Link href="/register">Create an account</Link></p>
    </form></div></div></section>);
}
