import "server-only";

export type Verdict = { verdict: "clean" | "flag" | "reject"; note: string };

const RULES = `You review submissions for a small digital marketplace in India (freelancer profiles, downloadable templates and web tools). Decide:
- "clean": looks genuine, specific and safe.
- "flag": unclear, thin, generic, possibly copied or exaggerated, or a human should look closer.
- "reject": spam, scam, adult or illegal content, malware, hate, obvious copying, impersonation, fake claims, or contact details placed to take clients off the platform (phone numbers, emails, WhatsApp links in the description).
Be fair. Do not reject for imperfect English. Reply ONLY with JSON: {"verdict":"clean|flag|reject","note":"one or two short sentences for the human admin, plain words"}`;

const JOB_RULES = `You review job and internship postings for an Indian job board. Decide:
- "clean": a genuine, specific posting from a real-looking employer that asks nothing from applicants but their application.
- "flag": vague, very generic, unrealistic pay, missing what the work is, or a human should look closer.
- "reject": any fee, deposit, registration or training charge for applicants; "pay to get the job"; multi-level marketing or investment schemes; adult, illegal or hate content; obviously fake company; requests for bank or Aadhaar details; spam.
Be fair. Do not reject for imperfect English. Reply ONLY with JSON: {"verdict":"clean|flag|reject","note":"one or two short sentences for the human admin, plain words"}`;

/** Suggest-only review. Returns null when no provider key is set or the call fails. The admin always decides. */
export async function reviewSubmission(kind: "freelancer profile" | "product listing" | "job posting", text: string): Promise<Verdict | null> {
  const provider = (process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : process.env.ANTHROPIC_API_KEY ? "anthropic" : "")).toLowerCase();
  const prompt = `${kind === "job posting" ? JOB_RULES : RULES}\n\nSubmission type: ${kind}\n---\n${text.slice(0, 6000)}`;
  try {
    let out = "";
    if (provider === "gemini" && process.env.GEMINI_API_KEY) {
      const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", signal: AbortSignal.timeout(20000),
        headers: { "x-goog-api-key": process.env.GEMINI_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.1 } }) });
      if (!r.ok) return null;
      out = (await r.json()).candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(20000),
        headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5", max_tokens: 300, messages: [{ role: "user", content: prompt }] }) });
      if (!r.ok) return null;
      out = (await r.json()).content?.[0]?.text || "";
    } else return null;
    const o = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    if (!["clean", "flag", "reject"].includes(o.verdict)) return null;
    return { verdict: o.verdict, note: String(o.note || "").slice(0, 400) };
  } catch { return null; }
}
