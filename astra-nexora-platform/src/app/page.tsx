import Link from "next/link";

export default function Home() {
  return (<>
    <section className="hero"><div className="wrap">
      <span className="tag">Astra Nexora platform</span>
      <h1 style={{ marginTop: 14 }}>Everything you need to build, launch and grow digitally.</h1>
      <p className="lead">Submit a project and our team matches it with a vetted freelancer, or browse approved professionals and talk to them directly.</p>
      <div className="row"><Link className="btn" href="/projects/submit">Submit your project</Link><Link className="btn ghost" href="/freelancers">Find freelancers</Link></div>
    </div></section>
    <section className="section"><div className="wrap">
      <h2>What works today</h2>
      <div className="grid g3">
        <div className="card"><span className="tag live">Open</span><h3>Project submission</h3><p>Describe what you need. We review it, assign a suitable freelancer and keep you updated.</p><Link href="/projects/submit">Submit a project</Link></div>
        <div className="card"><span className="tag live">Open</span><h3>Freelancer directory</h3><p>Browse approved profiles, skills and portfolios.</p><Link href="/freelancers">Browse freelancers</Link></div>
        <div className="card"><span className="tag live">Open</span><h3>Join as a freelancer</h3><p>Create a professional profile. Profiles are reviewed before they go public.</p><Link href="/become-a-freelancer">Apply</Link></div>
      </div>
    </div></section>
    <section className="section soft"><div className="wrap">
      <h2>Coming next</h2>
      <div className="grid g3">
        <div className="card"><span className="tag plan">Planned</span><h3>Digital Store</h3><p>Templates, e-books and resources. Payments and downloads are not available yet.</p></div>
        <div className="card"><span className="tag plan">Planned</span><h3>Seller marketplace</h3><p>Sellers will be able to list digital products after approval.</p></div>
        <div className="card"><span className="tag plan">Planned</span><h3>Portfolio websites and hosting</h3><p>Currently handled as a managed service. <Link href="/projects/submit">Ask us</Link>.</p></div>
      </div>
    </div></section>
  </>);
}
