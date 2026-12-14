"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { csv, freelancerSchema, slugify } from "@/lib/validators";
import { RESERVED } from "@/lib/portfolio";
import { audit } from "@/lib/audit";

const enc = encodeURIComponent;

export async function applyFreelancer(fd: FormData) {
  const user = await requireUser("/become-a-freelancer");
  const parsed = freelancerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/become-a-freelancer?error=" + enc(parsed.error.issues[0].message));
  const d = parsed.data;
  await db.user.update({ where: { id: user.id }, data: { phone: d.phone.replace(/[^\d+]/g, "") } });
  const existing = await db.freelancerProfile.findUnique({ where: { userId: user.id } });
  const data = {
    headline: d.headline, category: d.category, about: d.about, skills: csv(d.skills), services: csv(d.services),
    experienceYears: d.experienceYears, pricingType: d.pricingType, rateMinor: d.rate ? d.rate * 100 : null,
    location: d.location || null, links: { portfolio: d.portfolioUrl || null, linkedin: d.linkedin || null },
  };
  if (existing) {
    await db.freelancerProfile.update({ where: { id: existing.id }, data: { ...data, status: existing.status === "APPROVED" ? "APPROVED" : "PENDING" } });
  } else {
    let slug = slugify(user.name); if (RESERVED.includes(slug) || slug.length < 3) slug += "-pro"; let n = 1;
    while (await db.freelancerProfile.findUnique({ where: { slug } })) slug = `${slugify(user.name)}-${++n}`;
    await db.freelancerProfile.create({ data: { ...data, userId: user.id, slug } });
    await db.userRole.upsert({ where: { userId_role: { userId: user.id, role: "FREELANCER" } }, update: {}, create: { userId: user.id, role: "FREELANCER" } });
  }
  await audit(user.id, "freelancer.apply", "FreelancerProfile", existing?.id);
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
