#!/usr/bin/env bash
#
# start-portal.sh - start the CodeWizard course portal locally.
#
# Usage:
#   ./scripts/start-portal.sh                 start on http://localhost:3000
#   ./scripts/start-portal.sh --port 4000     start on a custom port
#   HOST=0.0.0.0 ./scripts/start-portal.sh    expose on the LAN instead of localhost
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-3000}"
HOST="${HOST:-127.0.0.1}"

while [ $# -gt 0 ]; do
  case "$1" in
    --port|-p)
      PORT="${2:?--port needs a value}"
      shift 2
      ;;
    --host|-H)
      HOST="${2:?--host needs a value}"
      shift 2
      ;;
    -h|--help)
      sed -n '3,9p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown option: $1 (see --help)" >&2
      exit 1
      ;;
  esac
done

# ---------------------------------------------------------------------------
# 1. Prerequisites
# ---------------------------------------------------------------------------
command -v node >/dev/null 2>&1 || { echo "node is not installed" >&2; exit 1; }
command -v npm  >/dev/null 2>&1 || { echo "npm is not installed"  >&2; exit 1; }

if [ ! -d node_modules ]; then
  echo "Installing dependencies (first run)..."
  npm install
fi

# ---------------------------------------------------------------------------
# 2. Port check - free the port if something is listening on it
# ---------------------------------------------------------------------------
# Only LISTEN sockets count: a browser tab connected to localhost:3000 is a
# client, not a server, and must not block startup.
if lsof -ti tcp:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  PIDS="$(lsof -ti tcp:"$PORT" -sTCP:LISTEN | tr '\n' ' ')"
  echo "Port $PORT is in use (PIDs: $PIDS) - stopping it..."
  kill $PIDS 2>/dev/null || true
  for _ in 1 2 3 4 5; do
    lsof -ti tcp:"$PORT" -sTCP:LISTEN >/dev/null 2>&1 || break
    sleep 1
  done
  if lsof -ti tcp:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    PIDS="$(lsof -ti tcp:"$PORT" -sTCP:LISTEN | tr '\n' ' ')"
    echo "Still listening (PIDs: $PIDS) - force killing..."
    kill -9 $PIDS 2>/dev/null || true
    sleep 1
  fi
  if lsof -ti tcp:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Could not free port $PORT." >&2
    exit 1
  fi
  echo "Port $PORT is free."
fi

# ---------------------------------------------------------------------------
# 3. Clean stale build output
# ---------------------------------------------------------------------------
# .next is shared between `next build` (production/export) and `next dev`,
# and mixing the two makes the dev server crash with missing manifests
# (middleware-manifest.json, routes-manifest.json). BUILD_ID is not a
# reliable marker (dev writes it too), so always start from a clean slate.
# Never wipe it under a running dev server: that breaks its webpack cache.
DEV_PIDS="$(pgrep -f "$ROOT/node_modules/.bin/next dev" | tr '\n' ' ' || true)"
if [ -n "$DEV_PIDS" ]; then
  echo "A Next dev server for this repo is already running (PIDs: $DEV_PIDS)." >&2
  echo "Stop it first, or reuse it at http://localhost:$PORT" >&2
  exit 1
fi
BUILD_PIDS="$(pgrep -f "$ROOT/node_modules/.bin/next build" | tr '\n' ' ' || true)"
if [ -n "$BUILD_PIDS" ]; then
  echo "A Next build for this repo is running (PIDs: $BUILD_PIDS)." >&2
  echo "Wait for it to finish - starting the dev server now would wipe its .next." >&2
  exit 1
fi
if [ -d .next ]; then
  echo "Cleaning .next/ ..."
  rm -rf .next
fi

# ---------------------------------------------------------------------------
# 4. Start the Next.js dev server
# ---------------------------------------------------------------------------
echo "Starting the course portal at http://localhost:$PORT"
echo "Press Ctrl+C to stop."
exec npm run dev -- --port "$PORT" --hostname "$HOST"
