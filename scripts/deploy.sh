#!/usr/bin/env bash
# Runs ON THE SERVER (started by the GitLab pipeline, or by hand):
#   bash scripts/deploy.sh staging [commit]   → builds the staging websites (with the editor)
#   bash scripts/deploy.sh live [commit]      → builds the live websites (no editor) and the dashboard
# Layout on the server (see deploy/SERVER-SETUP.md):
#   /srv/websites/<target>/repo      git checkout (branch staging or main)
#   /srv/websites/<target>/run/<app> the built app that pm2 runs
#   /srv/websites/env/<app>.env      settings per app (never in Git)
set -euo pipefail

TARGET="${1:?usage: deploy.sh staging|live [commit]}"
COMMIT="${2:-}"
ROOT="${WEBSITES_ROOT:-/srv/websites}"
SITES="${WEBSITES_SITES:-joywo site-2 site-3}"   # override in /srv/websites/deploy.env
[ -f "$ROOT/deploy.env" ] && source "$ROOT/deploy.env"

case "$TARGET" in
  staging) BRANCH=staging; EDITOR=true;  APPS="$SITES" ;;
  live)    BRANCH=main;    EDITOR=false; APPS="$SITES dashboard" ;;
  *) echo "Unknown target: $TARGET" >&2; exit 1 ;;
esac

REPO="$ROOT/$TARGET/repo"
RUN="$ROOT/$TARGET/run"
echo "==> Deploying $TARGET (branch $BRANCH${COMMIT:+, commit ${COMMIT:0:8}})"

cd "$REPO"
git fetch --quiet origin "$BRANCH"
git checkout --quiet -B "$BRANCH" "origin/$BRANCH"
if [ -n "$COMMIT" ] && git cat-file -e "$COMMIT^{commit}" 2>/dev/null; then git reset --quiet --hard "$COMMIT"; fi

echo "==> Installing packages"
[ "${SKIP_INSTALL:-}" = 1 ] || npm ci --no-audit --no-fund

# Build everything first; only switch the running apps if every build worked.
for app in $APPS; do
  echo "==> Building $app"
  if [ "$app" = "dashboard" ]; then
    npx nuxt build dashboard
  else
    # Build-time settings for the editor (staging only)
    ENABLE_EDITOR="$EDITOR" \
    STUDIO_REPOSITORY_PROVIDER="${STUDIO_REPOSITORY_PROVIDER:-gitlab}" \
    STUDIO_REPOSITORY_OWNER="${STUDIO_REPOSITORY_OWNER:-victorkbuzes}" \
    STUDIO_REPOSITORY_REPO="${STUDIO_REPOSITORY_REPO:-cmc}" \
    STUDIO_REPOSITORY_BRANCH=staging \
      npx nuxt build "$app"
  fi
done

echo "==> Switching to the new builds"
mkdir -p "$RUN"
for app in $APPS; do
  rm -rf "$RUN/$app.new" "$RUN/$app.old"
  cp -a "$REPO/$app/.output" "$RUN/$app.new"
  [ -d "$RUN/$app" ] && mv "$RUN/$app" "$RUN/$app.old"
  mv "$RUN/$app.new" "$RUN/$app"
done

cd "$REPO"
pm2 startOrReload deploy/ecosystem.config.cjs --only "$(for app in $APPS; do printf '%s-%s,' "$TARGET" "$app"; done | sed 's/,$//')" --update-env
pm2 save --force >/dev/null
echo "==> $TARGET deployed: $(git log -1 --format='%h %s')"
