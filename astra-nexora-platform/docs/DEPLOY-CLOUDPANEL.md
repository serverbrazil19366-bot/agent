# Deploy on a server that already runs CloudPanel

Use this when the VPS already hosts other sites through CloudPanel (nginx on ports 80 and 443). Our app runs in its own Docker stack, listens only on `127.0.0.1:3180`, and CloudPanel proxies a hostname to it. Nothing existing is changed.

## What this does not touch
- No OS reinstall, no change to CloudPanel, nginx, MySQL, or other sites.
- Containers, volumes and network use the project name `astranexora`. Other Docker projects are not affected.
- The app is capped at 1.5 GB RAM and 1.5 CPU, the database at 512 MB, so other sites keep their share.
- Ports 80/443 are not used by us. The app port is bound to localhost only, so it is not reachable from the internet except through CloudPanel.

## 0. Before you start (read only)
1. hPanel, VPS, Snapshot & backups: take a **snapshot** first. It is the undo button.
2. SSH in: `ssh root@SERVER_IP`.
3. Check what is there (these only read):
```
free -h
df -h /
docker --version
ss -ltnp | grep -E ':3180\b' || echo "port 3180 is free"
```
You need about 2 GB free RAM and 10 GB free disk. If port 3180 is taken, tell me and I will change it.

## 1. Install Docker (skip if `docker --version` worked)
```
curl -fsSL https://get.docker.com | sh
```
This adds Docker only. It does not restart nginx or CloudPanel.

## 2. Get the code
```
cd ~ && git clone https://github.com/serverbrazil19366-bot/agent.git astranexora
cd astranexora && git checkout claude/elegant-maxwell-ylzs0o
cd astra-nexora-platform/deploy
cp .env.cloudpanel.example .env
nano .env
```
In `.env` set: `SITE_URL` (your sslip.io hostname, see step 4), `POSTGRES_PASSWORD` (long random), `AUTH_SECRET` (`openssl rand -hex 32`), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

## 3. Start
```
docker compose -f docker-compose.cloudpanel.yml up -d --build
docker compose -f docker-compose.cloudpanel.yml logs -f app
```
The first build takes 5 to 10 minutes. When the log says ready, press Ctrl+C. Then create the first admin:
```
docker compose -f docker-compose.cloudpanel.yml exec app npx tsx prisma/seed.ts
curl -s http://127.0.0.1:3180/api/health
```
The health call should print `{"ok":true}`.

## 4. Hostname and HTTPS in CloudPanel
Free hostname: your IP with dashes, for example IP `46.202.164.123` gives `astranexora-46-202-164-123.sslip.io`. It points to the server with no DNS setup. A real domain works the same way later: add an A record to the server IP and use that name here.

1. CloudPanel, Sites, **Add Site**, **Create a Reverse Proxy**.
2. Domain Name: `astranexora-46-202-164-123.sslip.io`. Reverse Proxy Url: `http://127.0.0.1:3180`. Create.
3. Open the new site, **SSL/TLS**, Actions, **New Let's Encrypt Certificate**, Create.
4. Make sure `.env` has `SITE_URL=https://astranexora-46-202-164-123.sslip.io`. If you changed it, run the `up -d` command from step 3 again.
5. Open the https address, then `/api/health`.

If uploads fail with "413", open the site in CloudPanel, Vhost, and add `client_max_body_size 25m;` inside the `server` block.

## 5. Backups (day one)
```
./backup-cloudpanel.sh
crontab -e
```
Cron line: `30 2 * * * cd ~/astranexora/astra-nexora-platform/deploy && ./backup-cloudpanel.sh`. Copy the backups folder (`~/astra-backups`) to another place now and then.

## 6. Updates
```
cd ~/astranexora/astra-nexora-platform/deploy && ./update-cloudpanel.sh
```

## 7. Limits of this setup
- Freelancer subdomain portfolios (`name.domain`) need a wildcard certificate and a real domain. Until then use `/freelancers/<name>`.
- Razorpay live and the public launch need your own domain. Moving later: backup, set up the new server, restore (`gunzip -c db-*.sql.gz | docker compose exec -T db psql -U astra astra`), copy the files archive.
- Do not stop or remove containers or volumes that are not named `astranexora-*`.
- To remove only ours: `docker compose -f docker-compose.cloudpanel.yml down` (add `-v` only if you want to delete our data too).
