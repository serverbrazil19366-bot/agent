#!/usr/bin/env bash
# Pull the latest code and restart. Takes a backup first.
set -euo pipefail
cd "$(dirname "$0")"
./backup.sh
git -C .. pull --ff-only
docker compose up -d --build
docker compose ps
