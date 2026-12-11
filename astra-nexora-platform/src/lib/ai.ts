import "server-only";
import { MARKET_CATS, STORE_CATS } from "./catalog";

export type Draft = { title: string; summary: string; description: string; categoryName: string };

/** Drafts listing text from rough notes. Returns null when no API key is set or the call fails; the admin then fills the text by hand. */
export async function draftListing(notes: string, section: "marketplace" | "store", extra: string): Promise<Draft | null> {
  const key = process.env.ANTHROPIC_API_KEY; if (!key) return null;
  const cats = section === "marketplace" ? MARKET_CATS : STORE_CATS;
  const prompt = `You write listings for a small-business digital hub in India. Plain, honest, specific language. No hype, no buzzwords, no em dashes, no invented facts, features, numbers or reviews. Use only what the notes say.
Return ONLY JSON: {"title": string (4-70 chars), "summary": string (one sentence, 10-180 chars), "description": string (60-900 chars, 2 short paragraphs: what it is and who it helps, then what you get), "categoryName": one of ${JSON.stringify(cats)}}.
Listing type: ${section === "marketplace" ? "online tool or product (opens via link)" : "downloadable resource (file)"}.
${extra ? "File or link name: " + extra + "\n" : ""}Notes:\n${notes.slice(0, 4000)}`;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(30000),
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5", max_tokens: 900, messages: [{ role: "user", content: prompt }] }) });
    if (!r.ok) return null;
    const j = await r.json(); const text: string = j.content?.[0]?.text || "";
    const o = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const clip = (s: unknown, n: number) => String(s || "").trim().slice(0, n);
    const d: Draft = { title: clip(o.title, 120), summary: clip(o.summary, 200), description: clip(o.description, 5000), categoryName: cats.includes(o.categoryName) ? o.categoryName : cats[0] };
    return d.title.length >= 4 && d.summary.length >= 10 && d.description.length >= 40 ? d : null;
  } catch { return null; }
}
