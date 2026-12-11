# Astra Nexora platform (Phase 1 + 2)

Next.js 15, TypeScript, Prisma 6, PostgreSQL. Services + freelancer project assignment, admin-led.

## Run locally
1. `cp .env.example .env` and set `DATABASE_URL`, `AUTH_SECRET` (long random string), `SITE_URL`.
2. `npm install && npx prisma migrate deploy`
3. `ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='12+ chars' npm run db:seed`
4. `npm run build && npm start` (port 3100)

Checks: `npm run typecheck`, `npm test`, and `tests/e2e.playwright.cjs` (needs the app running and the seeded admin `admin@test.local`).

## What works (tested)
Register/login (lockout, rate limits), role gates, project submit + tracking by ref and email, freelancer application and admin approval,
public directory (approved only), assignment offer, accept, progress, review and completion, internal notes hidden from customers.

## Not built yet
Payments/Razorpay, Digital Store, seller marketplace, downloads, subscriptions, reviews UI, blog admin, portfolio-site/hosting admin.
Physical-products marketplace is deliberately deferred.
Email: without `SMTP_URL` messages are written to `data/outbox` and not delivered. Legal pages are not included and need legal review.
Rate limiting is in-memory (single instance only).
