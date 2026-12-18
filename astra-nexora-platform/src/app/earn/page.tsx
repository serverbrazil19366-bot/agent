import Link from "next/link";
import { getSetting } from "@/lib/settings";
import { FREE_POSTINGS, PRICE_JOB, PRICE_INTERNSHIP } from "@/lib/jobs";

export const metadata = { title: "Earn with Astra Nexora", description: "Ways to earn: sell your tools and templates, offer freelance services, get featured." };
export default async function Earn() {
  const pct = await getSetting("commission.marketplace_pct");
  const fpct = await getSetting("commission.freelancer_project_pct");
  const fmin = await getSetting("fee.freelancer_min_rupees");
  const ways = [
    ["Offer your services", "Build a free portfolio, list up to 3 priced packages (for example Logo design, 5 page website) and let clients hire you straight from your page. You keep 100% of your price: the client pays our fee on top, and your money is held safely until they confirm the work.", "Free to list. You keep 100% of your price", "/become-a-freelancer", "Create my portfolio"],
    ["Sell templates and resources", "Upload a template, checklist, sheet or guide. We review it, publish it in the Digital Store and unlock the download for each buyer.", `We keep ${pct}% of each sale`, "/sell", "Start selling"],
    ["Sell a tool or web app", "Built something useful? List it in the Marketplace with a link and a clear description. Buyers pay, you get paid after our check.", `We keep ${pct}% of each sale`, "/sell", "List my tool"],
    ["Get a client through us", "Clients also send project requests to us. We match them with freelancers who have a complete portfolio and good reviews. Client contact details are shared with you once the client has paid.", "Complete portfolios come first", "/freelancers", "See the directory"],
    ["Advertise your business", "Put your brand in front of people who visit the Marketplace, Digital Store and Insights.", "Simple placements", "/advertise", "See options"],
  ];
  const steps = [["Create a free account", "Sign up with your email. No fee to join."], ["Set up what you offer", "A freelancer portfolio, a template, a tool or a service package."], ["Our team reviews it", "We check every profile and listing before it goes live."], ["Get paid safely", "The client pays first and the money is held. You are paid after the work or download is confirmed."]];
  return (<>
    <section className="ehero"><div className="wrap" style={{ maxWidth: 980 }}>
      <span className="tag">Earn with Astra Nexora</span>
      <h1>Ways to earn here</h1>
      <p className="lead">Offer your skills, sell what you build, or get clients through us. Pick one or use all of them. Everything starts with a free account.</p>
      <p className="row"><Link className="btn" href="/become-a-freelancer">Join as a freelancer</Link><Link className="btn ghost" href="/sell">Start selling</Link></p>
    </div></section>
    <section className="section"><div className="wrap" style={{ maxWidth: 980 }}>
      <div className="grid g2">{ways.map(([t, d, fee, href, cta], i) => <div className="card eway" key={t}><span className="enum">{i + 1}</span><h3>{t}</h3><p>{d}</p><p><span className="tag">{fee}</span></p><p><Link className="btn" href={href}>{cta}</Link></p></div>)}</div>
      <h2 style={{ marginTop: 44 }}>What it costs</h2>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card"><h3>Joining</h3><p><b>Free.</b> Creating an account, a freelancer profile or a seller account costs nothing.</p></div>
        <div className="card"><h3>Freelancers</h3><p><b>You keep 100% of your price.</b> The client pays our service fee on top ({fpct}% of the price, minimum Rs {fmin}).</p></div>
        <div className="card"><h3>Selling templates and tools</h3><p>We keep {pct}% of each sale. Your share is released after a 7-day hold and our check.</p></div>
        <div className="card"><h3>Employers posting jobs</h3><p>Your first {FREE_POSTINGS} postings are free. After that: Rs {PRICE_JOB} for a job and Rs {PRICE_INTERNSHIP} for an internship, for 30 days. Paid postings open soon. Applying is always free for job seekers.</p></div>
      </div>
      <h2 style={{ marginTop: 44 }}>How it works</h2>
      <div className="grid g2" style={{ marginTop: 14 }}>{steps.map(([t, d], i) => <div className="estep" key={t}><span>{i + 1}</span><div><strong>{t}</strong><p>{d}</p></div></div>)}</div>
      <p className="muted" style={{ marginTop: 28 }}>We never promise income. What you earn depends on your work, your price and your reviews. Payouts are recorded by our team after each paid order.</p>
    </div></section></>);
}
