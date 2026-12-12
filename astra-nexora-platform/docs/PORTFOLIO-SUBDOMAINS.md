# Freelancer portfolio addresses (name.astranexora.com)

Every approved freelancer has a portfolio page at `/freelancers/<name>`. When the domain is live, the same page also opens at `<name>.astranexora.com`.

How it works: `src/middleware.ts` looks at the request host. For `<name>.<ROOT_DOMAIN>` it shows that freelancer's page. `www`, `app`, `api` and `admin` are never treated as freelancer names (see `RESERVED` in `src/lib/portfolio.ts`).

## What you must do on the host (one time)
1. Set the environment variable `ROOT_DOMAIN=astranexora.com` (no `https://`).
2. In DNS, add a wildcard record: `*.astranexora.com` pointing to the same server as `astranexora.com` (an `A` record, or a `CNAME` to your host).
3. Use a wildcard TLS certificate (`*.astranexora.com`). Let's Encrypt issues these with a DNS challenge. Vercel, Cloudflare and most hosts offer it in their dashboard. Add both `astranexora.com` and `*.astranexora.com` as domains on the project.
4. Set `SITE_URL=https://astranexora.com`.

Without steps 2 and 3 the subdomain addresses will not open, but `/freelancers/<name>` keeps working.

## Test locally
```bash
curl -H "Host: priya.astranexora.com" http://localhost:3100/
```
