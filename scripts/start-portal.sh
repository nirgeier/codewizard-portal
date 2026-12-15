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
# 2. Port check
# ---------------------------------------------------------------------------
if lsof -ti tcp:"$PORT" >/dev/null 2>&1; then
  PIDS="$(lsof -ti tcp:"$PORT" | tr '\n' ' ')"
  echo "Port $PORT is already in use (PIDs: $PIDS)." >&2
  echo "Stop it first, or pick another port: ./scripts/start-portal.sh --port 3001" >&2
  exit 1
fi

# ---------------------------------------------------------------------------
# 3. Start the Next.js dev server
# ---------------------------------------------------------------------------
echo "Starting the course portal at http://localhost:$PORT"
echo "Press Ctrl+C to stop."
exec npm run dev -- --port "$PORT" --hostname "$HOST"
