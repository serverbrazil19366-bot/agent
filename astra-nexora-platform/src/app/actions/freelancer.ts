"use server";
import { reviewSubmission } from "@/lib/ai-review";
import { headers } from "next/headers";
import { signAgreement } from "@/lib/agreements";
import { TERMS_VERSION } from "@/lib/terms";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { csv, freelancerSchema, slugify } from "@/lib/validators";
import { RESERVED } from "@/lib/portfolio";
import { audit } from "@/lib/audit";
import { saveFile, IMAGE_TYPES } from "@/lib/storage";

const enc = encodeURIComponent;
async function saveImg(f: FormDataEntryValue | null, maxMb: number, label: string): Promise<string | null> {
  if (!(f instanceof File) || f.size === 0) return null;
  const ext = IMAGE_TYPES[f.type];
  if (!ext || f.size > maxMb * 1024 * 1024) redirect("/become-a-freelancer?error=" + enc(`${label}: PNG, JPG or WebP, up to ${maxMb} MB.`));
  return saveFile(Buffer.from(await f.arrayBuffer()), ext);
}

export async function applyFreelancer(fd: FormData) {
  const user = await requireUser("/become-a-freelancer");
  const parsed = freelancerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/become-a-freelancer?error=" + enc(parsed.error.issues[0].message));
  const d = parsed.data;
  const newPhone = d.phone.replace(/[^\d+]/g, "");
  const before = await db.user.findUnique({ where: { id: user.id }, select: { phone: true } });
  await db.user.update({ where: { id: user.id }, data: { phone: newPhone, ...(before?.phone !== newPhone ? { phoneVerifiedAt: null } : {}) } });
  const existing = await db.freelancerProfile.findUnique({ where: { userId: user.id } });
  const photo = await saveImg(fd.get("photo"), 3, "Profile photo");
  const cover = await saveImg(fd.get("cover"), 4, "Banner image");
  if (d.displayName !== user.name) await db.user.update({ where: { id: user.id }, data: { name: d.displayName } });
  const prevLinks = ((await db.freelancerProfile.findUnique({ where: { userId: user.id }, select: { links: true } }))?.links ?? {}) as Record<string, string | null>;
  const wa = String(fd.get("whatsapp") || "").replace(/[^\d+]/g, "");
  const data = {
    ...(photo ? { photoKey: photo } : {}), ...(cover ? { coverKey: cover } : {}),
    headline: d.headline, category: d.category, about: d.about, skills: csv(d.skills), services: csv(d.services),
    experienceYears: d.experienceYears, pricingType: d.pricingType, rateMinor: d.rate ? d.rate * 100 : null,
    location: d.location || null, links: { ...prevLinks, portfolio: d.portfolioUrl || null, linkedin: d.linkedin || null, instagram: d.instagram || null, github: d.github || null, behance: d.behance || null, youtube: d.youtube || null, whatsapp: wa || null },
  };
  if (existing) {
    await db.freelancerProfile.update({ where: { id: existing.id }, data: { ...data, status: existing.status === "APPROVED" ? "APPROVED" : "PENDING" } });
  } else {
    let slug = slugify(d.displayName); if (RESERVED.includes(slug) || slug.length < 3) slug += "-pro"; let n = 1;
    while (await db.freelancerProfile.findUnique({ where: { slug } })) slug = `${slugify(d.displayName)}-${++n}`;
    await db.freelancerProfile.create({ data: { ...data, userId: user.id, slug } });
    await db.userRole.upsert({ where: { userId_role: { userId: user.id, role: "FREELANCER" } }, update: {}, create: { userId: user.id, role: "FREELANCER" } });
  }
  const ai = await reviewSubmission("freelancer profile", `Headline: ${d.headline}\nCategory: ${d.category}\nAbout: ${d.about}\nSkills: ${d.skills}\nServices: ${d.services ?? ""}\nExperience: ${d.experienceYears} years`);
  if (ai) await db.freelancerProfile.update({ where: { userId: user.id }, data: { aiVerdict: ai.verdict, aiNote: ai.note } });
  const signedName = String(fd.get("signedName") || "").trim().slice(0, 80);
  if (signedName.length < 3) redirect("/become-a-freelancer?error=" + enc("Please type your full name as your signature."));
  if (!(await db.agreement.findFirst({ where: { userId: user.id, audience: "freelancer", termsVersion: TERMS_VERSION } })))
    await signAgreement({ userId: user.id, audience: "freelancer", signedName, ip: (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local", refType: "FreelancerProfile", refId: user.id, extra: [{ label: "Role", value: "Freelancer" }, { label: "Headline", value: d.headline }] });
  await audit(user.id, "freelancer.apply", "FreelancerProfile", existing?.id);
  if (before?.phone !== newPhone || !(await db.user.findUnique({ where: { id: user.id }, select: { phoneVerifiedAt: true } }))?.phoneVerifiedAt) redirect("/verify-phone?ok=" + enc("Profile saved. Verify your WhatsApp number next, then add your photo and projects."));
  redirect("/freelancer/portfolio?ok=" + enc("Profile saved. Now add your photo, projects and pick a template. It appears in the directory after our team approves it."));
}

export async function adminReviewFreelancer(fd: FormData) {
  const admin = await requireRole("ADMIN", "/admin/freelancers");
  const id = String(fd.get("id")); const decision = String(fd.get("decision"));
  const map = { approve: "APPROVED", reject: "REJECTED", suspend: "SUSPENDED" } as const;
  const status = map[decision as keyof typeof map];
  if (!status) redirect("/admin/freelancers");
  const f = await db.freelancerProfile.update({ where: { id }, data: { status, verified: status === "APPROVED" ? fd.get("verified") === "on" : false } });
  await db.notification.create({ data: { userId: f.userId, title: `Profile ${status.toLowerCase()}`, body: status === "APPROVED" ? "Your profile is now public in the directory." : "Your profile status changed.", href: "/freelancer" } });
  await audit(admin.id, `freelancer.${decision}`, "FreelancerProfile", id);
  redirect("/admin/freelancers?ok=" + enc("Updated"));
}
