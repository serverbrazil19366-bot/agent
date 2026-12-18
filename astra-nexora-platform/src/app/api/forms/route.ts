import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

const email = z.string().trim().toLowerCase().email().max(160);
const t = (n: number) => z.string().trim().max(n).optional().default("");
const base = z.object({ _form: z.string() }).passthrough();

const schemas = {
  contactForm: z.object({ name: z.string().trim().min(2).max(80), email, phone: t(30), company: t(120), service: t(120), budget: t(80), message: z.string().trim().min(10).max(4000) }),
  developerForm: z.object({ fullName: z.string().trim().min(2).max(80), email, phone: t(30), location: t(100), role: t(100), experience: t(60), skills: t(500), portfolio: t(300), github: t(300), interest: t(200), message: t(3000) }),
  productForm: z.object({ ownerName: z.string().trim().min(2).max(80), ownerEmail: email, companyName: t(120), productName: z.string().trim().min(2).max(120), productCategory: t(80), productPrice: t(60), productDescription: z.string().trim().min(10).max(4000), productFeatures: t(3000), websiteLink: t(300), demoLink: t(300), additionalInfo: t(2000), permission: t(20) }),
  partnerForm: z.object({ name: z.string().trim().min(2).max(80), email, phone: t(30), company: z.string().trim().min(2).max(120), website: t(300), partnership: t(120), message: z.string().trim().min(10).max(4000) }),
  enquiryForm: z.object({ name: z.string().trim().min(2).max(80), email, phone: t(30), message: t(2000), page: t(200), service: t(160), when: t(100) }),
  advertiseForm: z.object({ name: z.string().trim().min(2).max(80), email, company: t(120), placement: t(120), message: z.string().trim().min(10).max(3000) }),
  newsletterForm: z.object({ email }),
} as const;
type FormId = keyof typeof schemas;

const label: Record<string, string> = {
  fullName: "Name", ownerName: "Name", ownerEmail: "Email", companyName: "Company", productName: "Product", productCategory: "Category", page: "Page", service: "Service", partnership: "Partnership type", when: "Preferred time", website: "Website",
  productPrice: "Price", productDescription: "Description", productFeatures: "Features", websiteLink: "Website", demoLink: "Demo",
  additionalInfo: "Additional info", github: "GitHub", portfolio: "Portfolio",
};
const TOPIC: Record<string, string> = { advertiseForm: "Advertise / partner enquiry", contactForm: "Contact enquiry", developerForm: "Developer registration", productForm: "Marketplace submission", partnerForm: "Partnership enquiry", enquiryForm: "Page enquiry" };

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`forms:${ip}`, 10, 60 * 60_000)) return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });
  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const head = base.safeParse(raw);
  if (!head.success || !(head.data._form in schemas)) return NextResponse.json({ ok: false }, { status: 400 });
  const id = head.data._form as FormId;
  const parsed = schemas[id].safeParse(raw);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message }, { status: 422 });
  const d = parsed.data as Record<string, string>;

  if (id === "newsletterForm") {
    await db.newsletterSubscriber.upsert({ where: { email: d.email }, update: {}, create: { email: d.email } });
    return NextResponse.json({ ok: true });
  }
  const name = d.fullName ?? d.ownerName ?? d.name; const mail = d.email ?? d.ownerEmail;
  const body = Object.entries(d).filter(([, v]) => v).map(([k, v]) => `${label[k] ?? k}: ${v}`).join("\n");
  await db.contactMessage.create({ data: { name, email: mail, phone: d.phone || null, topic: id === "enquiryForm" ? `Page enquiry: ${d.service || d.page || "website"}`.slice(0, 120) : TOPIC[id], source: id, message: body.slice(0, 8000) } });
  const to = process.env.ADMIN_NOTIFY_EMAIL || "astranexora.connect@gmail.com";
  await sendEmail(to, `[Astra Nexora] ${id === "enquiryForm" ? `Enquiry: ${d.service || d.page}` : TOPIC[id]} from ${name}`, body);
  return NextResponse.json({ ok: true });
}
