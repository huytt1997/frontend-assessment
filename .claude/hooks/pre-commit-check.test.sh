#!/usr/bin/env bash
# Behavioural tests for .claude/hooks/pre-commit-check.sh.
#
# The hook runs with a stub `pnpm` first on PATH, so no real lint or typecheck
# runs here. Each case prints PASS Tn or FAIL Tn and the script exits 1 if any
# case fails.
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
HOOK="$HERE/pre-commit-check.sh"

WORK="$(mktemp -d)" || exit 2
trap 'rm -rf "$WORK"' EXIT

STUB_DIR="$WORK/bin"
mkdir -p "$STUB_DIR"
# Stub pnpm: logs its arguments, then exits STUB_TSC_EXIT for tsc calls when that
# is set, otherwise STUB_EXIT (default 0).
cat > "$STUB_DIR/pnpm" <<'STUB'
#!/usr/bin/env bash
echo "$*" >> "$STUB_LOG"
case "$*" in
  *tsc*) if [ -n "${STUB_TSC_EXIT:-}" ]; then exit "$STUB_TSC_EXIT"; fi ;;
esac
exit "${STUB_EXIT:-0}"
STUB
chmod +x "$STUB_DIR/pnpm"

FAILS=0
RC=0
LOG="$WORK/log"
ERR="$WORK/err"
kv=""

pass() { echo "PASS $1"; }
fail_case() { echo "FAIL $1: $2"; FAILS=$((FAILS + 1)); }

# hook_input <command>: the PreToolUse JSON the hook reads on stdin.
hook_input() {
  node -e 'process.stdout.write(JSON.stringify({ tool_name: "Bash", tool_input: { command: process.argv[1] } }))' "$1"
}

# run_hook <stdin> [VAR=value ...]: runs the hook with the stub on PATH.
# Sets RC (exit code), LOG (stub invocation log) and ERR (hook stderr).
run_hook() {
  local payload="$1"
  shift
  : > "$LOG"
  : > "$ERR"
  printf '%s' "$payload" | (
    export PATH="$STUB_DIR:$PATH" CLAUDE_PROJECT_DIR="$ROOT" STUB_LOG="$LOG"
    unset STUB_EXIT STUB_TSC_EXIT
    for kv in "$@"; do export "$kv"; done
    "$HOOK"
  ) 2>"$ERR"
  RC=$?
}

log_count() { wc -l < "$LOG" | tr -d ' '; }
log_has() { grep -qF -- "$1" "$LOG"; }
err_has() { grep -qF -- "$1" "$ERR"; }

# T1: a non-commit command is allowed without running pnpm.
run_hook "$(hook_input 'git status')"
if [ "$RC" -eq 0 ] && [ "$(log_count)" -eq 0 ]; then
  pass T1
else
  fail_case T1 "rc=$RC log_lines=$(log_count)"
fi

# T2: a plain commit runs lint, then tsc -b, and is allowed when both pass.
run_hook "$(hook_input 'git commit -m "x"')"
if [ "$RC" -eq 0 ] && [ "$(log_count)" -eq 2 ] \
  && sed -n 1p "$LOG" | grep -qF lint \
  && sed -n 2p "$LOG" | grep -qF 'tsc -b'; then
  pass T2
else
  fail_case T2 "rc=$RC log=$(tr '\n' '|' < "$LOG")"
fi

# T3: a failing lint blocks with exit 2, names the step, forbids --no-verify,
# and stops before tsc runs.
run_hook "$(hook_input 'git commit -m "x"')" STUB_EXIT=1
if [ "$RC" -eq 2 ] && err_has "Commit blocked" && err_has lint \
  && err_has -- "--no-verify" && [ "$(log_count)" -eq 1 ]; then
  pass T3
else
  fail_case T3 "rc=$RC log_lines=$(log_count) err=$(tr '\n' ' ' < "$ERR")"
fi

# T4: a commit chained after another command is still checked.
run_hook "$(hook_input 'pnpm lint && git commit -m x')"
if [ "$RC" -eq 0 ] && log_has 'tsc -b'; then
  pass T4
else
  fail_case T4 "rc=$RC log=$(tr '\n' '|' < "$LOG")"
fi

# T5: a commit with a global option (-C) is still checked.
run_hook "$(hook_input 'git -C . commit -m x')"
if [ "$RC" -eq 0 ] && log_has lint; then
  pass T5
else
  fail_case T5 "rc=$RC log=$(tr '\n' '|' < "$LOG")"
fi

# T6: git subcommands that merely contain or mention "commit" are not checked.
t6_ok=1
t6_detail=""
for cmd in 'git commit-tree abc' 'git log --grep commit'; do
  run_hook "$(hook_input "$cmd")"
  if [ "$RC" -ne 0 ] || [ "$(log_count)" -ne 0 ]; then
    t6_ok=0
    t6_detail="$cmd rc=$RC log_lines=$(log_count)"
    break
  fi
done
if [ "$t6_ok" -eq 1 ]; then
  pass T6
else
  fail_case T6 "$t6_detail"
fi

# T7: unreadable hook input blocks (fails closed) with a clear message.
run_hook 'not json'
if [ "$RC" -eq 2 ] && err_has "could not read hook input" && [ "$(log_count)" -eq 0 ]; then
  pass T7
else
  fail_case T7 "rc=$RC err=$(tr '\n' ' ' < "$ERR")"
fi

# T8: a failing tsc -b blocks with exit 2 and names the typecheck step.
run_hook "$(hook_input 'git commit -m x')" STUB_TSC_EXIT=1
if [ "$RC" -eq 2 ] && err_has typecheck; then
  pass T8
else
  fail_case T8 "rc=$RC err=$(tr '\n' ' ' < "$ERR")"
fi

# T9: an env-prefixed commit is still checked.
run_hook "$(hook_input 'A=1 git commit -m x')"
if [ "$RC" -eq 0 ] && log_has lint; then
  pass T9
else
  fail_case T9 "rc=$RC log=$(tr '\n' '|' < "$LOG")"
fi

if [ "$FAILS" -eq 0 ]; then
  echo "OK pre-commit-check"
  exit 0
fi
echo "$FAILS case(s) failed"
exit 1
