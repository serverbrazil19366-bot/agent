#!/usr/bin/env bash
# Backup for CloudPanel mode: database dump + uploaded files. Keeps 14 days.
set -euo pipefail
cd "$(dirname "$0")"
DC="docker compose -f docker-compose.cloudpanel.yml"
DEST="${BACKUP_DIR:-$HOME/astra-backups}"; mkdir -p "$DEST"
STAMP="$(date +%F-%H%M)"
$DC exec -T db pg_dump -U astra astra | gzip > "$DEST/db-$STAMP.sql.gz"
docker run --rm -v astranexora_storage:/s -v astranexora_appdata:/d -v "$DEST":/out debian:bookworm-slim tar czf "/out/files-$STAMP.tar.gz" -C / s d
find "$DEST" -type f -mtime +14 -delete
echo "Backup written to $DEST ($STAMP)."
