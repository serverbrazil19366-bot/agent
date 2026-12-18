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
      <div><strong style={{ color: "#fff" }}>Astra Nexora</strong><p style={{ color: "#b7c4dc" }}>Ramanathapuram, Tamil Nadu, India<br />astranexora.connect@gmail.com</p></div>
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

export function AuthSide({ mode = "login" }: { mode?: "login" | "register" }) {
  const img = mode === "login" ? "/site/img/photo-1522071820081-009f0129c71c.jpg" : "/site/img/photo-1519389950473-47ba0277781c.jpg";
  return (<aside className="auth-side" style={{ backgroundImage: `linear-gradient(160deg,rgba(6,22,50,.92),rgba(10,60,150,.82)),url(${img})` }}>
    <img className="auth-logo" src="/site/assets/astra-nexora-white-logo.webp" alt="Astra Nexora" width={150} height={110} />
    <h2>{mode === "login" ? "Good to see you again" : "Your work, your clients, one place"}</h2>
    <ul><li>Build a free portfolio and get found by clients across Tamil Nadu</li><li>Sell your tools, templates and services</li><li>Use 32 free business tools in your browser</li><li>Submit a project and follow it step by step</li></ul>
    <p className="muted">We use your details only to run your account. No spam.</p></aside>);
}
