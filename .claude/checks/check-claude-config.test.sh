#!/usr/bin/env bash
# Fixture tests for check-claude-config.sh. Every case builds a throwaway
# root under a temp dir, runs the checker with --root/--manifest overrides and
# asserts the exit code and an output substring.
# Output: "PASS Cn" or "FAIL Cn: <why>" per case. Exit 0 only if all pass.
set -uo pipefail

SELF_DIR="$(cd "$(dirname "$0")" && pwd)"
CHECK="$SELF_DIR/check-claude-config.sh"
BASE="$(mktemp -d)"
trap 'rm -rf "$BASE"' EXIT

# The source rules dir name, assembled from two pieces so this file never
# spells the literal out (the checker enforces that rule for its own folder).
SRC_NAME="foundational""-rules"

ORIG_GITIGNORE='logs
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

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?'

PASS_N=0
FAIL_N=0
WHY=""
OUT=""
RC=0
ROOT=""
MAN=""

# new_root <id>: fresh git repo with original .gitignore, a demo manifest and a
# complete demo rule file. Sets ROOT and MAN.
new_root() {
  ROOT="$BASE/$1"
  mkdir -p "$ROOT/.claude/rules"
  git -C "$ROOT" init -q
  printf '%s\n' "$ORIG_GITIGNORE" > "$ROOT/.gitignore"
  MAN="$BASE/$1.manifest.txt"
  printf '%s\n' \
    'demo §1 :: .claude/rules/demo.md :: full :: alpha | beta' \
    'demo §2 :: .claude/rules/demo.md :: full :: gamma' > "$MAN"
  demo_doc "$ROOT/.claude/rules/demo.md" "Say alpha and beta." "Say gamma." 1
}

# demo_doc <file> <section-1 do-line> <section-2 do-line> <1 = keep section-2 Exceptions>
demo_doc() {
  {
    printf '# Demo\n\nSource: demo §1–§2\n\n'
    printf '## One [demo §1]\n- Rule: Use alpha.\n- Applies: Always.\n'
    printf -- '- Do:\n  - %s\n- Avoid: Nothing.\n- Verify: Look.\n- Exceptions: None.\n\n' "$2"
    printf '## Two [demo §2]\n- Rule: Use gamma.\n- Applies: Always.\n'
    printf -- '- Do:\n  - %s\n- Avoid: Nothing.\n- Verify: Look.\n' "$3"
    if [ "$4" = 1 ]; then printf -- '- Exceptions: None.\n'; fi
  } > "$1"
}

# run <checker args...>: sets OUT (combined output) and RC (exit code).
run() {
  OUT="$("$CHECK" --root "$ROOT" --manifest "$MAN" "$@" 2>&1)"
  RC=$?
}

expect_rc() { [ "$RC" -eq "$1" ] || WHY="$WHY exit=$RC (want $1);"; }
expect_out() { grep -qF -- "$1" <<<"$OUT" || WHY="$WHY output lacks [$1];"; }
expect_no_out() { grep -qF -- "$1" <<<"$OUT" && WHY="$WHY output has [$1];"; }

verdict() { # verdict <case-id>
  if [ -z "$WHY" ]; then
    PASS_N=$((PASS_N + 1))
    echo "PASS $1"
  else
    FAIL_N=$((FAIL_N + 1))
    echo "FAIL $1:$WHY output was: $(echo "$OUT" | tr '\n' ' ')"
  fi
  WHY=""
}

# C1: a bare @path token in a rule file is an @-import and must fail.
c1() {
  new_root c1
  printf 'See @docs/x.md\n' >> "$ROOT/.claude/rules/demo.md"
  run invariants
  expect_rc 1
  expect_out "@-import"
  verdict C1
}

# C2: @path inside a code span or a fenced block is ignored.
c2() {
  new_root c2
  {
    printf 'See `@docs/x.md` here.\n\n```\n@docs/y.md\n```\n'
  } >> "$ROOT/.claude/rules/demo.md"
  run invariants
  expect_rc 0
  expect_out "OK invariants"
  verdict C2
}

