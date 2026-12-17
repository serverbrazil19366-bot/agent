import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Launching soon",
  description: "Astra Nexora is a digital hub where freelancers, businesses and digital product sellers meet. Accounts and marketplace open soon.",
};

export default function ComingSoon() {
  return (
    <section className="section"><div className="wrap" style={{ maxWidth: 760 }}>
      <span className="tag plan">Launching soon</span>
      <h1 style={{ marginTop: 14 }}>Where talent meets opportunity.</h1>
      <p className="lead">Astra Nexora is a digital hub: hire freelancers, sell digital products and grow online. Registration, ordering and the marketplace are being opened step by step. The rest of the website, including our services, pricing and policies, is open to read.</p>
      <div className="grid g3" style={{ marginTop: 24 }}>
        <div className="card"><h3>Hire freelancers</h3><p>Describe a project and get matched with a reviewed professional.</p></div>
        <div className="card"><h3>Sell digital products</h3><p>Templates, e-books and resources from approved sellers.</p></div>
        <div className="card"><h3>Grow online</h3><p>Marketing, websites and automation, delivered remotely from Tamil Nadu.</p></div>
      </div>
      <h2 style={{ marginTop: 32 }}>Need something now?</h2>
      <p>Write to <a href="mailto:info.astranexora@gmail.com">info.astranexora@gmail.com</a> or use the <Link href="/contact">contact page</Link>. You can also read our <Link href="/pricing">pricing</Link>, <Link href="/terms">terms</Link>, <Link href="/privacy">privacy policy</Link> and <Link href="/refund-policy">refund policy</Link>.</p>
      <h2 style={{ marginTop: 24 }}>Get a note when we open</h2>
      <form id="notify" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input type="email" name="email" required placeholder="you@example.com" aria-label="Email" style={{ flex: "1 1 240px", padding: 10 }} />
        <button className="btn" type="submit">Notify me</button>
      </form>
      <p id="notify-msg" role="status" />
      <script dangerouslySetInnerHTML={{ __html: `document.getElementById('notify').addEventListener('submit',async function(e){e.preventDefault();var m=document.getElementById('notify-msg');try{var r=await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({_form:'newsletterForm',email:this.email.value})});m.textContent=r.ok?'Thanks. We will email you once, when we open.':'Please check the email address and try again.';if(r.ok)this.reset()}catch(x){m.textContent='Could not send. Please try again.'}})` }} />
    </div></section>
  );
}
