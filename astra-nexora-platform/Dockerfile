# Astra Nexora app image. Build context is this folder.
FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npx prisma@6 generate && npm run build
EXPOSE 3100
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s CMD curl -fsS http://127.0.0.1:3100/api/health || exit 1
# Fill the page placeholders with SITE_URL, apply any new database migrations, then start. Safe to run every time.
CMD ["sh", "-c", "node scripts/apply-site-url.mjs && npx prisma@6 migrate deploy && npm start"]
