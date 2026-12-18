import "server-only";
import { z } from "zod";
import { reviewSubmission } from "./ai-review";
import { slugify } from "./validators";
import { db } from "./db";

export const JOB_DAYS = 30;
/** Launch offer: each employer's first postings are free. Paid postings open once online payment is live. */
export const FREE_POSTINGS = Number(process.env.JOB_FREE_POSTINGS || 3);
export const PRICE_JOB = 199, PRICE_INTERNSHIP = 99;
export const REPORTS_TO_HIDE = 3;
export const RESUME_MAX = 2 * 1024 * 1024;

export async function freePostingsLeft(employerId: string) {
  const used = await db.job.count({ where: { employerId, status: { not: "REJECTED" } } });
  return Math.max(0, FREE_POSTINGS - used);
}

const t = (min: number, max: number) => z.string().trim().min(min).max(max);
const opt = (max: number) => z.string().trim().max(max).optional().default("");
export const jobSchema = z.object({
  company: t(2, 120), companyUrl: opt(300), title: t(4, 140), kind: z.enum(["JOB", "INTERNSHIP"]),
  location: t(2, 120), remote: z.string().optional(), salary: opt(80),
  description: t(60, 5000), requirements: opt(3000),
});
export const profileSchema = z.object({
  headline: t(4, 140), location: opt(100), skills: opt(400), experience: opt(2000), education: opt(1000), about: opt(2000),
  resumeUrl: z.string().trim().max(300).optional().default("").refine((v) => !v || /^https?:\/\//i.test(v), "Resume link must start with http:// or https://"),
});

/** Hard rules that never need AI: fees from applicants, contact details used to take applicants off the platform. */
const BLOCK = [
  /registration\s*fee|security\s*deposit|training\s*fee|pay\s*to\s*(apply|join|work)|refundable\s*deposit|joining\s*fee/i,
  /\b(mlm|network\s*marketing|investment\s*scheme)\b/i,
  /(?<!\d)[6-9]\d{9}(?!\d)/, // Indian mobile number in the text
  /wa\.me|t\.me\/|whatsapp\.com\/send/i,
];

export type JobVerdict = { status: "LIVE" | "PENDING" | "REJECTED"; verdict: string; note: string };

/** clean -> live, flag or no AI available -> admin queue, reject -> blocked. */
export async function verifyJob(d: z.infer<typeof jobSchema>): Promise<JobVerdict> {
  const text = [d.title, d.company, d.companyUrl, d.location, d.salary, d.description, d.requirements].filter(Boolean).join("\n");
  if (BLOCK.some((r) => r.test(text))) return { status: "REJECTED", verdict: "reject", note: "Posting asks applicants to pay, uses a phone or chat link in the text, or looks like a scheme. Applicants apply through Astra Nexora only." };
  const ai = await reviewSubmission("job posting", text);
  if (!ai) return { status: "PENDING", verdict: "none", note: "No AI check available. Waiting for a person to review." };
  return { status: ai.verdict === "clean" ? "LIVE" : ai.verdict === "reject" ? "REJECTED" : "PENDING", verdict: ai.verdict, note: ai.note };
}

export async function uniqueJobSlug(title: string, company: string) {
  const base = slugify(`${title} ${company}`).slice(0, 55);
  for (let i = 0; i < 6; i++) {
    const slug = i ? `${base}-${Math.random().toString(36).slice(2, 6)}` : base;
    if (!(await db.job.findUnique({ where: { slug } }))) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/** Which side of the job board a signed-in person is on, from what they have done: posted openings = employer, profile or applications = job seeker. */
export async function jobMode(userId?: string | null): Promise<"guest" | "new" | "employer" | "seeker"> {
  if (!userId) return "guest";
  const [posted, profile, applied] = await Promise.all([
    db.job.count({ where: { employerId: userId } }), db.jobSeekerProfile.count({ where: { userId } }), db.jobApplication.count({ where: { seekerId: userId } }),
  ]);
  if (profile || applied) return "seeker";
  return posted ? "employer" : "new";
}
