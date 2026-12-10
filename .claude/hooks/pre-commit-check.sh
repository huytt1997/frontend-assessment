#!/usr/bin/env bash
# PreToolUse hook (matcher Bash, if "Bash(git *)"). Blocks a Claude-issued
# git commit when `pnpm lint` or `tsc -b` fails (error-handling §2, D10).
#
# Read-only: runs only `pnpm --silent lint` and `pnpm --silent exec tsc -b`.
# Exit 0 allows the call; exit 2 blocks it and the stderr reason is shown to Claude.
# The settings `if` filter is best-effort, so this script re-checks the command.
set -uo pipefail

# Step 1: read the PreToolUse JSON and extract tool_input.command. Fails closed.
input="$(cat)"
if ! command_text="$(printf '%s' "$input" | node -e '
let data = "";
process.stdin.on("data", (c) => (data += c));
process.stdin.on("end", () => {
  try {
    const command = JSON.parse(data).tool_input.command;
    if (typeof command !== "string") process.exit(3);
    process.stdout.write(command);
  } catch (err) {
    process.exit(3);
  }
});
')"; then
  echo "pre-commit-check: could not read hook input; blocking to be safe" >&2
  exit 2
fi

# Step 2: match a `git` word, optional global options (-C <arg>, -c <arg>, --*),
# then `commit` as a whole word. Checked per segment, after leading VAR=value words.
COMMIT_RE='(^|[[:space:](`])git([[:space:]]+(-C[[:space:]]+[^[:space:]]+|-c[[:space:]]+[^[:space:]]+|--[^[:space:]]*))*[[:space:]]+commit([[:space:]]|$)'
is_commit=0
segments="$(printf '%s\n' "$command_text" | sed -E 's/&&|\|\||[;|]/\n/g')"
while IFS= read -r segment; do
  segment="${segment#"${segment%%[![:space:]]*}"}"
  while [[ "$segment" =~ ^[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*[[:space:]]+(.*)$ ]]; do
    segment="${BASH_REMATCH[1]}"
  done
  if [[ "$segment" =~ $COMMIT_RE ]]; then
    is_commit=1
    break
  fi
done <<< "$segments"

if [ "$is_commit" -eq 0 ]; then
  exit 0
fi

# Step 3: run the checks from the project root.
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
if ! cd "$ROOT"; then
  echo "pre-commit-check: cannot enter project dir $ROOT; blocking to be safe" >&2
  exit 2
fi

# run_step <label> <pnpm args...>: on failure, block with the label and a log tail.
run_step() {
  local label="$1" out rc
  shift
  out="$(pnpm --silent "$@" 2>&1)"
  rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "Commit blocked by .claude/hooks/pre-commit-check.sh: $label failed. Fix the root cause (error-handling §2); do not bypass with --no-verify." >&2
    printf '%s\n' "$out" | tail -n 40 >&2
    exit 2
  fi
}

run_step lint lint
run_step "typecheck (tsc -b)" exec tsc -b
exit 0
