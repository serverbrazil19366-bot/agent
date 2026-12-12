"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { saveFile, IMAGE_TYPES } from "@/lib/storage";
import { SECTION_IDS, TEMPLATES, validAccent, validSub } from "@/lib/portfolio";
import { rateLimit } from "@/lib/rate-limit";
import { csv } from "@/lib/validators";

const enc = encodeURIComponent;
const BACK = "/freelancer/portfolio";

async function saveImage(f: FormDataEntryValue | null, maxMb: number, fail: string): Promise<string | null> {
  if (!(f instanceof File) || f.size === 0) return null;
  const ext = IMAGE_TYPES[f.type];
  if (!ext || f.size > maxMb * 1024 * 1024) redirect(`${BACK}?error=${enc(`${fail}: PNG, JPG or WebP, up to ${maxMb} MB.`)}`);
  return saveFile(Buffer.from(await f.arrayBuffer()), ext);
}
async function mine() {
  const u = await requireRole("FREELANCER", BACK);
  const p = await db.freelancerProfile.findUnique({ where: { userId: u.id } });
  if (!p) redirect("/become-a-freelancer");
  return { u, p };
}

export async function savePortfolioDesign(fd: FormData) {
  const { p } = await mine();
  const template = String(fd.get("template") || "minimal");
  const tpl = TEMPLATES.some((t) => t.id === template) ? template : "minimal";
  const order = SECTION_IDS.map((id) => ({ id, pos: Number(fd.get(`pos_${id}`)) || 99, show: fd.get(`show_${id}`) === "on" })).sort((a, b) => a.pos - b.pos).map(({ id, show }) => ({ id, show }));
  const data: Record<string, unknown> = { template: tpl, accent: validAccent(String(fd.get("accent") || "")), sections: order, contactNote: String(fd.get("contactNote") || "").slice(0, 200) || null };
  const sub = String(fd.get("slug") || "").trim().toLowerCase();
  if (sub && sub !== p.slug) {
    if (!validSub(sub)) redirect(`${BACK}?error=${enc("Address must be 3 to 40 letters, numbers or hyphens, and not a reserved word.")}`);
    if (await db.freelancerProfile.findUnique({ where: { slug: sub } })) redirect(`${BACK}?error=${enc("That address is taken. Try another.")}`);
    data.slug = sub;
  }
  const photo = await saveImage(fd.get("photo"), 3, "Photo");
  const cover = await saveImage(fd.get("cover"), 4, "Cover");
  if (photo) data.photoKey = photo;
  if (cover) data.coverKey = cover;
  const links = { ...((p.links ?? {}) as Record<string, string | null>) };
  for (const k of ["portfolio", "linkedin", "github", "instagram", "behance", "youtube", "whatsapp"]) {
    const v = String(fd.get("l_" + k) || "").trim().slice(0, 200);
    if (k === "whatsapp") links[k] = v.replace(/[^\d+]/g, "") || null;
    else links[k] = /^https?:\/\//.test(v) ? v : null;
  }
  data.links = links;
  const pk = [0, 1, 2].map((i) => ({ title: String(fd.get(`pk_title_${i}`) || "").trim().slice(0, 60), price: Math.min(10_000_000, Math.max(0, Math.round(Number(fd.get(`pk_price_${i}`)) || 0))), days: Math.min(365, Math.max(0, Math.round(Number(fd.get(`pk_days_${i}`)) || 0))), text: String(fd.get(`pk_text_${i}`) || "").trim().slice(0, 300) })).filter((x) => x.title);
  data.packages = pk;
  await db.freelancerProfile.update({ where: { id: p.id }, data });
  redirect(`${BACK}?ok=${enc("Saved. Preview updated below.")}`);
}

const projectSchema = z.object({ title: z.string().trim().min(2).max(100), description: z.string().trim().max(600).optional(), url: z.string().trim().url().max(300).optional().or(z.literal("")), tags: z.string().trim().max(200).optional() });
export async function addPortfolioProject(fd: FormData) {
  const { p } = await mine();
  const parsed = projectSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect(`${BACK}?error=${enc("Give the project a title (2 to 100 characters). If you add a link, it must start with https://")}`);
  if ((await db.portfolioItem.count({ where: { freelancerId: p.id } })) >= 24) redirect(`${BACK}?error=${enc("You can add up to 24 projects.")}`);
  const imageKey = await saveImage(fd.get("image"), 4, "Project image");
  const d = parsed.data;
  await db.portfolioItem.create({ data: { freelancerId: p.id, title: d.title, description: d.description || null, url: d.url || null, imageKey, tags: csv(d.tags).slice(0, 6), sortOrder: Date.now() % 1_000_000 } });
  redirect(`${BACK}?ok=${enc("Project added.")}#projects`);
}
export async function deletePortfolioProject(fd: FormData) {
  const { p } = await mine();
  await db.portfolioItem.deleteMany({ where: { id: String(fd.get("id")), freelancerId: p.id } });
  redirect(`${BACK}?ok=${enc("Project removed.")}#projects`);
}

const hireSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(120), phone: z.string().trim().max(20).optional(), budget: z.string().trim().max(60).optional(), message: z.string().trim().min(20, "Please describe the work in at least 20 characters.").max(2000) });
export async function hireFreelancer(fd: FormData) {
  const slug = String(fd.get("slug"));
  const back = `/freelancers/${slug}/hire`;
  const h = await headers(); const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`hire:${ip}`, 6, 60 * 60_000)) redirect(`${back}?error=${enc("Too many requests. Please try again later.")}`);
  const parsed = hireSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect(`${back}?error=${enc(parsed.error.issues[0].message)}`);
  const f = await db.freelancerProfile.findFirst({ where: { slug, status: "APPROVED" }, include: { user: { select: { name: true } } } });
  if (!f) redirect("/freelancers");
  const d = parsed.data;
  await db.contactMessage.create({ data: { name: d.name, email: d.email, phone: d.phone || null, topic: `Hire ${f.user.name}`, message: `${d.budget ? `Budget: ${d.budget}\n\n` : ""}${d.message}`, source: `hire:${f.slug}` } });
  await db.notification.create({ data: { userId: f.userId, title: "New hiring request", body: `${d.name} wants to work with you. Our team will pass on the details shortly.`, href: "/freelancer" } });
  const admins = await db.userRole.findMany({ where: { role: "ADMIN" }, select: { userId: true } });
  if (admins.length) await db.notification.createMany({ data: admins.map((a) => ({ userId: a.userId, title: `Hire request for ${f.user.name}`, body: `${d.name} <${d.email}>`, href: "/admin/messages" })) });
  redirect(`${back}?sent=1`);
}
