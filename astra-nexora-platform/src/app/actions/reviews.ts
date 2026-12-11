"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";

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
