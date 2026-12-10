#!/usr/bin/env bash
# Structural checker for the Claude Code configuration (CLAUDE.md, .claude/).
#
# Usage: check-claude-config.sh [--root DIR] [--manifest FILE] <mode> [args]
#   invariants            @-imports, frontmatter, size, settings JSON, .gitignore
#                         originals, untracked source dir, no source-dir mentions
#   rules [stem...]       each manifest section present in its rule file
#   enforcement           settings.json ask-list and hook wiring, hook test, .gitignore
#   entry                 CLAUDE.md index, README traceability
#   all                   invariants, rules, enforcement, entry (no early exit)
#   source DIR            every numbered source heading has a manifest row
#
# Output: one "FAIL: <message>" line per problem. On success "OK <mode>" and
# exit 0; any problem exits 1; a usage error exits 2.
set -uo pipefail

SELF_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$SELF_DIR/../.." && pwd)"
MANIFEST="$SELF_DIR/manifest.txt"

# Name of the source rules directory, assembled from two pieces so this script
# never contains the literal (the source is passed in only as a CLI argument).
SRC_NAME="foundational""-rules"

# The 20 entries .gitignore shipped with; they must survive every edit.
ORIGINAL_GITIGNORE='logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*
node_modules
dist
dist-ssr
*.local
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?'

# Permission entries that must sit in .claude/settings.json permissions.ask
# (plan 04, Task 3). Copied verbatim.
ASK_LIST=(
  'Bash(git push --force*)'
  'Bash(git push -f*)'
  'Bash(git push * --force*)'
  'Bash(git push * -f*)'
  'Bash(git push * +*)'
  'Bash(git push * --delete *)'
  'Bash(git push * -d *)'
  'Bash(git reset --hard*)'
  'Bash(git reset * --hard*)'
  'Bash(git branch -D*)'
  'Bash(git branch * -D*)'
  'Bash(git branch --delete --force*)'
  'Bash(git clean -f*)'
  'Bash(git clean * -f*)'
  'Bash(* --no-verify*)'
  'Bash(git commit -n*)'
  'Bash(git commit * -n*)'
)

# Phrases that must not appear in CLAUDE.md (it holds no rule prose).
FORBIDDEN_PHRASES='assertNever
dangerouslySetInnerHTML
off-by-one
@ts-ignore
React.lazy
backfill
allowlist'

# Headings and ids that .claude/README.md must carry.
README_HEADINGS='## Structure
## Loading mechanism
## Traceability
## Overlaps
## Project decisions
## Conflicts
## Gaps and follow-ups
## Known existing violations
## Verification'
README_IDS='C1 C2 C3 C4'

FAILS=0
LOADED=0
ROWS=""
T=""

fail() {
  echo "FAIL: $*"
  FAILS=$((FAILS + 1))
}

usage() {
  echo "usage: $(basename "$0") [--root DIR] [--manifest FILE] invariants | rules [stem...] | enforcement | entry | all | source DIR" >&2
  exit 2
}

# trim_var <text>: sets T to <text> without leading or trailing whitespace.
trim_var() {
  T="$1"
  T="${T#"${T%%[![:space:]]*}"}"
  T="${T%"${T##*[![:space:]]}"}"
}

# load_manifest: parses MANIFEST once into ROWS, a tab-separated temp file of
# "tag<TAB>home<TAB>kind<TAB>phrases". Malformed rows are failures.
load_manifest() {
  [ "$LOADED" -eq 1 ] && return 0
  LOADED=1
  ROWS="$(mktemp)" || { echo "FAIL: cannot create a temp file"; exit 2; }
  trap 'rm -f "$ROWS"' EXIT
  if [ ! -f "$MANIFEST" ]; then
    fail "manifest not found: $MANIFEST"
    return 0
  fi
  local line tag home kind phrases r
  while IFS= read -r line || [ -n "$line" ]; do
    trim_var "$line"
    line="$T"
    case "$line" in
      ''|'#'*) continue ;;
    esac
    case "$line" in
      *' :: '*' :: '*' :: '*) ;;
      *) fail "malformed manifest row: $line"; continue ;;
    esac
    tag="${line%% :: *}"
    r="${line#* :: }"
    home="${r%% :: *}"
    r="${r#* :: }"
    kind="${r%% :: *}"
    phrases="${r#* :: }"
    case "$kind" in
      full|pointer|meta) ;;
      *) fail "manifest row $tag has unknown kind: $kind"; continue ;;
    esac
    printf '%s\t%s\t%s\t%s\n' "$tag" "$home" "$kind" "$phrases" >> "$ROWS"
  done < "$MANIFEST"
}

