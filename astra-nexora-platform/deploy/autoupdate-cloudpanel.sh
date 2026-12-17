#!/usr/bin/env bash
# Auto-deploy for the CloudPanel stack. Runs from cron every 5 minutes.
# If the deploy branch has new commits: backup, pull, rebuild, health-check; if unhealthy, roll back to the previous commit.
# Only touches the astranexora stack. Log: /var/log/astranexora-autoupdate.log
set -uo pipefail
cd "$(dirname "$0")"
exec 9>/tmp/astranexora-autoupdate.lock; flock -n 9 || exit 0
REPO="$(cd .. && git rev-parse --show-toplevel)"
BRANCH="$(git -C "$REPO" rev-parse --abbrev-ref HEAD)"
C="docker compose -f docker-compose.cloudpanel.yml"
log() { echo "[$(date '+%F %T')] $*"; }
healthy() { for _ in $(seq 1 30); do curl -fsS http://127.0.0.1:3180/api/health >/dev/null 2>&1 && return 0; sleep 4; done; return 1; }

git -C "$REPO" fetch -q origin "$BRANCH" || { log "fetch failed"; exit 0; }
OLD="$(git -C "$REPO" rev-parse HEAD)"; NEW="$(git -C "$REPO" rev-parse "origin/$BRANCH")"
[ "$OLD" = "$NEW" ] && exit 0
[ "$(cat /tmp/astranexora-bad-commit 2>/dev/null)" = "$NEW" ] && exit 0
log "new commit $OLD -> $NEW"
./backup-cloudpanel.sh >/dev/null 2>&1 || log "backup warning"
git -C "$REPO" merge --ff-only "origin/$BRANCH" || { log "cannot fast-forward, stopping"; exit 1; }
$C up -d --build >/dev/null 2>&1
if healthy; then log "deployed $NEW OK"; exit 0; fi
log "UNHEALTHY after $NEW, rolling back to $OLD"
git -C "$REPO" reset -q --hard "$OLD"
$C up -d --build >/dev/null 2>&1
healthy && log "rollback OK (running $OLD). Fix the code and push again." || log "ROLLBACK ALSO UNHEALTHY, check docker logs"
# stay on OLD until a newer commit appears: remember the bad commit so we do not retry it every 5 minutes
echo "$NEW" > /tmp/astranexora-bad-commit
