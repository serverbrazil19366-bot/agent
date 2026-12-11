import Link from "next/link";
import { getUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";

export async function Header() {
  const u = await getUser();
  const dash = u?.roles.includes("ADMIN") ? "/admin" : u?.roles.includes("FREELANCER") ? "/freelancer" : "/dashboard";
  return (
    <header className="header"><div className="wrap">
      <Link className="logo" href="/" aria-label="Astra Nexora home"><img src="/logo.webp" alt="Astra Nexora" width={125} height={52} /></Link>
      <nav aria-label="Main">
        <Link href="/freelancers">Find freelancers</Link>
        <Link href="/projects/submit">Submit a project</Link>
        <Link href="/become-a-freelancer">Become a freelancer</Link>
        {u ? (<>
          <Link href={dash}>Dashboard</Link>
          <form action={logout}><button className="btn ghost small" type="submit">Sign out</button></form>
        </>) : (<>
          <Link href="/login">Sign in</Link>
          <Link className="btn small" href="/register">Create account</Link>
        </>)}
      </nav>
    </div></header>
  );
}

export function Footer() {
  return (
    <footer className="footer"><div className="wrap cols">
      <div><strong style={{ color: "#fff" }}>Astra Nexora</strong><p style={{ color: "#b7c4dc" }}>Ramanathapuram, Tamil Nadu, India<br />info.astranexora@gmail.com</p></div>
      <div><p><Link href="/freelancers">Freelancers</Link><br /><Link href="/projects/submit">Submit a project</Link><br /><Link href="/projects/track">Track a project</Link></p></div>
      <div><p style={{ color: "#b7c4dc" }}>Marketplace and Digital Store: planned, not open yet.</p></div>
    </div></footer>
  );
}

export function Flash({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <div className="flash err" role="alert">{error}</div>;
  if (ok) return <div className="flash ok" role="status">{ok}</div>;
  return null;
}

export function AuthSide() {
  return (<aside className="auth-side"><span className="tag">Astra Nexora hub</span><h2>Tools, templates and a community in one place</h2>
    <ul><li>Download free templates and checklists</li><li>Use free business tools in your browser</li><li>Submit a project and track it live</li><li>Apply to sell your own tool or resource</li></ul>
    <p className="muted">We use your details only to run your account. No spam.</p></aside>);
}