# row_exists <tag>: true when the manifest has a row with that tag.
row_exists() {
  awk -F'\t' -v t="$1" '$1 == t { found = 1 } END { exit !found }' "$ROWS"
}

# has_heading <tag> <file>: a "## " or "### " heading line carries [tag].
has_heading() {
  awk -v m="[$1]" '(/^## / || /^### /) && index($0, m) { found = 1 } END { exit !found }' "$2"
}

# section_of <tag> <file>: text from each heading carrying [tag] up to the
# next line starting with "## ".
section_of() {
  awk -v m="[$1]" '
    /^## / { insec = 0; if (index($0, m)) insec = 1 }
    /^### / { if (index($0, m)) insec = 1 }
    insec { print }
  ' "$2"
}

# at_token_lines <file>: line numbers of @-tokens outside fences and code spans.
at_token_lines() {
  awk '
    /^[[:space:]]*```/ { fenced = !fenced; next }
    fenced { next }
    {
      line = $0
      gsub(/`[^`]*`/, "", line)
      if (line ~ /(^|[[:space:]])@[^[:space:]]/) print NR
    }
  ' "$1"
}

# rule_md_files: every .md under .claude/rules/, recursively, sorted.
rule_md_files() {
  [ -d "$ROOT/.claude/rules" ] || return 0
  find "$ROOT/.claude/rules" -type f -name '*.md' | sort
}

# md_files: CLAUDE.md (when present) plus every rule file.
md_files() {
  if [ -f "$ROOT/CLAUDE.md" ]; then printf '%s\n' "$ROOT/CLAUDE.md"; fi
  rule_md_files
}

# config_files: every file that may not name the source rules dir.
config_files() {
  local p
  for p in "$ROOT/CLAUDE.md" "$ROOT/.claude/README.md" "$ROOT/.claude/settings.json"; do
    if [ -f "$p" ]; then printf '%s\n' "$p"; fi
  done
  rule_md_files
}

check_invariants() {
  local f rel n needle
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    rel="${f#"$ROOT"/}"
    while IFS= read -r n; do
      [ -n "$n" ] && fail "@-import token in $rel:$n"
    done < <(at_token_lines "$f")
    case "$f" in
      "$ROOT/CLAUDE.md") ;;
      *)
        if [ "$(head -n 1 "$f")" = "---" ]; then
          fail "frontmatter not allowed (rules are always-on, D9): $rel"
        fi
        ;;
    esac
    n="$(awk 'END { print NR }' "$f")"
    if [ "$n" -gt 200 ]; then fail "$rel has $n lines (max 200)"; fi
  done < <(md_files)

  if [ -f "$ROOT/.claude/settings.json" ]; then
    node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' \
      "$ROOT/.claude/settings.json" >/dev/null 2>&1 \
      || fail ".claude/settings.json is not valid JSON"
  fi

  local gi="$ROOT/.gitignore" e
  while IFS= read -r e; do
    [ -n "$e" ] || continue
    if [ -f "$gi" ] && grep -qxF -- "$e" "$gi"; then :; else
      fail ".gitignore lost original entry $e"
    fi
  done <<EOF
$ORIGINAL_GITIGNORE
EOF

  if [ -n "$(git -C "$ROOT" ls-files -- "$SRC_NAME" 2>/dev/null)" ]; then
    fail "source rules dir is tracked by git"
  fi

  needle="$SRC_NAME/"
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    rel="${f#"$ROOT"/}"
    if grep -qF -- "$needle" "$f"; then fail "$rel names the source rules dir"; fi
  done < <(config_files)
}

# check_row <tag> <home> <kind> <phrases>: one manifest section against its file.
check_row() {
  local tag="$1" home="$2" kind="$3" phrases="$4" file sec L p
  file="$ROOT/$home"
  if [ ! -f "$file" ]; then
    fail "$tag ($home): file missing"
    return 0
  fi
  if ! grep -qF 'Source:' <<<"$(head -n 5 "$file")"; then
    fail "$tag ($home): no Source: line in first 5 lines"
  fi
  if ! has_heading "$tag" "$file"; then
    fail "$tag ($home): missing heading [$tag]"
    return 0
  fi
  sec="$(section_of "$tag" "$file")"
  if [ "$kind" = full ]; then
    for L in Rule Applies Do Avoid Verify Exceptions; do
      grep -qE "^- $L:" <<<"$sec" || fail "$tag ($home): missing label $L"
    done
  fi
  while IFS= read -r p; do
    trim_var "$p"
    p="$T"
    [ -n "$p" ] || continue
    grep -qiF -- "$p" <<<"$sec" || fail "$tag ($home): missing phrase \"$p\""
  done < <(printf '%s\n' "$phrases" | tr '|' '\n')
}

