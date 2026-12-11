"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";

const enc = (s: string) => encodeURIComponent(s);
const schema = z.object({
  customerName: z.string().trim().min(2).max(100), customerEmail: z.string().trim().toLowerCase().email(),
  plan: z.string().trim().min(2).max(80), subdomain: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{0,40}$/).optional().or(z.literal("")),
  customDomain: z.string().trim().toLowerCase().max(120).optional().or(z.literal("")), renewsAt: z.string().optional(), notes: z.string().trim().max(1000).optional(),
});
export async function createSite(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/sites");
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect("/admin/sites?error=" + enc(p.error.issues[0].message));
  const d = p.data;
  if (d.subdomain && (await db.portfolioSite.findUnique({ where: { subdomain: d.subdomain } }))) redirect("/admin/sites?error=" + enc("Subdomain already used."));
  const s = await db.portfolioSite.create({ data: { customerName: d.customerName, customerEmail: d.customerEmail, plan: d.plan, subdomain: d.subdomain || null, customDomain: d.customDomain || null, renewsAt: d.renewsAt ? new Date(d.renewsAt) : null, notes: d.notes || null } });
  await audit(a.id, "site.create", "PortfolioSite", s.id);
  redirect("/admin/sites?ok=" + enc("Site added"));
}
export async function updateSite(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/sites");
  const id = String(fd.get("id")); const status = String(fd.get("hostingStatus"));
  if (!["setup", "live", "suspended"].includes(status)) redirect("/admin/sites");
  const r = String(fd.get("renewsAt") || "");
  await db.portfolioSite.update({ where: { id }, data: { hostingStatus: status, renewsAt: r ? new Date(r) : null } });
  await audit(a.id, "site.update", "PortfolioSite", id);
  redirect("/admin/sites?ok=" + enc("Updated"));
}
