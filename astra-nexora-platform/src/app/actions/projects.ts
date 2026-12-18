"use server";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signAgreement } from "@/lib/agreements";
import { TERMS_VERSION } from "@/lib/terms";
import { headers } from "next/headers";
import type { ProjectStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { getUser, requireRole } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { canMove, STATUS_LABEL } from "@/lib/project-flow";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";

const enc = encodeURIComponent;

async function newRef() {
  for (let i = 0; i < 5; i++) {
    const ref = `AN-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
    if (!(await db.project.findUnique({ where: { ref } }))) return ref;
  }
  throw new Error("could not allocate project reference");
}

export async function submitProject(fd: FormData) {
  if (fd.get("website")) redirect("/projects/submit"); // honeypot: bots fill this hidden field
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`proj:${ip}`, 6, 60 * 60_000)) redirect("/projects/submit?error=" + enc("Too many submissions. Please try again later."));
  const parsed = projectSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) redirect("/projects/submit?error=" + enc(parsed.error.issues[0].message));
  const d = parsed.data;
  const user = await getUser();
  const ref = await newRef();
  const p = await db.project.create({
    data: {
      ref, customerId: user?.id ?? null, contactName: d.name, contactEmail: d.email, contactPhone: d.phone || null,
      company: d.company || null, title: d.title, category: d.category, description: d.description,
      signedName: String(fd.get("signedName") || "").trim().slice(0, 80) || null, agreedAt: new Date(), agreedIp: ip, termsVersion: TERMS_VERSION, budget: d.budget || null, timeline: d.timeline || null, links: d.links || null, extra: d.extra || null,
      updates: { create: { message: "Project submitted.", toStatus: "SUBMITTED" } },
    },
  });
  try { await signAgreement({ userId: user?.id ?? `guest:${d.email}`, guest: { name: d.name, email: d.email }, audience: "client", signedName: String(fd.get("signedName") || d.name).trim().slice(0, 80), ip, refType: "Project", refId: p.id, extra: [{ label: "Project", value: `${ref}: ${d.title}` }, { label: "Category", value: d.category }] }); } catch (e) { console.error("agreement pdf failed", (e as Error).message); }
  await sendEmail(d.email, `We received your project ${ref}`, `Hi ${d.name},\n\nWe received "${d.title}". Reference: ${ref}.\nTrack it: ${process.env.SITE_URL}/projects/track?ref=${ref}\n\nOur team will review it and get back to you.`);
  await sendEmail(process.env.ADMIN_NOTIFY_EMAIL || "astranexora.connect@gmail.com", `New project ${ref}`, `${d.title}\n${d.name} <${d.email}>\n${d.category}\n\n${d.description}`);
  redirect(`/projects/submitted?ref=${p.ref}`);
}

async function addUpdate(projectId: string, authorId: string, message: string, from?: ProjectStatus, to?: ProjectStatus, internal = false) {
  await db.projectUpdate.create({ data: { projectId, authorId, message, internal, fromStatus: from, toStatus: to } });
}

export async function adminSetStatus(fd: FormData) {
  const admin = await requireRole("ADMIN", "/admin/projects");
  const id = String(fd.get("id")); const to = String(fd.get("to")) as ProjectStatus;
  const p = await db.project.findUnique({ where: { id } });
  if (!p) redirect("/admin/projects");
  if (!canMove(p.status, to)) redirect(`/admin/projects/${id}?error=` + enc(`Cannot move from ${STATUS_LABEL[p.status]} to ${STATUS_LABEL[to] ?? to}.`));
  await db.project.update({ where: { id }, data: { status: to } });
  await addUpdate(id, admin.id, `Status changed to ${STATUS_LABEL[to]}.`, p.status, to);
  await audit(admin.id, "project.status", "Project", id, { from: p.status, to });
  revalidatePath(`/admin/projects/${id}`);
  redirect(`/admin/projects/${id}?ok=` + enc("Status updated"));
}

export async function adminAssign(fd: FormData) {
  const admin = await requireRole("ADMIN", "/admin/projects");
  const id = String(fd.get("id")); const freelancerId = String(fd.get("freelancerId"));
  const p = await db.project.findUnique({ where: { id } });
  const f = await db.freelancerProfile.findUnique({ where: { id: freelancerId } });
  if (!p || !f || f.status !== "APPROVED") redirect(`/admin/projects/${id}?error=` + enc("Choose an approved freelancer."));
  if (p.status !== "APPROVED" && p.status !== "FREELANCER_ASSIGNED") redirect(`/admin/projects/${id}?error=` + enc("Approve the project before assigning a freelancer."));
  await db.projectAssignment.upsert({
    where: { projectId_freelancerId: { projectId: id, freelancerId } },
    update: { status: "OFFERED", respondedAt: null }, create: { projectId: id, freelancerId },
  });
  if (p.status === "APPROVED") {
    await db.project.update({ where: { id }, data: { status: "FREELANCER_ASSIGNED" } });
    await addUpdate(id, admin.id, "A freelancer has been offered this project.", p.status, "FREELANCER_ASSIGNED");
  }
  await db.notification.create({ data: { userId: f.userId, title: "New project offer", body: `${p.title} (${p.ref})`, href: "/freelancer" } });
  await audit(admin.id, "project.assign", "Project", id, { freelancerId });
  redirect(`/admin/projects/${id}?ok=` + enc("Offer sent to freelancer"));
}

export async function adminNote(fd: FormData) {
  const admin = await requireRole("ADMIN", "/admin/projects");
  const id = String(fd.get("id")); const msg = String(fd.get("message") || "").trim().slice(0, 2000);
  const internal = fd.get("internal") === "on";
  if (!msg) redirect(`/admin/projects/${id}`);
  await addUpdate(id, admin.id, msg, undefined, undefined, internal);
  redirect(`/admin/projects/${id}?ok=` + enc(internal ? "Internal note saved" : "Update shared with customer"));
}

export async function freelancerRespond(fd: FormData) {
  const user = await requireRole("FREELANCER", "/freelancer");
  const id = String(fd.get("assignmentId")); const accept = fd.get("decision") === "accept";
  const a = await db.projectAssignment.findUnique({ where: { id }, include: { freelancer: true, project: true } });
  // ownership check: a freelancer can only answer their own offers
  if (!a || a.freelancer.userId !== user.id || a.status !== "OFFERED") redirect("/freelancer?error=" + enc("Offer not found."));
  await db.projectAssignment.update({ where: { id }, data: { status: accept ? "ACCEPTED" : "REJECTED", respondedAt: new Date() } });
  if (accept) {
    await db.project.update({ where: { id: a.projectId }, data: { status: "IN_PROGRESS" } });
    await addUpdate(a.projectId, user.id, "Freelancer accepted the project.", a.project.status, "IN_PROGRESS");
  } else {
    await db.project.update({ where: { id: a.projectId }, data: { status: "APPROVED" } });
    await addUpdate(a.projectId, user.id, "Freelancer declined; admin will assign another.", a.project.status, "APPROVED", true);
  }
  await audit(user.id, accept ? "assignment.accept" : "assignment.reject", "ProjectAssignment", id);
  redirect("/freelancer?ok=" + enc(accept ? "Project accepted" : "Offer declined"));
}

export async function freelancerProgress(fd: FormData) {
  const user = await requireRole("FREELANCER", "/freelancer");
  const id = String(fd.get("assignmentId")); const msg = String(fd.get("message") || "").trim().slice(0, 2000);
  const submit = fd.get("submit") === "1";
  const a = await db.projectAssignment.findUnique({ where: { id }, include: { freelancer: true, project: true } });
  if (!a || a.freelancer.userId !== user.id || a.status !== "ACCEPTED") redirect("/freelancer?error=" + enc("Project not found."));
  if (submit && a.project.status === "IN_PROGRESS") {
    await db.project.update({ where: { id: a.projectId }, data: { status: "PENDING_REVIEW" } });
    await addUpdate(a.projectId, user.id, msg || "Work submitted for review.", "IN_PROGRESS", "PENDING_REVIEW");
  } else if (msg) {
    await addUpdate(a.projectId, user.id, msg);
  }
  redirect("/freelancer?ok=" + enc("Update saved"));
}
