import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Launching soon",
  description: "Astra Nexora is a digital hub: hire freelancers, sell digital products, find jobs and internships, and grow online. Opening soon.",
};

const I = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", width: 26, height: 26, viewBox: "0 0 24 24" } as const;
const ICONS: Record<string, React.ReactNode> = {
  people: <svg {...I}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.4" /><path d="M16 14.2c2.6.2 5 2.2 5 5.8" /></svg>,
  bag: <svg {...I}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>,
  brief: <svg {...I}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></svg>,
  rocket: <svg {...I}><path d="M5 19c.5-3 2-4.5 4-5l5-5c2-2 5-3 7-3 0 2-1 5-3 7l-5 5c-.5 2-2 3.5-5 4-.3-1.2-1-2-3-2Z" /><circle cx="16" cy="8" r="1.4" /></svg>,
  shield: <svg {...I}><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>,
  card: <svg {...I}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h4" /></svg>,
  chat: <svg {...I}><path d="M4 5h16v11H9l-5 4V5Z" /></svg>,
  tick: <svg {...I}><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>,
};

const PILLARS = [
  { i: "people", t: "Hire freelancers", d: "Describe your project. We review it and match you with a reviewed freelancer. Contact details are shared only after payment and acceptance." },
  { i: "bag", t: "Sell and buy digital products", d: "Templates, e-books, sheets and small tools from approved sellers. Add several items to a cart and pay once." },
  { i: "brief", t: "Jobs and internships", d: "Employers post openings that are checked before they go live. Job seekers create a free profile, upload a resume and apply." },
  { i: "rocket", t: "Grow online", d: "Marketing, websites and automation for small businesses, delivered remotely from Ramanathapuram, Tamil Nadu." },
];
const STEPS = [
  { n: "1", t: "Tell us what you need", d: "Submit a project, browse the store or search openings. Creating an account is free." },
  { n: "2", t: "We review and match", d: "Projects, sellers and job postings are checked by our team before anything goes public." },
  { n: "3", t: "Pay securely, get it done", d: "Pay online by UPI, card or net banking. Downloads unlock and work starts once payment is confirmed." },
];
const TRUST = [
  { i: "shield", t: "Reviewed, not open to anyone", d: "Freelancer profiles, sellers, products and job postings are reviewed. Reports are acted on." },
  { i: "card", t: "Secure online payments", d: "Payments are handled by Razorpay. We never see or store your card details." },
  { i: "tick", t: "Clear policies", d: "Terms, privacy and refund rules are published and easy to read." },
  { i: "chat", t: "A real team to talk to", d: "Write to us or chat on WhatsApp. We reply in plain words." },
];

const css = `
.cs-hero{background:radial-gradient(1200px 500px at 85% -10%,rgba(8,185,239,.35),transparent 60%),linear-gradient(160deg,#061632 0%,#0a2a63 100%);color:#fff;padding:84px 0 72px}
.cs-hero .tag{background:rgba(255,255,255,.14);color:#fff}
.cs-hero h1{color:#fff;font-size:clamp(38px,6vw,68px);line-height:1.05;letter-spacing:-.04em;margin:18px 0 14px;max-width:16ch}
.cs-hero .lead{color:#cfe0ff;max-width:60ch;font-size:19px}
.cs-form{display:flex;gap:10px;flex-wrap:wrap;margin-top:26px;max-width:520px}
.cs-form input{flex:1 1 230px;padding:14px 16px;border-radius:999px;border:0;font-size:16px}
.cs-note{color:#a9c4f5;font-size:14px;margin-top:10px;min-height:20px}
.cs-links{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}
.cs-links a{color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:8px 16px;font-weight:600;font-size:14px}
.cs-sec{padding:64px 0}.cs-sec.soft{background:var(--nx-soft,#F5F8FD)}
.cs-sec h2{font-size:clamp(26px,3.4vw,38px);letter-spacing:-.03em;margin:0 0 8px}
.cs-sub{color:#526078;max-width:62ch;margin:0 0 28px}
.cs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}
.cs-card{background:#fff;border:1px solid #E6ECF4;border-radius:20px;padding:24px;box-shadow:0 10px 30px rgba(6,22,50,.05);transition:transform .2s,box-shadow .2s}
.cs-card:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(6,22,50,.1)}
.cs-ic{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,#075BFF,#08B9EF);color:#fff;margin-bottom:14px}
.cs-card h3{margin:0 0 6px;font-size:19px}.cs-card p{margin:0;color:#526078}
.cs-step{display:flex;gap:16px;align-items:flex-start}
.cs-num{flex:none;width:40px;height:40px;border-radius:50%;background:#061632;color:#fff;display:grid;place-items:center;font-weight:800}
.cs-cta{background:linear-gradient(160deg,#061632,#0a2a63);color:#fff;border-radius:26px;padding:40px;text-align:center}
.cs-cta h2{color:#fff}.cs-cta p{color:#cfe0ff;margin:0 auto 18px;max-width:52ch}
@media(max-width:600px){.cs-hero{padding:56px 0 48px}.cs-sec{padding:44px 0}}
`;

