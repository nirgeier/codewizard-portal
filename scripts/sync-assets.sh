#!/usr/bin/env bash
# Copy the shared brand assets into every site's public/ folder so they are
# served at the site root (Next static export only serves files from public/).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
for site in "$ROOT"/sites/*/; do
  [ -d "$site/public" ] || continue
  for asset in codeWizard.png elbit.png elbit-white.png; do
    cp "$ROOT/shared/assets/$asset" "$site/public/$asset"
  done
  echo "synced brand assets -> $site/public"
done
