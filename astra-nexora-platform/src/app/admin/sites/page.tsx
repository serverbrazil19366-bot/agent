import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { createSite, updateSite } from "../../actions/sites";
import { Flash } from "@/components/Shell";

export const metadata = { title: "Portfolio sites (admin)", robots: { index: false } };
export default async function AdminSites({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/sites");
  const sp = await searchParams;
  const list = await db.portfolioSite.findMany({ orderBy: { createdAt: "desc" } });
  return (<section className="section"><div className="wrap">
    <h1>Portfolio sites, hosting and domains</h1><p className="muted">Manual records. Customers see their own sites on their dashboard.</p><Flash ok={sp.ok} error={sp.error} />
    <form className="stack" action={createSite}>
      <label>Customer name<input name="customerName" required /></label>
      <label>Customer email (matches their account)<input name="customerEmail" type="email" required /></label>
      <label>Plan or description<input name="plan" required placeholder="e.g. Portfolio site, yearly" /></label>
      <label>Subdomain (optional)<input name="subdomain" placeholder="client-name" /></label>
      <label>Custom domain (optional)<input name="customDomain" placeholder="example.com" /></label>
      <label>Renewal date<input name="renewsAt" type="date" /></label>
      <label>Notes<textarea name="notes" maxLength={1000} /></label>
      <button className="btn" type="submit">Add site</button>
    </form>
    <h2 style={{ marginTop: 32 }}>All sites</h2>
    <table><thead><tr><th>Customer</th><th>Plan</th><th>Domain</th><th>Status and renewal</th></tr></thead><tbody>
      {list.map((s) => (<tr key={s.id}><td>{s.customerName}<br /><small>{s.customerEmail}</small></td><td>{s.plan}</td><td>{s.customDomain || s.subdomain || "n/a"}</td>
        <td><form action={updateSite} className="row"><input type="hidden" name="id" value={s.id} />
          <select name="hostingStatus" defaultValue={s.hostingStatus}><option value="setup">Setup</option><option value="live">Live</option><option value="suspended">Suspended</option></select>
          <input name="renewsAt" type="date" defaultValue={s.renewsAt?.toISOString().slice(0, 10)} /><button className="btn ghost small" type="submit">Save</button></form></td></tr>))}
    </tbody></table>
  </div></section>);
}
