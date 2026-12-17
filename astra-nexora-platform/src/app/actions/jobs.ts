"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, requireRole } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { jobSchema, profileSchema, verifyJob, uniqueJobSlug, JOB_DAYS } from "@/lib/jobs";
import { audit, notifyAdmins, notifyUser } from "@/lib/audit";

const enc = encodeURIComponent;

export async function postJob(fd: FormData) {
  const u = await requireUser("/jobs/post");
  if (fd.get("website")) redirect("/jobs");
  if (!rateLimit(`jobpost:${u.id}`, 5, 24 * 60 * 60_000)) redirect("/jobs/post?error=" + enc("You can post up to 5 jobs a day."));
  const p = jobSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect("/jobs/post?error=" + enc(p.error.issues[0].message));
  if (!fd.get("consent")) redirect("/jobs/post?error=" + enc("Please confirm the posting rules."));
  const d = p.data;
  const v = await verifyJob(d);
  const now = new Date();
  const job = await db.job.create({ data: {
    slug: await uniqueJobSlug(d.title, d.company), employerId: u.id, company: d.company, companyUrl: d.companyUrl || null, title: d.title, kind: d.kind,
    location: d.location, remote: !!d.remote, salary: d.salary || null, description: d.description, requirements: d.requirements || null,
    status: v.status, aiVerdict: v.verdict, aiNote: v.note,
    postedAt: v.status === "LIVE" ? now : null, expiresAt: v.status === "LIVE" ? new Date(now.getTime() + JOB_DAYS * 864e5) : null,
  } });
  await audit(u.id, "job.post", "Job", job.id, { status: v.status, verdict: v.verdict });
  if (v.status === "PENDING") await notifyAdmins("Job posting to review", `${d.title} at ${d.company}. ${v.note}`, "/admin/jobs");
  redirect(`/jobs/mine?ok=${enc(v.status === "LIVE" ? "Your posting is live." : v.status === "PENDING" ? "Your posting is waiting for a quick review." : "Your posting was not accepted: " + v.note)}`);
}

export async function closeJob(fd: FormData) {
  const u = await requireUser("/jobs/mine");
  const id = String(fd.get("id"));
  await db.job.updateMany({ where: { id, employerId: u.id, status: { in: ["LIVE", "PENDING"] } }, data: { status: "CLOSED" } });
  revalidatePath("/jobs"); redirect("/jobs/mine?ok=" + enc("Posting closed."));
}

export async function saveSeekerProfile(fd: FormData) {
  const u = await requireUser("/jobs/profile");
  const p = profileSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) redirect("/jobs/profile?error=" + enc(p.error.issues[0].message));
  const d = { ...p.data, location: p.data.location || null, skills: p.data.skills || null, experience: p.data.experience || null, education: p.data.education || null, about: p.data.about || null, resumeUrl: p.data.resumeUrl || null };
  await db.jobSeekerProfile.upsert({ where: { userId: u.id }, update: d, create: { userId: u.id, ...d } });
  redirect("/jobs/profile?ok=" + enc("Profile saved."));
}

export async function applyToJob(fd: FormData) {
  const slug = String(fd.get("slug"));
  const u = await requireUser(`/jobs/${slug}`);
  if (!rateLimit(`jobapply:${u.id}`, 30, 24 * 60 * 60_000)) redirect(`/jobs/${slug}?error=` + enc("Too many applications today."));
  const job = await db.job.findUnique({ where: { slug } });
  if (!job || job.status !== "LIVE" || (job.expiresAt && job.expiresAt < new Date())) redirect("/jobs");
  if (job.employerId === u.id) redirect(`/jobs/${slug}?error=` + enc("You cannot apply to your own posting."));
  const profile = await db.jobSeekerProfile.findUnique({ where: { userId: u.id } });
  if (!profile) redirect("/jobs/profile?error=" + enc("Create your profile first, then apply.") + "&next=" + enc(`/jobs/${slug}`));
  if (!fd.get("consent")) redirect(`/jobs/${slug}?error=` + enc("Please agree to share your profile with the employer."));
  const message = String(fd.get("message") || "").trim().slice(0, 1500) || null;
  try { await db.jobApplication.create({ data: { jobId: job.id, seekerId: u.id, message } }); }
  catch { redirect(`/jobs/${slug}?ok=` + enc("You already applied.")); }
  await notifyUser(job.employerId, "New applicant", `${u.name} applied for ${job.title}.`, `/jobs/mine/${job.id}`);
  redirect(`/jobs/applications?ok=` + enc("Application sent."));
}

export async function setApplicationStatus(fd: FormData) {
  const u = await requireUser("/jobs/mine");
  const id = String(fd.get("id")); const status = String(fd.get("status"));
  if (!["NEW", "SHORTLISTED", "REJECTED"].includes(status)) return;
  const a = await db.jobApplication.findUnique({ where: { id }, include: { job: true } });
  if (!a || a.job.employerId !== u.id) redirect("/forbidden");
  await db.jobApplication.update({ where: { id }, data: { status: status as "NEW" | "SHORTLISTED" | "REJECTED" } });
  revalidatePath(`/jobs/mine/${a.jobId}`);
}

export async function adminDecideJob(fd: FormData) {
  const admin = await requireRole("ADMIN", "/admin/jobs");
  const id = String(fd.get("id")); const decision = String(fd.get("decision")); const note = String(fd.get("note") || "").trim().slice(0, 400) || null;
  const job = await db.job.findUnique({ where: { id } });
  if (!job) return;
  if (decision === "approve") {
    const now = new Date();
    await db.job.update({ where: { id }, data: { status: "LIVE", adminNote: note, postedAt: now, expiresAt: new Date(now.getTime() + JOB_DAYS * 864e5) } });
    await notifyUser(job.employerId, "Your job posting is live", `${job.title} is now visible on Astra Nexora.`, "/jobs/mine");
  } else if (decision === "reject") {
    await db.job.update({ where: { id }, data: { status: "REJECTED", adminNote: note } });
    await notifyUser(job.employerId, "Your job posting was not approved", `${job.title}: ${note || "It did not meet the posting rules."}`, "/jobs/mine");
  }
  await audit(admin.id, `job.${decision}`, "Job", id);
  revalidatePath("/jobs"); revalidatePath("/admin/jobs");
}
