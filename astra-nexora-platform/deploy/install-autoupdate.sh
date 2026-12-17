#!/usr/bin/env bash
# One-time setup on the server: run as root from the deploy folder.
set -euo pipefail
cd "$(dirname "$0")"
D="$(pwd)"
chmod +x autoupdate-cloudpanel.sh
printf '*/5 * * * * root %s/autoupdate-cloudpanel.sh >> /var/log/astranexora-autoupdate.log 2>&1\n' "$D" > /etc/cron.d/astranexora-autoupdate
chmod 644 /etc/cron.d/astranexora-autoupdate
echo "Auto-update installed. New commits on this branch go live within 5 minutes."