export default function ComingSoon() {
  return (<>
    <style dangerouslySetInnerHTML={{ __html: css }} />
    <section className="cs-hero"><div className="wrap">
      <span className="tag">Launching soon</span>
      <h1>Where talent meets opportunity.</h1>
      <p className="lead">Hire freelancers. Sell digital products. Find jobs and internships. Grow online. Astra Nexora is opening step by step. Leave your email and we will write to you once, when the doors open.</p>
      <form id="notify" className="cs-form">
        <input type="email" name="email" required placeholder="Your email address" aria-label="Email address" />
        <button className="btn" type="submit">Notify me</button>
      </form>
      <p id="notify-msg" className="cs-note" role="status" />
      <div className="cs-links"><Link href="/pricing">Pricing</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link></div>
    </div></section>

    <section className="cs-sec"><div className="wrap">
      <h2>One place for work, products and hiring</h2>
      <p className="cs-sub">Everything below is being built and tested. Here is what you will be able to do.</p>
      <div className="cs-grid">{PILLARS.map((p) => (<div className="cs-card" key={p.t}><div className="cs-ic">{ICONS[p.i]}</div><h3>{p.t}</h3><p>{p.d}</p></div>))}</div>
    </div></section>

    <section className="cs-sec soft"><div className="wrap">
      <h2>How it works</h2>
      <p className="cs-sub">Simple steps, no surprises.</p>
      <div className="cs-grid">{STEPS.map((s) => (<div className="cs-card cs-step" key={s.n}><div className="cs-num">{s.n}</div><div><h3>{s.t}</h3><p>{s.d}</p></div></div>))}</div>
    </div></section>

    <section className="cs-sec"><div className="wrap">
      <h2>Built to be trusted</h2>
      <p className="cs-sub">A new platform has to earn trust. These are the rules we are building around.</p>
      <div className="cs-grid">{TRUST.map((p) => (<div className="cs-card" key={p.t}><div className="cs-ic">{ICONS[p.i]}</div><h3>{p.t}</h3><p>{p.d}</p></div>))}</div>
    </div></section>

    <section className="cs-sec"><div className="wrap"><div className="cs-cta">
      <h2>Have a project or a question today?</h2>
      <p>You do not need to wait. Write to us and a person will reply.</p>
      <div className="cs-links" style={{ justifyContent: "center" }}><a href="mailto:astranexora.connect@gmail.com">astranexora.connect@gmail.com</a><Link href="/contact">Contact page</Link></div>
    </div></div></section>

    <script dangerouslySetInnerHTML={{ __html: `document.getElementById('notify').addEventListener('submit',async function(e){e.preventDefault();var m=document.getElementById('notify-msg');try{var r=await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({_form:'newsletterForm',email:this.email.value})});m.textContent=r.ok?'Thank you. We will email you once, when we open.':'Please check the email address and try again.';if(r.ok)this.reset()}catch(x){m.textContent='Could not send. Please try again.'}})` }} />
  </>);
}
