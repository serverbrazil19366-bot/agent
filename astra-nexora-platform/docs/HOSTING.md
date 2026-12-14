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

## 7. Turning on Razorpay (when you are ready)
The site is already wired. You only add keys and one webhook.
1. In the Razorpay dashboard, copy **Key Id** and **Key Secret** (use Test mode first).
2. Add a webhook: URL `https://astranexora.com/api/pay/webhook`, events `payment.captured`, `order.paid`, `payment.failed`. Set a secret.
3. Put these in `.env` and restart:
   ```
   RAZORPAY_KEY_ID=...
   RAZORPAY_KEY_SECRET=...
   RAZORPAY_WEBHOOK_SECRET=...
   ```
4. Buyers now see **Pay online** on `/orders`. Payment is checked on the server (signature), and the webhook confirms it even if the buyer closes the tab. The download unlocks only after that.
5. Without the keys, the manual UPI flow keeps working, so nothing breaks.
6. After a real sale, `/admin/payouts` shows what each seller is owed.

## 8. Other switches (all optional, put in `.env`)
| Feature | Variables | Without them |
|---|---|---|
| Email (order mails, newsletter) | `SMTP_URL=smtp://user:pass@host:587`, `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | Mails are saved in `data/outbox` only |
| AI review of profiles and products | `AI_PROVIDER=gemini` + `GEMINI_API_KEY`, or `AI_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` | No AI note; admin reviews by hand |
| WhatsApp OTP (freelancers) | `WHATSAPP_PROVIDER=meta` + `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_OTP_TEMPLATE` (approved authentication template), or `WHATSAPP_PROVIDER=msg91` + `MSG91_AUTHKEY`, `MSG91_NUMBER`, `MSG91_TEMPLATE_ID`, `MSG91_NAMESPACE` | In production no code can be sent, so verification stays off; in development the code goes to `data/outbox` |
| Bot check on login and register | `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET` (free from Cloudflare) | No check |
| Google Analytics | `GA_MEASUREMENT_ID=G-XXXX` (loads only after a visitor allows it) | No analytics |
| Invoices | `COMPANY_GSTIN`, `COMPANY_ADDRESS` | Invoice shows the town only |
| Daily reminders | `CRON_SECRET=<random>`; then call `GET /api/cron/reminders` once a day with header `x-cron-secret` | No reminders |

The WhatsApp provider code and Turnstile were written to each provider's documentation but could not be tested without your accounts. Test them once after adding keys.

## 9. Keeping the site safe and running
- **Backups:** run `pg_dump` daily to a different place (for example `pg_dump $DATABASE_URL | gzip > backup-$(date +%F).sql.gz`) and keep 14 days. Also back up the `data/` upload folder. Test a restore once.
- **Uptime:** add a free monitor (UptimeRobot or similar) on `https://astranexora.com/` that alerts your email or WhatsApp.
- **Errors:** add Sentry (free tier) if you want error alerts; until then check the server log.
- **Cron:** schedule the reminders call above with your host's scheduler or a free cron service.
- **Money checks:** every week, open Admin > Service orders, Payouts and Refunds and clear what is waiting.
