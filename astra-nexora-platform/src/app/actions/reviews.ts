"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { audit, notifyAdmins } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";

const enc = (s: string) => encodeURIComponent(s);
export async function submitReview(fd: FormData) {
  const u = await requireUser("/dashboard");
  const projectId = String(fd.get("projectId")); const rating = Number(fd.get("rating")); const body = String(fd.get("body") || "").trim().slice(0, 1000);
  if (!(rating >= 1 && rating <= 5)) redirect("/dashboard?error=" + enc("Choose a rating from 1 to 5."));
  const p = await db.project.findUnique({ where: { id: projectId }, include: { assignments: { where: { status: "ACCEPTED" } } } });
  // only the customer who owns a COMPLETED project can review, once
  if (!p || p.status !== "COMPLETED" || (p.customerId !== u.id && p.contactEmail !== u.email.toLowerCase()) || !p.assignments[0]) redirect("/dashboard?error=" + enc("You cannot review this project."));
  try {
    await db.review.create({ data: { userId: u.id, projectId, freelancerId: p.assignments[0].freelancerId, rating, body: body || null } });
  } catch { redirect("/dashboard?error=" + enc("You already reviewed this project.")); }
  redirect("/dashboard?ok=" + enc("Thanks. Your review will appear after approval."));
}
export async function adminReviewReview(fd: FormData) {
  const a = await requireRole("ADMIN", "/admin/reviews");
  const id = String(fd.get("id")); const d = String(fd.get("decision"));
  if (d === "approve") await db.review.update({ where: { id }, data: { approved: true } });
  else if (d === "delete") await db.review.delete({ where: { id } });
  await audit(a.id, `review.${d}`, "Review", id);
  redirect("/admin/reviews");
}

/** A signed-in visitor leaves a review on a freelancer's portfolio. Saved unapproved; admin approves. */
export async function reviewFreelancer(fd: FormData) {
  const slug = String(fd.get("slug") || "");
  const back = `/freelancers/${encodeURIComponent(slug)}`;
  const u = await requireUser(back);
  const rating = Number(fd.get("rating")); const body = String(fd.get("body") || "").trim().slice(0, 800);
  if (!(rating >= 1 && rating <= 5)) redirect(`${back}?rv=${enc("Choose a rating from 1 to 5.")}#reviews-form`);
  if (body.length < 10) redirect(`${back}?rv=${enc("Please write at least a short sentence about your experience.")}#reviews-form`);
  if (!rateLimit(`rv:${u.id}`, 5, 60 * 60_000)) redirect(`${back}?rv=${enc("Too many reviews. Try again later.")}#reviews-form`);
  const f = await db.freelancerProfile.findUnique({ where: { slug }, select: { id: true, userId: true, status: true, headline: true, user: { select: { name: true } } } });
  if (!f || f.status !== "APPROVED") redirect("/freelancers");
  if (f.userId === u.id) redirect(`${back}?rv=${enc("You cannot review your own portfolio.")}#reviews-form`);
  const dup = await db.review.findFirst({ where: { userId: u.id, freelancerId: f.id, projectId: null } });
  if (dup) redirect(`${back}?rv=${enc("You already reviewed this freelancer.")}#reviews-form`);
  await db.review.create({ data: { userId: u.id, freelancerId: f.id, rating, body } });
  await notifyAdmins("New freelancer review to approve", `${u.name} reviewed ${f.user.name} (${rating}/5).`, "/admin/reviews");
  redirect(`${back}?rv=${enc("Thank you. Your review will show after our team checks it.")}#reviews-form`);
}
