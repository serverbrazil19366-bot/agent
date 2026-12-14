import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { getSetting } from "@/lib/settings";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";

export const metadata = { title: "Fees (admin)", robots: { index: false } };
export const dynamic = "force-dynamic";
async function save(fd: FormData) {
  "use server";
  const a = await requireRole("ADMIN", "/admin/settings");
  for (const key of ["commission.freelancer_project_pct", "commission.marketplace_pct"]) {
    const v = Number(fd.get(key)); if (!(v >= 0 && v <= 50)) redirect("/admin/settings?error=" + encodeURIComponent("Fees must be between 0 and 50 percent."));
    await db.platformSetting.upsert({ where: { key }, update: { value: v }, create: { key, value: v } });
  }
  await audit(a.id, "settings.fees", "PlatformSetting");
  revalidatePath("/", "layout"); redirect("/admin/settings?ok=" + encodeURIComponent("Saved."));
}
export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/settings"); const sp = await searchParams;
  const f = await getSetting("commission.freelancer_project_pct"), m = await getSetting("commission.marketplace_pct");
  return (<section className="section"><div className="wrap" style={{ maxWidth: 640 }}><h1>Fees</h1><Flash ok={sp.ok} error={sp.error} />
    <form className="stack" action={save}>
      <label>Freelancer service fee (%)<input name="commission.freelancer_project_pct" type="number" step="0.5" min={0} max={50} defaultValue={f} /></label>
      <p className="muted">Added on top of the freelancer's price. The client pays price + fee, and the freelancer keeps their full price.</p>
      <label>Marketplace and Digital Store fee (%)<input name="commission.marketplace_pct" type="number" step="0.5" min={0} max={50} defaultValue={m} /></label>
      <p className="muted">Kept from each paid product sale. The seller receives the rest. Applies to new orders only.</p>
      <button className="btn" type="submit">Save fees</button></form></div></section>);
}
