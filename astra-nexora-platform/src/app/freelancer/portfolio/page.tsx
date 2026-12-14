import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { savePortfolioDesign, addPortfolioProject, deletePortfolioProject } from "../../actions/portfolio";
import { Flash } from "@/components/Shell";
import { getSetting } from "@/lib/settings";
import { TEMPLATES, SECTION_LABEL, readSections, readPackages, ROOT_DOMAIN } from "@/lib/portfolio";

export const metadata = { title: "Build your portfolio", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Builder({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const u = await requireRole("FREELANCER", "/freelancer/portfolio");
  const feePct = await getSetting("commission.freelancer_project_pct");
  const p = await db.freelancerProfile.findUnique({ where: { userId: u.id }, include: { portfolio: { orderBy: [{ sortOrder: "desc" }, { createdAt: "desc" }] } } });
  if (!p) return null;
  const links = (p.links ?? {}) as Record<string, string | null>;
  const secs = readSections(p.sections);
  const checks = [["Photo", !!p.photoKey], ["Cover image", !!p.coverKey], ["3 or more projects", p.portfolio.length >= 3], ["Contact links", !!(links.whatsapp || links.linkedin)]];
  const pkgs = readPackages(p.packages);
  checks.push(["A service package with a price", pkgs.length > 0]);
  const done = checks.filter((c) => c[1]).length;
  return (<>
    <link rel="stylesheet" href="/css/portfolio.css" precedence="default" />
    <section className="section"><div className="wrap">
      <h1>Build your portfolio</h1>
      <ol className="pb-steps"><li>Address</li><li>Photos</li><li>Look</li><li>Prices</li><li>Projects</li><li>Go live</li></ol>
      <p>Pick a template, add your photo and projects. Clients see this page when they open your card in the directory. Status: <span className="tag">{p.status}</span> {p.status === "PENDING" && "Our team reviews it first, usually within a day."}</p>
      <Flash ok={sp.ok} error={sp.error} />
      <div className="pb">
        <div>
          <form action={savePortfolioDesign} encType="multipart/form-data">
            <div className="pb-card"><h2>1. Your address</h2>
              <p className="pb-addr">{p.slug}.{ROOT_DOMAIN}</p>
              <label>Choose your name<input name="slug" defaultValue={p.slug} pattern="[a-z0-9\-]{3,40}" minLength={3} maxLength={40} /></label>
              <p className="muted">Lowercase letters, numbers and hyphens. Before our domain goes live, your page opens at <Link href={`/freelancers/${p.slug}`}>/freelancers/{p.slug}</Link>.</p></div>
            <div className="pb-card"><h2>2. Photos</h2>
              <label>Profile photo (face, square works best)<input type="file" name="photo" accept="image/png,image/jpeg,image/webp" /></label>
              <label>Cover image (wide, optional)<input type="file" name="cover" accept="image/png,image/jpeg,image/webp" /></label>
              <p className="muted">PNG, JPG or WebP. Use your own real photos. Clients trust a real face.</p></div>
            <div className="pb-card"><h2>3. Template and colour</h2>
              <div className="pb-tpls">{TEMPLATES.map((t) => <label key={t.id}><input type="radio" name="template" value={t.id} defaultChecked={p.template === t.id} /><span className={`pb-thumb pb-thumb-${t.id}`}><i /><i /><i /></span><b>{t.name}</b>{t.note}</label>)}</div>
              <label style={{ marginTop: 12 }}>Accent colour<input type="color" name="accent" defaultValue={p.accent} /></label></div>
            <div className="pb-card"><h2>4. Sections</h2><p className="muted">Show or hide each section and set the order (1 is first).</p>
              {secs.map((s, i) => <div className="pb-sec" key={s.id}><input type="number" name={`pos_${s.id}`} defaultValue={i + 1} min={1} max={6} aria-label={`${SECTION_LABEL[s.id]} position`} /><label className="check"><input type="checkbox" name={`show_${s.id}`} defaultChecked={s.show} /><span>{SECTION_LABEL[s.id]}</span></label></div>)}</div>
            <div className="pb-card"><h2>5. Services and prices</h2><p className="muted">This is how you earn. Add up to 3 packages. Clients see the price and a "Hire for this" button. Leave blank what you do not need.</p>
              <p className="pb-fee"><b>You keep 100% of the price you set.</b> The client pays your price plus our {feePct}% service fee on top, so Rs 10,000 from you becomes Rs {(10000 * (1 + feePct / 100)).toLocaleString("en-IN")} for the client. The money is held safely until the client confirms the work, then paid to you. Not sure what to charge? Try our free <a href="/marketplace/freelance-rate-calculator" target="_blank">rate calculator</a> and compare with what other freelancers in your field list.</p>
              {[0, 1, 2].map((i) => { const x = pkgs[i]; return <div className="pb-pk" key={i}><b>Package {i + 1}</b>
                <label>Name<input name={`pk_title_${i}`} maxLength={60} defaultValue={x?.title ?? ""} placeholder={["Logo design", "5 page website", "Social media setup"][i]} /></label>
                <div className="pb-pk-row"><label>Your price (Rs)<input type="number" min={0} name={`pk_price_${i}`} defaultValue={x?.price || ""} /></label><label>Delivery (days)<input type="number" min={0} name={`pk_days_${i}`} defaultValue={x?.days || ""} /></label></div>
                <label>What is included<input name={`pk_text_${i}`} maxLength={300} defaultValue={x?.text ?? ""} placeholder="What the client gets" /></label></div>; })}</div>
            <div className="pb-card"><h2>6. Contact</h2>
              <label>Message above the Hire button (optional)<input name="contactNote" maxLength={200} defaultValue={p.contactNote ?? ""} /></label>
              <label>WhatsApp number with country code (shown publicly, optional)<input name="l_whatsapp" defaultValue={links.whatsapp ?? ""} placeholder="+91..." /></label>
              {["portfolio", "linkedin", "github", "behance", "instagram", "youtube"].map((k) => <label key={k}>{k[0].toUpperCase() + k.slice(1)} link<input name={`l_${k}`} type="url" defaultValue={links[k] ?? ""} placeholder="https://" /></label>)}</div>
            <button className="btn" type="submit">Save design</button> <Link className="btn ghost" href="/become-a-freelancer">Edit profile details</Link>
          </form>

          <div className="pb-card" id="projects" style={{ marginTop: 24 }}><h2>7. Projects ({p.portfolio.length})</h2>
            {p.portfolio.map((x) => <div className="pb-proj" key={x.id}><span style={{ display: "flex", gap: 12, alignItems: "center" }}>{x.imageKey && <img src={`/api/pf/${x.imageKey}`} alt="" />}<b>{x.title}</b></span>
              <form action={deletePortfolioProject}><input type="hidden" name="id" value={x.id} /><button className="btn ghost small" type="submit">Remove</button></form></div>)}
            <form action={addPortfolioProject} encType="multipart/form-data" className="stack" style={{ marginTop: 14 }}>
              <label>Project title<input name="title" required minLength={2} maxLength={100} /></label>
              <label>What you did (2 or 3 lines)<textarea name="description" maxLength={600} /></label>
              <label>Link (optional)<input name="url" type="url" placeholder="https://" /></label>
              <label>Skills used (comma separated)<input name="tags" maxLength={200} /></label>
              <label>Project image or screenshot<input type="file" name="image" accept="image/png,image/jpeg,image/webp" /></label>
              <button className="btn" type="submit">Add project</button></form></div>
        </div>
        <aside className="pb-prev">
          <div className="pb-card"><h2>Profile strength: {done} of {checks.length}</h2>{checks.map(([l, ok]) => <p key={String(l)} style={{ margin: "4px 0" }}>{ok ? "Done" : "To do"}: {String(l)}</p>)}</div>
          <h2 style={{ fontSize: 17 }}>Live preview</h2>
          <iframe src={`/freelancers/${p.slug}?embed=1`} title="Portfolio preview" />
        </aside>
      </div>
    </div></section></>);
}