check_rules() {
  load_manifest
  local f rel tag home kind phrases stem want chars
  if [ $# -eq 0 ]; then
    while IFS= read -r f; do
      rel="${f#"$ROOT"/}"
      awk -F'\t' -v h="$rel" '$2 == h { found = 1 } END { exit !found }' "$ROWS" \
        || fail "unknown rule file $rel would be auto-loaded"
    done < <(rule_md_files)
    chars="$(find "$ROOT/.claude/rules" -type f -name '*.md' -exec cat {} + 2>/dev/null | wc -m | tr -d ' ')"
    [ "${chars:-0}" -le 60000 ] || fail "rule files total $chars characters (max 60000)"
  else
    for stem in "$@"; do
      awk -F'\t' -v h=".claude/rules/$stem.md" '$2 == h { found = 1 } END { exit !found }' "$ROWS" \
        || fail "no manifest rows for stem $stem"
    done
  fi
  while IFS=$'\t' read -r tag home kind phrases; do
    [ -n "$tag" ] || continue
    case "$home" in
      .claude/rules/*) ;;
      *) continue ;;
    esac
    if [ $# -gt 0 ]; then
      want=0
      for stem in "$@"; do
        if [ "$home" = ".claude/rules/$stem.md" ]; then want=1; fi
      done
      [ "$want" -eq 1 ] || continue
    fi
    check_row "$tag" "$home" "$kind" "$phrases"
  done < "$ROWS"
}

check_enforcement() {
  local s="$ROOT/.claude/settings.json" hook="$ROOT/.claude/hooks/pre-commit-check.sh"
  local hooktest="$ROOT/.claude/hooks/pre-commit-check.test.sh" e p
  if [ ! -f "$s" ]; then
    fail ".claude/settings.json missing"
  elif ! node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$s" >/dev/null 2>&1; then
    fail ".claude/settings.json is not valid JSON"
  else
    while IFS= read -r e; do
      [ -n "$e" ] && fail "settings.json permissions.ask is missing entry: $e"
    done < <(node -e '
const fs = require("fs");
const s = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const ask = s.permissions && Array.isArray(s.permissions.ask) ? s.permissions.ask : [];
process.argv.slice(2).filter((e) => !ask.includes(e)).forEach((e) => console.log(e));
' "$s" "${ASK_LIST[@]}")
    node -e '
const fs = require("fs");
const s = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const groups = s.hooks && Array.isArray(s.hooks.PreToolUse) ? s.hooks.PreToolUse : [];
const ok = groups.some((g) => g.matcher === "Bash" && Array.isArray(g.hooks) && g.hooks.some((h) =>
  h.type === "command" && h.if === "Bash(git *)" &&
  typeof h.command === "string" && h.command.includes(".claude/hooks/pre-commit-check.sh")));
process.exit(ok ? 0 : 1);
' "$s" >/dev/null 2>&1 \
      || fail "settings.json has no PreToolUse Bash(git *) hook running pre-commit-check.sh"
  fi
  if [ ! -x "$hook" ]; then
    fail ".claude/hooks/pre-commit-check.sh missing or not executable"
  fi
  if [ ! -f "$hooktest" ]; then
    fail ".claude/hooks/pre-commit-check.test.sh missing"
  elif ! (cd "$ROOT" && bash "$hooktest" >/dev/null 2>&1); then
    fail "pre-commit-check.test.sh failed"
  fi
  local gi="$ROOT/.gitignore"
  for p in '.env*' '!.env.example' 'CLAUDE.local.md' '.claude/settings.local.json'; do
    if [ -f "$gi" ] && grep -qxF -- "$p" "$gi"; then :; else
      fail ".gitignore lacks required entry $p"
    fi
  done
}

check_entry() {
  load_manifest
  local c="$ROOT/CLAUDE.md" r="$ROOT/.claude/README.md"
  local tag home kind phrases p line n h id
  if [ ! -f "$c" ]; then
    fail "CLAUDE.md missing"
  else
    n="$(awk 'END { print NR }' "$c")"
    if [ "$n" -gt 200 ]; then fail "CLAUDE.md has $n lines (max 200)"; fi

    while IFS=$'\t' read -r tag home kind phrases; do
      [ -n "$tag" ] || continue
      case "$home" in
        .claude/rules/*)
          grep -qF -- "\`$home\`" "$c" || fail "CLAUDE.md does not list \`$home\`"
          ;;
      esac
      if [ "$kind" = meta ] && [ "$home" = "CLAUDE.md" ]; then
        while IFS= read -r p; do
          trim_var "$p"
          p="$T"
          [ -n "$p" ] || continue
          grep -qiF -- "$p" "$c" || fail "CLAUDE.md lacks meta phrase \"$p\" ($tag)"
        done < <(printf '%s\n' "$phrases" | tr '|' '\n')
      fi
    done < "$ROWS"

    grep -qF -- '.claude/README.md' "$c" || fail "CLAUDE.md does not reference .claude/README.md"
    grep -qF -- '.claude/settings.json' "$c" || fail "CLAUDE.md does not reference .claude/settings.json"

    if [ -d "$ROOT/.claude/rules" ]; then
      while IFS= read -r line; do
        trim_var "$line"
        line="$T"
        [ "${#line}" -ge 40 ] || continue
        if grep -rqF -- "$line" "$ROOT/.claude/rules" 2>/dev/null; then
          fail "CLAUDE.md line is copied from a rule file: ${line:0:60}"
        fi
      done < "$c"
    fi

    while IFS= read -r p; do
      [ -n "$p" ] || continue
      grep -qiF -- "$p" "$c" && fail "CLAUDE.md contains forbidden phrase: $p"
    done <<EOF
$FORBIDDEN_PHRASES
EOF
  fi

  if [ ! -f "$r" ]; then
    fail ".claude/README.md missing"
  else
    while IFS=$'\t' read -r tag home kind phrases; do
      [ -n "$tag" ] || continue
      grep -qF -- "$tag" "$r" || fail ".claude/README.md lacks manifest tag: $tag"
    done < "$ROWS"
    while IFS= read -r h; do
      [ -n "$h" ] || continue
      grep -qF -- "$h" "$r" || fail ".claude/README.md lacks heading: $h"
    done <<EOF
$README_HEADINGS
EOF
    for id in $README_IDS; do
      grep -qwF -- "$id" "$r" || fail ".claude/README.md lacks id $id"
    done
  fi
}

check_source() {
  local dir="$1" f stem n tag
  load_manifest
  if [ ! -d "$dir" ]; then
    fail "source dir not found: $dir"
    return 0
  fi
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    stem="$(basename "$f" .md)"
    if [ "$stem" = "README" ]; then continue; fi
    while IFS= read -r n; do
      [ -n "$n" ] || continue
      tag="$stem §$n"
      row_exists "$tag" || fail "$tag has no manifest row"
    done < <(sed -n 's/^## \([0-9][0-9]*\)\. .*/\1/p' "$f")
  done < <(find "$dir" -maxdepth 1 -type f -name '*.md' | sort)

  local rowstem
  while IFS=$'\t' read -r tag home kind phrases; do
    case "$tag" in
      *' §'*) ;;
      *) continue ;;
    esac
    rowstem="${tag% §*}"
    n="${tag##* §}"
    [ -f "$dir/$rowstem.md" ] || continue
    grep -qE "^## $n\. " "$dir/$rowstem.md" || fail "phantom manifest tag: $tag"
  done < "$ROWS"
}

# ---- entry point -----------------------------------------------------------

while [ $# -gt 0 ]; do
  case "$1" in
    --root)
      [ $# -ge 2 ] || usage
      ROOT="$2"
      shift 2
      ;;
    --manifest)
      [ $# -ge 2 ] || usage
      MANIFEST="$2"
      shift 2
      ;;
    *) break ;;
  esac
done

MODE="${1:-}"
if [ $# -gt 0 ]; then shift; fi

case "$MODE" in
  invariants) check_invariants ;;
  rules) check_rules "$@" ;;
  enforcement) check_enforcement ;;
  entry) check_entry ;;
  all)
    check_invariants
    check_rules
    check_enforcement
    check_entry
    ;;
  source)
    [ $# -ge 1 ] || usage
    check_source "$1"
    ;;
  *) usage ;;
esac

if [ "$FAILS" -eq 0 ]; then
  echo "OK $MODE"
  exit 0
fi
exit 1
