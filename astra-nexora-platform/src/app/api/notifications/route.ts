import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

const H = { "Cache-Control": "no-store" };
export async function GET() {
  const u = await getUser();
  if (!u) return NextResponse.json({ items: null }, { headers: H });
  const [rows, unread] = await Promise.all([db.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 8 }), db.notification.count({ where: { userId: u.id, readAt: null } })]);
  return NextResponse.json({ unread, items: rows.map((n) => ({ title: n.title, body: n.body, href: n.href, read: !!n.readAt })) }, { headers: H });
}
export async function POST() {
  const u = await getUser();
  if (!u) return NextResponse.json({ ok: false }, { status: 401 });
  await db.notification.updateMany({ where: { userId: u.id, readAt: null }, data: { readAt: new Date() } });
  return NextResponse.json({ ok: true }, { headers: H });
}
