import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Messages (admin)", robots: { index: false } };

async function toggle(fd: FormData) {
  "use server";
  await requireRole("ADMIN", "/admin/messages");
  const id = String(fd.get("id"));
  const m = await db.contactMessage.findUnique({ where: { id } });
  if (m) await db.contactMessage.update({ where: { id }, data: { handled: !m.handled } });
  revalidatePath("/admin/messages");
}

export default async function Messages() {
  await requireRole("ADMIN", "/admin/messages");
  const [list, subs] = await Promise.all([db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 }), db.newsletterSubscriber.count()]);
  return (<section className="section"><div className="wrap">
    <h1>Messages</h1><p className="muted">{subs} newsletter subscribers</p>
    {list.length === 0 && <p>No messages yet.</p>}
    {list.map((m) => (<div className="card" key={m.id} style={{ marginBottom: 14, opacity: m.handled ? 0.6 : 1 }}>
      <h3>{m.topic} <span className="tag">{m.handled ? "Handled" : "New"}</span></h3>
      <p className="muted">{m.name} · {m.email}{m.phone ? ` · ${m.phone}` : ""} · {m.createdAt.toLocaleString("en-IN")}</p>
      <pre style={{ whiteSpace: "pre-wrap", font: "inherit" }}>{m.message}</pre>
      <form action={toggle}><input type="hidden" name="id" value={m.id} /><button className="btn ghost small" type="submit">{m.source?.startsWith("hire:") ? (m.handled ? "Hide contact from freelancer" : "Share contact with freelancer") : (m.handled ? "Mark new" : "Mark handled")}</button></form>
    </div>))}
  </div></section>);
}
