#!/usr/bin/env bash
# Self-healing dev server watchdog.
# Run this ONCE in your own terminal:  ./dev-watch.sh
# It keeps `next dev` alive: if the server exits or crashes for any reason,
# it relaunches it automatically until you stop the script with Ctrl-C.

set -u

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

PORT="${PORT:-3000}"
MIN_BACKOFF=1
MAX_BACKOFF=10
backoff=$MIN_BACKOFF

child_pid=""

cleanup() {
  echo ""
  echo "[dev-watch] Stopping. Shutting down dev server..."
  if [[ -n "$child_pid" ]] && kill -0 "$child_pid" 2>/dev/null; then
    kill "$child_pid" 2>/dev/null
    wait "$child_pid" 2>/dev/null
  fi
  exit 0
}
trap cleanup INT TERM

echo "[dev-watch] Watching dev server on port ${PORT}. Press Ctrl-C to stop."

while true; do
  start_ts=$(date +%s)
  echo "[dev-watch] $(date '+%H:%M:%S') starting: npm run dev"

  npm run dev &
  child_pid=$!
  wait "$child_pid"
  exit_code=$?
  child_pid=""

  run_seconds=$(( $(date +%s) - start_ts ))
  echo "[dev-watch] $(date '+%H:%M:%S') dev server exited (code ${exit_code}) after ${run_seconds}s."

  # If it ran for a healthy stretch, reset backoff; otherwise grow it to avoid hot-looping.
  if (( run_seconds >= 15 )); then
    backoff=$MIN_BACKOFF
  else
    backoff=$(( backoff * 2 ))
    (( backoff > MAX_BACKOFF )) && backoff=$MAX_BACKOFF
  fi

  echo "[dev-watch] restarting in ${backoff}s..."
  sleep "$backoff"
done
