import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Flash } from "@/components/Shell";
import { sendNewsletter } from "../../actions/newsletter";

export const metadata = { title: "Newsletter (admin)", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Newsletter({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireRole("ADMIN", "/admin/newsletter"); const sp = await searchParams;
  const n = await db.newsletterSubscriber.count({ where: { unsubscribedAt: null } });
  return (<section className="section"><div className="wrap" style={{ maxWidth: 720 }}><h1>Newsletter</h1><Flash ok={sp.ok} error={sp.error} />
    <p className="lead">{n} active subscriber(s). Every email carries an unsubscribe link. Send only useful, honest updates.</p>
    <form className="stack" action={sendNewsletter}>
      <label>Subject<input name="subject" required minLength={4} maxLength={150} /></label>
      <label>Message (plain text)<textarea name="body" required minLength={20} maxLength={10000} style={{ minHeight: 220 }} /></label>
      <label className="check"><input type="checkbox" name="confirm" /><span>Send this to all {n} subscribers now.</span></label>
      <button className="btn" type="submit">Send newsletter</button></form>
  </div></section>);
}
