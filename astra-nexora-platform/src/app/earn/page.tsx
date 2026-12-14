import Link from "next/link";
import { getSetting } from "@/lib/settings";

export const metadata = { title: "Earn with Astra Nexora", description: "Ways to earn: sell your tools and templates, offer freelance services, get featured." };
export default async function Earn() {
  const pct = await getSetting("commission.marketplace_pct");
  const ways = [
    ["Offer your services", "Build a free portfolio, list up to 3 priced packages (for example Logo design, 5 page website) and let clients hire you straight from your page. You keep 100% of your price: the client pays our fee on top, and your money is held safely until they confirm the work.", "Free to list. You keep 100% of your price", "/become-a-freelancer", "Create my portfolio"],
    ["Sell templates and resources", "Upload a template, checklist, sheet or guide. We review it, publish it in the Digital Store and unlock the download for each buyer.", `We keep ${pct}% of each sale`, "/sell", "Start selling"],
    ["Sell a tool or web app", "Built something useful? List it in the Marketplace with a link and a clear description. Buyers pay, you get paid after our check.", `We keep ${pct}% of each sale`, "/sell", "List my tool"],
    ["Get a client through us", "Clients also send project requests to us. We match them with freelancers who have a complete portfolio and good reviews. Client contact details are shared with you once the client has paid.", "Complete portfolios come first", "/freelancers", "See the directory"],
    ["Advertise your business", "Put your brand in front of people who visit the Marketplace, Digital Store and Insights.", "Simple placements", "/advertise", "See options"],
  ];
  return (<section className="section"><div className="wrap" style={{ maxWidth: 980 }}>
    <h1>Ways to earn here</h1>
    <p className="lead">Pick one or use all of them. Everything starts with a free account.</p>
    <div className="grid g2" style={{ marginTop: 22 }}>{ways.map(([t, d, fee, href, cta]) => <div className="card" key={t}><h3>{t}</h3><p>{d}</p><p><span className="tag">{fee}</span></p><p><Link className="btn" href={href}>{cta}</Link></p></div>)}</div>
    <p className="muted" style={{ marginTop: 22 }}>We never promise income. What you earn depends on your work, your price and your reviews. Payouts are recorded by our team after each paid order.</p>
  </div></section>);
}
