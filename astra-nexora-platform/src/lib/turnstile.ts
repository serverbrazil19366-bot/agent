import "server-only";
/** Cloudflare Turnstile check. Passes when no secret is configured (development). */
export async function turnstileOk(fd: FormData, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET; if (!secret) return true;
  const token = String(fd.get("cf-turnstile-response") || ""); if (!token) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", signal: AbortSignal.timeout(8000), body: new URLSearchParams({ secret, response: token, remoteip: ip }) });
    return !!(await r.json()).success;
  } catch { return false; }
}
