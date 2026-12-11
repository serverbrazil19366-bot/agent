# Astra Nexora platform (Phase 1 + 2)

Next.js 15, TypeScript, Prisma 6, PostgreSQL. Services + freelancer project assignment, admin-led.

## Run locally
1. `cp .env.example .env` and set `DATABASE_URL`, `AUTH_SECRET` (long random string), `SITE_URL`.
2. `npm install && npx prisma migrate deploy`
3. `ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='12+ chars' npm run db:seed`
4. `npm run build && npm start` (port 3100)

Checks: `npm run typecheck`, `npm test`, and `tests/e2e.playwright.cjs` (needs the app running and the seeded admin `admin@test.local`).

## One app
`astra-nexora-upgrade/build.py` generates the marketing pages. Running
`FORM_ENDPOINT=/api/forms PLATFORM_DIR=<this folder> python3 build.py` copies them into `public/` and `src/partials/`,
so this single Next.js app serves the site, the platform and the form API with one shared header and footer.

## What works (tested)
Contact, developer, marketplace and newsletter forms store to the database (admin inbox) and email the admin when `SMTP_URL` is set.
Seller signup, product review, protected free downloads, browse pages, service and policy pages, freelancer reviews (approved by admin), hosting/domain records.
Register/login (lockout, rate limits), role gates, project submit + tracking by ref and email, freelancer application and admin approval,
public directory (approved only), assignment offer, accept, progress, review and completion, internal notes hidden from customers.

## Not built yet
Payments/Razorpay (paid checkout, orders, payouts), paid subscriptions, blog admin, WhatsApp/automation integrations.
Physical-products marketplace is deliberately deferred.
Email: without `SMTP_URL` messages are written to `data/outbox` and not delivered. Legal pages are not included and need legal review.
Rate limiting is in-memory (single instance only).
