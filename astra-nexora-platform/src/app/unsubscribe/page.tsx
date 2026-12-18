import { db } from "@/lib/db";

export const metadata = { title: "Unsubscribe", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Unsub({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const r = t ? await db.newsletterSubscriber.updateMany({ where: { unsubToken: t }, data: { unsubscribedAt: new Date() } }) : { count: 0 };
  return (<section className="section"><div className="wrap" style={{ maxWidth: 520 }}><h1>{r.count ? "You are unsubscribed" : "Link not valid"}</h1>
    <p>{r.count ? "You will not get our newsletter any more." : "This unsubscribe link is not valid. Write to astranexora.connect@gmail.com and we will remove you."}</p></div></section>);
}
