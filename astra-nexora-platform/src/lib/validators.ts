import { z } from "zod";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
export const email = z.string().trim().toLowerCase().email().max(160);

export const registerSchema = z.object({
  name: text(2, 80), email,
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  password: z.string().min(10, "Use at least 10 characters").max(128),
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });

export const PROJECT_CATEGORIES = [
  "Website development", "WordPress development", "E-commerce website", "Landing page", "Website redesign",
  "SEO", "Digital marketing", "Social media management", "Branding and design", "Automation and CRM",
  "Software or app development", "Other",
] as const;

export const projectSchema = z.object({
  name: text(2, 80), email, phone: z.string().trim().max(25).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  title: text(4, 140), category: z.enum(PROJECT_CATEGORIES),
  description: text(30, 4000),
  budget: z.string().trim().max(60).optional().or(z.literal("")),
  timeline: z.string().trim().max(60).optional().or(z.literal("")),
  links: z.string().trim().max(1000).optional().or(z.literal("")),
  extra: z.string().trim().max(2000).optional().or(z.literal("")),
  consent: z.literal("on", { message: "Please confirm that we may contact you about this project" }),
});

export const FREELANCER_CATEGORIES = [
  "Web developer", "WordPress developer", "UI/UX designer", "Graphic designer", "Digital marketer", "SEO specialist",
  "Video editor", "Content writer", "Software developer", "Automation specialist", "Other",
] as const;

export const freelancerSchema = z.object({
  headline: text(5, 100), category: z.enum(FREELANCER_CATEGORIES),
  about: text(60, 2000),
  skills: text(2, 400), services: z.string().trim().max(400).optional().or(z.literal("")),
  experienceYears: z.coerce.number().int().min(0).max(50),
  pricingType: z.enum(["hourly", "project"]), rate: z.coerce.number().int().min(0).max(10_000_000).optional(),
  location: z.string().trim().max(80).optional().or(z.literal("")),
  portfolioUrl: z.string().trim().url().max(300).optional().or(z.literal("")),
  linkedin: z.string().trim().url().max(300).optional().or(z.literal("")),
  instagram: z.string().trim().url().max(300).optional().or(z.literal("")),
  github: z.string().trim().url().max(300).optional().or(z.literal("")),
  behance: z.string().trim().url().max(300).optional().or(z.literal("")),
  youtube: z.string().trim().url().max(300).optional().or(z.literal("")),
  displayName: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().regex(/^\+?[0-9][0-9 \-]{8,16}$/, "Enter your mobile or WhatsApp number, for example 98765 43210"),
  consent: z.literal("on", { message: "Please accept the freelancer terms to continue" }),
});

export const csv = (s?: string) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 20);

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "profile";
}
