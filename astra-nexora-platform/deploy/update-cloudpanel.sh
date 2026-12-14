#!/usr/bin/env bash
# CloudPanel mode: backup, pull the latest code, rebuild, restart. Only touches the astranexora stack.
set -euo pipefail
cd "$(dirname "$0")"
./backup-cloudpanel.sh
git -C .. pull --ff-only
docker compose -f docker-compose.cloudpanel.yml up -d --build
docker compose -f docker-compose.cloudpanel.yml ps
