/** Renders the Cloudflare Turnstile box when TURNSTILE_SITE_KEY is set. Put it inside a form. */
export default function Turnstile() {
  const key = process.env.TURNSTILE_SITE_KEY; if (!key) return null;
  return (<><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer /><div className="cf-turnstile" data-sitekey={key} /></>);
}
