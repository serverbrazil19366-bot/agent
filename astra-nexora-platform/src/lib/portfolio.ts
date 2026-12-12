export const RESERVED = ["www", "earn", "app", "api", "admin", "mail", "blog", "shop", "store", "freelancers", "freelancer", "login", "register", "support", "help", "static", "assets", "cdn", "dev", "test", "staging", "astra", "nexora", "astranexora", "site"];
export const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "astranexora.com";

export const TEMPLATES = [
  { id: "minimal", name: "Minimal", note: "Clean white page. Works for anyone." },
  { id: "developer", name: "Developer", note: "Dark navy, code-style details." },
  { id: "designer", name: "Designer", note: "Big images, soft colours." },
  { id: "creative", name: "Creative", note: "Bold colour header, playful cards." },
  { id: "agency", name: "Agency", note: "Corporate layout with a services focus." },
] as const;

export const SECTION_IDS = ["about", "skills", "services", "projects", "reviews", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const SECTION_LABEL: Record<SectionId, string> = { about: "About", skills: "Skills", services: "Services", projects: "Projects", reviews: "Client reviews", contact: "Contact" };

export type SectionCfg = { id: SectionId; show: boolean }[];
export function readSections(raw: unknown): SectionCfg {
  const base: SectionCfg = SECTION_IDS.map((id) => ({ id, show: true }));
  if (!Array.isArray(raw)) return base;
  const seen = new Set<string>(); const out: SectionCfg = [];
  for (const r of raw as { id?: string; show?: boolean }[]) {
    if (r && SECTION_IDS.includes(r.id as SectionId) && !seen.has(r.id!)) { seen.add(r.id!); out.push({ id: r.id as SectionId, show: r.show !== false }); }
  }
  for (const b of base) if (!seen.has(b.id)) out.push(b);
  return out;
}
export const validAccent = (c: string) => (/^#[0-9a-fA-F]{6}$/.test(c) ? c : "#075BFF");
export const validSub = (s: string) => /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(s) && !RESERVED.includes(s);
export const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]!.toUpperCase()).join("");

export type Pkg = { title: string; price: number; days: number; text: string };
/** Reads the saved service packages safely. */
export function readPackages(v: unknown): Pkg[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => ({ title: String(x?.title || "").slice(0, 60), price: Math.max(0, Math.round(Number(x?.price) || 0)), days: Math.max(0, Math.round(Number(x?.days) || 0)), text: String(x?.text || "").slice(0, 300) })).filter((x) => x.title).slice(0, 3);
}
