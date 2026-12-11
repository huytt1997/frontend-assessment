#!/usr/bin/env bash
# Smoke test for the Docker image and Compose stack (plan 11).
# Builds and starts the stack, checks SPA routes and the cache headers, then
# always tears the stack down, even when a check fails.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_PORT="${APP_PORT:-8080}"
BASE_URL="http://localhost:${APP_PORT}"
SMOKE_MAX_ATTEMPTS="${SMOKE_MAX_ATTEMPTS:-30}"
READY_POLL_INTERVAL_SECONDS=1
SPA_SHELL_MARKER='<div id="root">'
IMMUTABLE_TOKEN='immutable'
NO_CACHE_TOKEN='no-cache'
EXPECTED_TITLE='Phiro Furniture Catalog'
EXPECTED_API_BASE='http://localhost:8000'

SCRATCH=""

cd "$REPO_ROOT"

fail() {
  echo "docker-smoke: FAIL: $*" >&2
  exit 1
}

cleanup() {
  local status=$?
  echo "docker-smoke: tearing down the Compose stack"
  if ! docker compose down --remove-orphans; then
    echo "docker-smoke: WARNING: 'docker compose down' failed; check 'docker compose ps'" >&2
  fi
  if [[ -n "$SCRATCH" ]]; then
    rm -rf "$SCRATCH"
  fi
  exit "$status"
}

# fetch PATH BODY_FILE HEADERS_FILE -> prints the HTTP status code.
fetch() {
  curl -sS -o "$2" -D "$3" -w '%{http_code}' "${BASE_URL}$1"
}

# header_value NAME HEADERS_FILE -> prints the last header value (case-insensitive).
header_value() {
  local line
  line="$(tr -d '\r' < "$2" | grep -i "^$1:" | tail -n 1 || true)"
  printf '%s' "${line#*:}" | sed 's/^ *//'
}

wait_until_ready() {
  local attempt
  for ((attempt = 1; attempt <= SMOKE_MAX_ATTEMPTS; attempt++)); do
    if curl -fsS -o /dev/null "${BASE_URL}/" 2>/dev/null; then
      return 0
    fi
    sleep "$READY_POLL_INTERVAL_SECONDS"
  done
  docker compose logs --tail 50 >&2 || true
  fail "${BASE_URL}/ did not respond after ${SMOKE_MAX_ATTEMPTS} attempts"
}

check_spa_route() {
  local path="$1" status
  status="$(fetch "$path" "$SCRATCH/route.body" "$SCRATCH/route.headers")" \
    || fail "GET ${path} could not connect to ${BASE_URL}"
  [[ "$status" == "200" ]] || fail "GET ${path} returned HTTP ${status}, expected 200"
  grep -qF "$SPA_SHELL_MARKER" "$SCRATCH/route.body" \
    || fail "GET ${path} did not return the SPA shell (missing ${SPA_SHELL_MARKER})"
  echo "docker-smoke: ok GET ${path} -> 200 SPA shell"
}

check_index_not_cached_long_term() {
  local status cache_control
  status="$(fetch / "$SCRATCH/index.body" "$SCRATCH/index.headers")" \
    || fail "GET / could not connect to ${BASE_URL}"
  cache_control="$(header_value cache-control "$SCRATCH/index.headers")"
  [[ "$cache_control" == *"$NO_CACHE_TOKEN"* ]] \
    || fail "GET / Cache-Control is '${cache_control}', expected it to contain ${NO_CACHE_TOKEN}"
  echo "docker-smoke: ok GET / Cache-Control contains ${NO_CACHE_TOKEN}"
}

