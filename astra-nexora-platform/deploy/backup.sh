#!/usr/bin/env bash
# Daily backup: database dump + uploaded files. Keeps 14 days. Run from the deploy folder (cron example in docs/DEPLOY.md).
set -euo pipefail
cd "$(dirname "$0")"
DEST="${BACKUP_DIR:-$HOME/astra-backups}"; mkdir -p "$DEST"
STAMP="$(date +%F-%H%M)"
docker compose exec -T db pg_dump -U astra astra | gzip > "$DEST/db-$STAMP.sql.gz"
docker run --rm -v deploy_storage:/s -v deploy_appdata:/d -v "$DEST":/out debian:bookworm-slim tar czf "/out/files-$STAMP.tar.gz" -C / s d
find "$DEST" -type f -mtime +14 -delete
echo "Backup written to $DEST ($STAMP). Copy it to another place too (another server or cloud storage)."
