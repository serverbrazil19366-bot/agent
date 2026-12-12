# Putting Astra Nexora online

This is the checklist for going live. Payments (Razorpay) and email (SMTP) can be switched on later; the site works without them.

## 1. What you need
- A server or host that can run **Node 20+** and a **PostgreSQL 15+** database (for example a VPS, Railway, Render, or Fly.io).
- The domain `astranexora.com`, with access to its DNS settings.

## 2. Environment variables
Copy `.env.example` to `.env` and fill in:

| Name | What to put |
|---|---|
| `DATABASE_URL` | Your Postgres connection string |
| `AUTH_SECRET` | A long random string (`openssl rand -hex 32`) |
| `SITE_URL` | `https://astranexora.com` |
| `ROOT_DOMAIN` | `astranexora.com` (used for `name.astranexora.com` portfolios) |
| `PAYMENT_UPI_ID` | Your UPI id, shown on orders waiting for payment |
| `ANTHROPIC_API_KEY` | Optional. Turns on the AI draft in Admin > Quick add |
| `SMTP_URL`, `MAIL_FROM` | Optional. Needed only when you want emails to go out |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used once to create the first admin |

## 3. Build and start
```bash
npm ci
npx prisma migrate deploy
npm run build
npm start        # listens on port 3100 by default
```
Create your admin user with `ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' npm run db:seed` (password 12+ characters).

## 4. DNS
- `astranexora.com` and `www` → your server (A record or CNAME).
- **Wildcard for portfolios:** add `*.astranexora.com` → the same server. Then `sakthi.astranexora.com` shows Sakthi's portfolio. Details in `docs/PORTFOLIO-SUBDOMAINS.md`.

## 5. HTTPS
Put Caddy or nginx in front, or use your host's certificate feature. Portfolio subdomains need a **wildcard certificate** (`*.astranexora.com`), which needs a DNS-based challenge (Caddy with a DNS plugin, or Cloudflare in front).

## 6. Before you announce
- Replace placeholder contact details if any (WhatsApp, email, address).
- Add your real photo and team photos, real projects and (with permission) client testimonials.
- Sign in as admin and check Admin > Sellers, Products, Freelancers, Reviews, Payouts.
- Back up the database daily.
