#!/usr/bin/env bash
# Builds and publishes the latest main on the OVH VPS. Run by GitHub Actions over SSH
# (.github/workflows/deploy-vps.yml) or by hand: /www/wwwroot/spassmitdeutschbenin.com/repo/deploy/vps/deploy.sh
# The live site keeps running until the new build is ready; a failed build changes nothing.
set -euo pipefail

# git checkout below may rewrite this file while it runs: run from a private copy.
if [ -z "${SMD_DEPLOY_COPY:-}" ]; then
  tmp=$(mktemp /tmp/smd-deploy.XXXXXX.sh); cp "$0" "$tmp"
  SMD_DEPLOY_COPY=1 exec bash "$tmp" "$@"
fi
trap 'rm -f "$0"' EXIT

# Over SSH (forced command) the branch comes from the client: "deploy <branch>".
if [ -n "${SSH_ORIGINAL_COMMAND:-}" ]; then
  set -- $SSH_ORIGINAL_COMMAND
  [ "${1:-}" = deploy ] || { echo "usage: deploy [branch]"; exit 2; }
  [ -n "${2:-}" ] && DEPLOY_BRANCH=$2
fi
[[ "${DEPLOY_BRANCH:-main}" =~ ^[A-Za-z0-9._/-]+$ ]] || { echo "bad branch"; exit 2; }
exec 9>/tmp/smd-deploy.lock
flock -w 600 9

BASE=/www/wwwroot/spassmitdeutschbenin.com
REPO=$BASE/repo
BRANCH=${DEPLOY_BRANCH:-main}
[ -s "$BASE/shared/.env" ] || { echo "missing $BASE/shared/.env"; exit 1; }
export PATH=/opt/node22/bin:$PATH

cd "$REPO"
git fetch -q origin "$BRANCH"
git checkout -q -f -B "$BRANCH" "origin/$BRANCH"
SHA=$(git rev-parse --short HEAD)
echo "==> Building $SHA"

npm ci --include=optional --no-audit --no-fund --loglevel=error
# Next.js reads the NEXT_PUBLIC_* values and DATABASE_URL from this file at build time (gitignored).
ln -sfn "$BASE/shared/.env" "$REPO/.env.production.local"
STANDALONE=1 npm run build

REL=$BASE/releases/$(date +%Y%m%d%H%M%S)-$SHA
mkdir -p "$BASE/releases"
cp -a .next/standalone "$REL"
cp -a .next/static "$REL/.next/static"
rm -rf "$REL/public" && cp -a public "$REL/public"
# Files sent by students live in shared/uploads, so that they survive every update.
mkdir -p "$BASE/shared/uploads"
[ -d "$REL/public/uploads" ] && cp -an "$REL/public/uploads/." "$BASE/shared/uploads/"
rm -rf "$REL/public/uploads" && ln -s "$BASE/shared/uploads" "$REL/public/uploads"
rm -f "$REL/.env.production.local"
PREV=$(readlink -f "$BASE/current" 2>/dev/null || true)
ln -sfn "$REL" "$BASE/current.tmp" && mv -Tf "$BASE/current.tmp" "$BASE/current"

ECO="$REPO/deploy/vps/ecosystem.config.cjs"
healthy() { # port
  for _ in $(seq 1 30); do
    curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:$1/" && return 0
    sleep 1
  done
  return 1
}
rollback() {
  echo "!! Health check failed on $1, rolling back to ${PREV:-nothing}"
  if [ -n "$PREV" ] && [ -d "$PREV" ]; then
    ln -sfn "$PREV" "$BASE/current.tmp" && mv -Tf "$BASE/current.tmp" "$BASE/current"
    pm2 startOrRestart "$ECO" --update-env >/dev/null || true
  fi
  rm -rf "$REL"
  exit 1
}
# One process at a time: nginx keeps sending visitors to the other one meanwhile.
pm2 startOrRestart "$ECO" --only smd-a --update-env >/dev/null || rollback smd-a
healthy 3070 || rollback smd-a
pm2 startOrRestart "$ECO" --only smd-b --update-env >/dev/null || rollback smd-b
healthy 3072 || rollback smd-b
pm2 save >/dev/null

# Keep the last 5 releases.
ls -1dt "$BASE"/releases/*/ | tail -n +6 | xargs -r rm -rf
echo "==> Live: $SHA"
