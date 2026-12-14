# Deploying Astra Nexora on a VPS (step by step)

One server runs everything with Docker: the website, the database and Caddy (automatic HTTPS, including the wildcard certificate for freelancer portfolios like `name.astranexora.com`).

**Important:** the Docker files were written and the compose file was validated, but the image could not be built and run in the environment where they were written. Do the first deploy yourself and follow "First check" below. If a step fails, send the error text.

## 1. What to buy
- **A VPS**: Ubuntu 22.04 or 24.04, at least 2 GB RAM and 20 GB disk (Hetzner, DigitalOcean, Lightsail, Hostinger VPS and similar). A server in India or Singapore is faster for Indian visitors.
- **Domain** `astranexora.com`. Use **Cloudflare** for DNS (free) so the wildcard certificate works. You can buy the domain at Cloudflare itself or elsewhere and point its nameservers to Cloudflare.

## 2. DNS (in Cloudflare)
Add these records. Set the cloud icon to **DNS only (grey)** for all three:
| Type | Name | Value |
|---|---|---|
| A | `@` | your server IP |
| A | `www` | your server IP |
| A | `*` | your server IP |

Create an **API token**: Cloudflare, My Profile, API Tokens, Create Token, template **Edit zone DNS**, for the zone `astranexora.com`. Keep it for step 5.

## 3. Prepare the server
```bash
ssh root@YOUR_SERVER_IP
apt update && apt install -y git ufw
curl -fsSL https://get.docker.com | sh
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
```
Optional but wise: create a normal user, use SSH keys and turn off password login.

## 4. Get the code
```bash
git clone https://github.com/serverbrazil19366-bot/agent.git
cd agent && git checkout claude/elegant-maxwell-ylzs0o
cd astra-nexora-platform/deploy
```
(When the code is merged to your main branch, use that branch instead.)

## 5. Settings
```bash
cp .env.production.example .env
nano .env
```
Fill in at least: `POSTGRES_PASSWORD`, `AUTH_SECRET` (run `openssl rand -hex 32`), `CLOUDFLARE_API_TOKEN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Keep the file private. Everything else can be added later (Razorpay, SMTP, Gemini, WhatsApp).

## 6. Start
```bash
docker compose up -d --build
docker compose logs -f app
```
The first build takes several minutes. The app applies the database migrations by itself. When the log shows `Ready`, press Ctrl+C.

Create the admin account once:
```bash
docker compose exec app npx tsx prisma/seed.ts
```

## 7. First check
- Open `https://astranexora.com`. The padlock should show within a minute or two (Caddy gets the certificates automatically).
- Open `https://astranexora.com/api/health`. It should say `{"ok":true}`.
- Sign in at `/login` as the admin, then open Admin and Fees.
- Register a test freelancer and open `https://<name>.astranexora.com` after approving it.
- If HTTPS does not come up: `docker compose logs caddy`. Common causes are DNS not set yet, or a wrong Cloudflare token.

## 8. Backups (do this on day one)
```bash
chmod +x backup.sh update.sh
./backup.sh
crontab -e
```
Add this line to run it every night at 2:30:
```
30 2 * * * /root/agent/astra-nexora-platform/deploy/backup.sh >> /var/log/astra-backup.log 2>&1
```
Backups go to `~/astra-backups` and the last 14 days are kept. **Also copy them off the server** (another server, or cloud storage with `rclone`). Test a restore once:
```bash
gunzip -c ~/astra-backups/db-YYYY-MM-DD-HHMM.sql.gz | docker compose exec -T db psql -U astra astra
```

## 9. Updates
```bash
cd ~/agent/astra-nexora-platform/deploy && ./update.sh
```
It takes a backup, pulls the new code, rebuilds and restarts.

## 10. Daily reminders and monitoring
- Set `CRON_SECRET` in `.env`, restart (`docker compose up -d`), then add to crontab:
```
0 9 * * * curl -fsS -H "x-cron-secret: YOUR_SECRET" https://astranexora.com/api/cron/reminders > /dev/null
```
- Add a free uptime monitor (UptimeRobot) on `https://astranexora.com/api/health`.

## 11. Switching things on later
Razorpay, SMTP, Gemini, WhatsApp, Turnstile, Google Analytics: add the keys to `deploy/.env` (names are in `.env.production.example`), then run `docker compose up -d`. Details: `docs/HOSTING.md`.

## 12. Before you tell people about the site
- Lawyer review of the terms and policies.
- Real UPI id, address, GSTIN (if registered), company seal at `public/img/seal.png`.
- Razorpay in test mode first, one small test payment, then live keys.
- Send a test email from Admin, Fees.

## Appendix: no domain yet (test on the server IP)
1. In `deploy/.env` set `CADDY_FILE=Caddyfile.ip` and `SITE_URL=http://YOUR_SERVER_IP`. `CLOUDFLARE_API_TOKEN` can stay empty.
2. `docker compose up -d --build`, then open `http://YOUR_SERVER_IP`.
3. Sign-in works over http in this mode. Freelancer subdomain portfolios (`name.domain`) and HTTPS need the real domain. Use `/freelancers/<name>` meanwhile.
4. Razorpay live and the real launch need the domain: switch `CADDY_FILE=Caddyfile`, set `SITE_URL=https://yourdomain`, `ROOT_DOMAIN`, and run `docker compose up -d`.

## Appendix: Hostinger VPS
- In hPanel choose the **Ubuntu 24.04** template (or the "Ubuntu with Docker" template, then skip the Docker install line).
- Find the server IP and the root password under VPS, Overview. SSH: `ssh root@IP`.
- If the Hostinger firewall is on (VPS, Security, Firewall), allow ports 22, 80 and 443.
- Check your Hostinger account for a free domain that may come with your plan. If you have one, use it, and point its DNS (Hostinger DNS zone) with the same three records from step 2. Without Cloudflare, the wildcard certificate step needs a Caddy DNS plugin for your DNS host; the simplest path is to move DNS to Cloudflare (free).