# C3: frontmatter in a rule file must fail (rules are always-on).
c3() {
  new_root c3
  {
    cat <<'EOF'
---
paths:
  - "src/**"
---
EOF
    cat "$ROOT/.claude/rules/demo.md"
  } > "$BASE/c3.tmp" && mv "$BASE/c3.tmp" "$ROOT/.claude/rules/demo.md"
  run invariants
  expect_rc 1
  expect_out "frontmatter"
  verdict C3
}

# C4: CLAUDE.md over 200 lines must fail.
c4() {
  new_root c4
  seq 1 201 | sed 's/^/line /' > "$ROOT/CLAUDE.md"
  run invariants
  expect_rc 1
  expect_out "CLAUDE.md"
  expect_out "200"
  verdict C4
}

# C5: a required phrase missing from its own section must fail.
c5() {
  new_root c5
  demo_doc "$ROOT/.claude/rules/demo.md" "Say alpha." "Say gamma." 1
  run rules demo
  expect_rc 1
  expect_out "demo §1"
  expect_out "beta"
  verdict C5
}

# C6: a phrase that exists only in another section must still fail (section scoping).
c6() {
  new_root c6
  demo_doc "$ROOT/.claude/rules/demo.md" "Say alpha." "Say gamma and beta." 1
  run rules demo
  expect_rc 1
  expect_out "demo §1"
  expect_out "beta"
  verdict C6
}

# C7: a complete demo file passes.
c7() {
  new_root c7
  run rules demo
  expect_rc 0
  expect_out "OK rules"
  verdict C7
}

# C8: a source heading with no manifest row fails; README.md is ignored.
c8() {
  new_root c8
  local src="$BASE/c8-src"
  mkdir -p "$src"
  printf '# Demo\n\n## 1. One\n\n## 3. Three\n' > "$src/demo.md"
  printf '# Readme\n\n## 9. Ignored\n' > "$src/README.md"
  run source "$src"
  expect_rc 1
  expect_out "demo §3"
  expect_no_out "README"
  verdict C8
}

# C9: a tracked source rules dir must fail.
c9() {
  new_root c9
  mkdir -p "$ROOT/$SRC_NAME"
  printf 'x\n' > "$ROOT/$SRC_NAME/x.md"
  git -C "$ROOT" add -A
  git -C "$ROOT" -c user.name=test -c user.email=test@example.invalid \
    -c commit.gpgsign=false commit -qm init
  run invariants
  expect_rc 1
  expect_out "tracked"
  verdict C9
}

# C10: a .gitignore that lost an original entry must fail.
c10() {
  new_root c10
  grep -vxF 'dist' "$ROOT/.gitignore" > "$BASE/c10.gi" && mv "$BASE/c10.gi" "$ROOT/.gitignore"
  run invariants
  expect_rc 1
  expect_out "dist"
  verdict C10
}

# C11: an unknown .md under .claude/rules/ must fail (Claude Code would load it).
c11() {
  new_root c11
  printf 'Extra rule text.\n' > "$ROOT/.claude/rules/extra.md"
  run rules
  expect_rc 1
  expect_out "extra.md"
  verdict C11
}

# C12: a section missing a required label must fail, naming the section.
c12() {
  new_root c12
  demo_doc "$ROOT/.claude/rules/demo.md" "Say alpha and beta." "Say gamma." ""
  run rules demo
  expect_rc 1
  expect_out "demo §2"
  expect_out "Exceptions"
  verdict C12
}

# C13: CLAUDE.md or a rule file naming the source rules dir followed by "/" must fail.
c13() {
  new_root c13
  printf 'See %s/ for the originals.\n' "$SRC_NAME" > "$ROOT/CLAUDE.md"
  run invariants
  expect_rc 1
  expect_out "CLAUDE.md"
  verdict C13
}

# C14: an unknown mode is a usage error (exit 2).
c14() {
  new_root c14
  run bogus-mode
  expect_rc 2
  verdict C14
}

c1
c2
c3
c4
c5
c6
c7
c8
c9
c10
c11
c12
c13
c14

echo "RESULT: $PASS_N passed, $FAIL_N failed"
[ "$FAIL_N" -eq 0 ]
