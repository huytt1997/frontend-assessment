#!/usr/bin/env bash
# Documentation completeness check. Run from anywhere: bash scripts/check-docs.sh
# Exits non-zero and lists every failure. Checks:
#   1. README.md has the required headings.
#   2. PREPARATION_NOTES.md has the required headings.
#   3. Every relative Markdown link in README.md and docs/**/*.md resolves to a file.
#   4. Every folder in src/components/ui/ is named in some docs/components/*.md.
#   5. Every dependency in package.json is named in PREPARATION_NOTES.md.
set -euo pipefail

cd "$(dirname "$0")/.."

failures=0

fail() {
  echo "FAIL: $1" >&2
  failures=$((failures + 1))
}

require_heading() {
  local file="$1" heading="$2"
  if ! grep -Fxq -- "$heading" "$file"; then
    fail "$file is missing heading '$heading'"
  fi
}

# 1. README headings
README_HEADINGS=(
  "## Overview"
  "## Tech stack"
  "## Folder structure"
  "## Getting started"
  "## Scripts"
  "## Testing"
  "## Docker"
  "## Pages and features"
  "## Configuration"
)
if [ ! -f README.md ]; then
  fail "README.md does not exist"
else
  for heading in "${README_HEADINGS[@]}"; do
    require_heading README.md "$heading"
  done
fi

# 2. PREPARATION_NOTES headings
NOTES_HEADINGS=(
  "## Prepared components and utilities"
  "## Third-party dependencies"
  "## AI tools used"
  "## Reused code and external sources"
  "## Limitations and incomplete items"
)
if [ ! -f PREPARATION_NOTES.md ]; then
  fail "PREPARATION_NOTES.md does not exist"
else
  for heading in "${NOTES_HEADINGS[@]}"; do
    require_heading PREPARATION_NOTES.md "$heading"
  done
fi

# 3. Relative links resolve. Anchors are stripped; http(s), mailto and pure-anchor links are skipped.
check_links() {
  local file="$1" dir target path
  dir="$(dirname "$file")"
  while IFS= read -r target; do
    case "$target" in
      http://* | https://* | mailto:* | \#* | "") continue ;;
    esac
    path="${target%%#*}"
    [ -z "$path" ] && continue
    if [ ! -e "$dir/$path" ]; then
      fail "$file links to missing file '$target'"
    fi
  done < <(grep -oE '\]\([^)]+\)' "$file" | sed -E 's/^\]\((.*)\)$/\1/' || true)
}

if [ -f README.md ]; then
  check_links README.md
fi
while IFS= read -r doc; do
  check_links "$doc"
done < <(find docs -name '*.md' -type f | sort)

# 4. Every reusable component folder is documented
while IFS= read -r folder; do
  name="$(basename "$folder")"
  if ! grep -qw -- "$name" docs/components/*.md 2>/dev/null; then
    fail "component folder src/components/ui/$name is not documented in docs/components/"
  fi
done < <(find src/components/ui -mindepth 1 -maxdepth 1 -type d | sort)

# 5. Every dependency is named in PREPARATION_NOTES.md
if [ -f PREPARATION_NOTES.md ]; then
  while IFS= read -r dep; do
    if ! grep -Fq -- "$dep" PREPARATION_NOTES.md; then
      fail "dependency '$dep' from package.json is not named in PREPARATION_NOTES.md"
    fi
  done < <(node -e '
    const p = require("./package.json");
    const names = new Set([
      ...Object.keys(p.dependencies ?? {}),
      ...Object.keys(p.devDependencies ?? {}),
    ]);
    for (const name of names) console.log(name);
  ')
fi

if [ "$failures" -gt 0 ]; then
  echo "check-docs: $failures failure(s)" >&2
  exit 1
fi
echo "check-docs: OK"
