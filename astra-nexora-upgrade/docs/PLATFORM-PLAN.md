# Astra Nexora platform: audit, architecture and roadmap (draft v1)

## 1. Audit of the current project
- Static site (HTML/CSS/vanilla JS), 12 pages, built by `build.py` from `source/` (ChatGPT originals, untouched) into `site/`.
- Done: shared header/footer, clean URLs, working filters/search/FAQ/modals, honest forms (WhatsApp/email hand-off), local WebP images, SEO files, no icons (photography only).
- Not done: any backend. No login, database, payments, dashboards, downloads, notifications. Marketplace / Store / Developers are presentation pages only and must stay labelled "planned".
- Content to verify: Solutions service list, About timeline, legal drafts (need legal review).

## 2. Verdict on feasibility
Feasible if built lean and in order. Start with services + freelancer/project assignment (admin-led), then Digital Store, then seller marketplace. Physical marketplace last.

## 3. Recommended stack
- Frontend + API: Next.js (App Router) + TypeScript, Tailwind or the existing CSS tokens.
- Database/auth/storage: Supabase (PostgreSQL, Row Level Security, auth, private storage buckets) as default; self-hosted Postgres on the VPS is the alternative.
- Payments: Razorpay (Orders + verified webhooks). Marketplace splits via Razorpay Route need account approval. Payouts are manual-approved at first.
- Email: transactional provider (Resend/SES). In-app notifications first, WhatsApp later.
- Hosting: static pages on Netlify/Cloudflare; app on VPS (Docker) or a paid Vercel plan. Backups, error monitoring, logging required before launch.

## 4. Roles
guest, customer, seller, freelancer, admin. A user may hold several (table `user_roles`). Authorization enforced server-side and with RLS; no access to another user's data by changing IDs.

## 5. Data model (modules)
users, roles, user_roles, profiles, seller_profiles, freelancer_profiles, freelancer_skills, portfolio_items, categories, products, product_images, digital_files, inventory, carts, orders, order_items, payments, transactions, ledger_entries (platform/seller/freelancer earnings), commissions, payouts, projects, project_assignments, project_updates, project_attachments, reviews, notifications, subscription_plans, user_subscriptions, service_enquiries, portfolio_website_customers, domains, hosting_plans, invoices, coupons, blog_posts, contact_messages, audit_logs, platform_settings (commission rates are settings, never hardcoded).

## 6. Phases
0. Public website (ecosystem pages, honest labels, enquiry form -> Sheet + email).
1. Foundation: Next.js, DB, auth, roles, admin base.
2. Freelancer platform: registration, profiles, directory, project submission, admin assignment, status flow (Submitted, Under Review, Approved, Assigned, In Progress, Pending Review, Completed, Cancelled).
3. Digital marketplace/store: sellers, uploads, approval, cart, Razorpay, protected downloads, ledger.
4. Physical marketplace: inventory, shipping, tracking, returns.
5. Business services: portfolio websites, domains/hosting records, subscriptions, automation services.
6. Advanced: featured listings, analytics, affiliate, APIs, white-label.

## 7. Requirements outside the code
Razorpay business account, hosting/Supabase accounts, legal review (Terms, Refund, Seller and Freelancer agreements, payout policy, GST), first real freelancers and products.

## 8. Rules
No fake data or fake "working" features; every form has validation and a defined backend; secrets never in frontend; test every workflow before claiming it works.