check_hashed_asset_immutable() {
  local index_html asset status cache_control
  index_html="$(curl -fsS "${BASE_URL}/")" || fail "GET / could not connect to ${BASE_URL}"
  asset="$(printf '%s' "$index_html" | grep -oE '/assets/[^"]+\.js' | head -n 1 || true)"
  [[ -n "$asset" ]] || fail "index.html references no /assets/*.js bundle"
  status="$(fetch "$asset" "$SCRATCH/asset.body" "$SCRATCH/asset.headers")" \
    || fail "GET ${asset} could not connect to ${BASE_URL}"
  [[ "$status" == "200" ]] || fail "GET ${asset} returned HTTP ${status}, expected 200"
  cache_control="$(header_value cache-control "$SCRATCH/asset.headers")"
  [[ "$cache_control" == *"$IMMUTABLE_TOKEN"* ]] \
    || fail "GET ${asset} Cache-Control is '${cache_control}', expected it to contain ${IMMUTABLE_TOKEN}"
  echo "docker-smoke: ok GET ${asset} -> Cache-Control contains ${IMMUTABLE_TOKEN}"
}

# The served index.html must carry the app name in its <title>.
check_app_title() {
  local index_html
  index_html="$(curl -fsS "${BASE_URL}/")" || fail "GET / could not connect to ${BASE_URL}"
  grep -qF "<title>${EXPECTED_TITLE}</title>" <<< "$index_html" \
    || fail "GET / <title> is not '${EXPECTED_TITLE}'"
  echo "docker-smoke: ok GET / title is ${EXPECTED_TITLE}"
}

# The main module bundle (the <script type=module src> in index.html) must have the default API
# base baked in at build time.
check_api_base_baked() {
  local index_html script_src bundle
  index_html="$(curl -fsS "${BASE_URL}/")" || fail "GET / could not connect to ${BASE_URL}"
  script_src="$(printf '%s' "$index_html" | grep -oE '<script[^>]*type="module"[^>]*src="[^"]+"' | grep -oE 'src="[^"]+"' | head -n 1 | sed -E 's/^src="//; s/"$//' || true)"
  [[ -n "$script_src" ]] || fail "index.html has no module script"
  bundle="$(curl -fsS "${BASE_URL}${script_src}")" || fail "GET ${script_src} could not connect to ${BASE_URL}"
  grep -qF "$EXPECTED_API_BASE" <<< "$bundle" \
    || fail "main bundle ${script_src} does not contain ${EXPECTED_API_BASE}"
  echo "docker-smoke: ok main bundle ${script_src} contains ${EXPECTED_API_BASE}"
}

# The image HEALTHCHECK must report healthy, so 'docker compose ps' shows it.
check_container_healthy() {
  local container health="" attempt
  container="$(docker compose ps -q web 2>/dev/null || true)"
  for ((attempt = 1; attempt <= SMOKE_MAX_ATTEMPTS; attempt++)); do
    health="$(docker inspect -f '{{.State.Health.Status}}' "$container" 2>/dev/null || true)"
    if [[ "$health" == "healthy" ]]; then
      echo "docker-smoke: ok container health is healthy"
      return 0
    fi
    if [[ "$health" == "unhealthy" ]]; then
      docker compose logs --tail 50 >&2 || true
      fail "container health is unhealthy (the image HEALTHCHECK failed)"
    fi
    sleep "$READY_POLL_INTERVAL_SECONDS"
  done
  fail "container health is '${health}' after ${SMOKE_MAX_ATTEMPTS} attempts, expected healthy"
}

command -v docker >/dev/null 2>&1 || fail "docker is not installed or not on PATH"
docker info >/dev/null 2>&1 || fail "the Docker daemon is not reachable (start Docker Desktop)"
SCRATCH="$(mktemp -d)"
trap cleanup EXIT

echo "docker-smoke: building and starting the stack on ${BASE_URL}"
docker compose up -d --build

wait_until_ready
check_spa_route /
check_spa_route /products/ast_00001
check_spa_route /jobs
check_spa_route /does-not-exist
check_index_not_cached_long_term
check_hashed_asset_immutable
check_app_title
check_api_base_baked
check_container_healthy

echo "docker-smoke: PASS"
