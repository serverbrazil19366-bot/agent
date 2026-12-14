import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { getSetting } from "@/lib/settings";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";

export const metadata = { title: "Fees (admin)", robots: { index: false } };
export const dynamic = "force-dynamic";
async function save(fd: FormData) {
  "use server";
  const a = await requireRole("ADMIN", "/admin/settings");
  for (const key of ["commission.freelancer_project_pct", "commission.marketplace_pct", "payout.hold_days", "fee.freelancer_min_rupees"] as const) {
    const v = Number(fd.get(key)); if (!(v >= 0 && v <= (key === "fee.freelancer_min_rupees" ? 5000 : key === "payout.hold_days" ? 60 : 50))) redirect("/admin/settings?error=" + encodeURIComponent("Please check the numbers. Fees are 0 to 50 percent, hold days 0 to 60."));
    await db.platformSetting.upsert({ where: { key }, update: { value: v }, create: { key, value: v } });
  }
  await audit(a.id, "settings.fees", "PlatformSetting");
  revalidatePath("/", "layout"); redirect("/admin/settings?ok=" + encodeURIComponent("Saved."));
}
async function testMail() {
  "use server";
  const a = await requireRole("ADMIN", "/admin/settings");
  const row = await db.user.findUnique({ where: { id: a.id }, select: { email: true } });
  if (!process.env.SMTP_URL) redirect("/admin/settings?error=" + encodeURIComponent("SMTP is not set. Add SMTP_URL and MAIL_FROM to .env and restart."));
  const r = await sendEmail(row!.email, "Astra Nexora test email", "If you can read this, email sending works.");
  redirect(r.delivered ? "/admin/settings?ok=" + encodeURIComponent(`Test email sent to ${row!.email}. Check the inbox and spam.`) : "/admin/settings?error=" + encodeURIComponent("Sending failed. Check SMTP_URL, user, password and port. See the server log."));
}
export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/settings"); const sp = await searchParams;
  const f = await getSetting("commission.freelancer_project_pct"), m = await getSetting("commission.marketplace_pct"), hd = await getSetting("payout.hold_days"), mn = await getSetting("fee.freelancer_min_rupees");
  return (<section className="section"><div className="wrap" style={{ maxWidth: 640 }}><h1>Fees</h1><Flash ok={sp.ok} error={sp.error} />
    <form className="stack" action={save}>
      <label>Freelancer service fee (%)<input name="commission.freelancer_project_pct" type="number" step="0.5" min={0} max={50} defaultValue={f} /></label>
      <p className="muted">Added on top of the freelancer's price. The client pays price + fee, and the freelancer keeps their full price.</p>
      <label>Marketplace and Digital Store fee (%)<input name="commission.marketplace_pct" type="number" step="0.5" min={0} max={50} defaultValue={m} /></label>
      <p className="muted">Kept from each paid product sale. The seller receives the rest. Applies to new orders only.</p>
      <label>Minimum freelancer service fee (Rs)<input name="fee.freelancer_min_rupees" type="number" min={0} max={5000} defaultValue={mn} /></label>
      <p className="muted">So very small jobs still cover the payment gateway charge. Used only when the percentage fee is above zero.</p>
      <label>Seller payout hold (days)<input name="payout.hold_days" type="number" min={0} max={60} defaultValue={hd} /></label>
      <p className="muted">Product sales become payable to the seller this many days after payment, so refunds stay safe.</p>
      <button className="btn" type="submit">Save fees</button></form>
    <h2 style={{ marginTop: 30 }}>Email</h2>
    <p className="muted">{process.env.SMTP_URL ? "SMTP is set." : "SMTP is not set yet. Sign-in codes and order emails are not delivered until it is."}</p>
    <form action={testMail}><button className="btn ghost" type="submit">Send a test email to me</button></form>
  </div></section>);
}
