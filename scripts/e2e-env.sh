#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STATE_DIR="$ROOT/.e2e"
PID_FILE="$STATE_DIR/vite.pid"
LOG_FILE="$STATE_DIR/vite.log"

export SGB_E2E_API_PORT="${SGB_E2E_API_PORT:-3334}"
export SGB_E2E_WEB_PORT="${SGB_E2E_WEB_PORT:-4173}"
export SGB_E2E_MAILPIT_PORT="${SGB_E2E_MAILPIT_PORT:-8025}"

API_URL="http://localhost:$SGB_E2E_API_PORT"
WEB_URL="http://localhost:$SGB_E2E_WEB_PORT"
MAILPIT_URL="http://localhost:$SGB_E2E_MAILPIT_PORT"

fail() {
  echo "dev:e2e: $*" >&2
  exit 1
}

backend_dir() {
  local dir
  if [ -n "${SGB_BACKEND_DIR:-}" ]; then
    dir="$SGB_BACKEND_DIR"
  else
    # Pelo git, não pela pasta atual: numa worktree a pasta irmã não é o back.
    local common
    common="$(git -C "$ROOT" rev-parse --path-format=absolute --git-common-dir)"
    dir="$(dirname "$common")/../sgb-backend"
  fi

  if [ ! -f "$dir/package.json" ]; then
    fail "não achei o sgb-backend em $dir. Clone-o ao lado do sgb-frontend ou defina SGB_BACKEND_DIR."
  fi
  (cd "$dir" && pwd)
}

run_backend() {
  local dir
  dir="$(backend_dir)"
  if ! grep -q "\"$1\":" "$dir/package.json"; then
    fail "o sgb-backend em $dir não tem o script $1 (a branch dele é anterior à SGB-70). Troque a branch do back ou aponte SGB_BACKEND_DIR para outro checkout."
  fi
  if [ ! -d "$dir/node_modules" ]; then
    echo "dev:e2e: instalando as dependências do back em $dir"
    (cd "$dir" && npm ci)
  fi
  (cd "$dir" && npm run --silent "$1")
}

vite_running() {
  [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2> /dev/null
}

responds() {
  curl -s -o /dev/null "$1"
}

up() {
  [ -x "$ROOT/node_modules/.bin/vite" ] || fail "rode npm ci no sgb-frontend antes."

  run_backend e2e:up

  if vite_running; then
    echo "dev:e2e: o front já está no ar (pid $(cat "$PID_FILE"))."
  else
    if responds "$WEB_URL"; then
      fail "a porta $SGB_E2E_WEB_PORT já está ocupada por outro processo. Pare-o ou use outra SGB_E2E_WEB_PORT."
    fi

    mkdir -p "$STATE_DIR"
    # Chama o binário do Vite direto (sem npx) para o pid salvo ser o do servidor.
    VITE_BASE_URL_API="$API_URL" nohup "$ROOT/node_modules/.bin/vite" \
      --mode e2e --port "$SGB_E2E_WEB_PORT" --strictPort --open false \
      > "$LOG_FILE" 2>&1 &
    echo $! > "$PID_FILE"

    for _ in $(seq 1 60); do
      if responds "$WEB_URL"; then break; fi
      if ! vite_running; then
        cat "$LOG_FILE" >&2
        fail "o Vite não subiu (log acima, em $LOG_FILE)."
      fi
      sleep 1
    done
    responds "$WEB_URL" || fail "o Vite não respondeu em 60 s (log em $LOG_FILE)."
  fi

  cat << EOF

Ambiente e2e no ar:
  Front    $WEB_URL
  API      $API_URL
  Mailpit  $MAILPIT_URL
Usuários do seed: e2e/fixtures/users.ts (mesma senha para todos).
Para derrubar: npm run dev:e2e:down
EOF
}

down() {
  if vite_running; then
    kill "$(cat "$PID_FILE")"
    echo "dev:e2e: front parado."
  fi
  rm -f "$PID_FILE"

  run_backend e2e:down
}

status() {
  if vite_running; then
    echo "Front    $WEB_URL (pid $(cat "$PID_FILE"))"
  else
    echo "Front    parado"
  fi
  run_backend e2e:status
}

case "${1:-}" in
  up) up ;;
  down) down ;;
  status) status ;;
  *) fail "uso: scripts/e2e-env.sh up|down|status" ;;
esac
