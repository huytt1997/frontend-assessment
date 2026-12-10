# Error Handling

Source: foundational rules, error-handling §1–§3, rewritten as directives. Nothing dropped; overlaps noted inline.

## Exhaustiveness as Compile-Time Error Prevention [error-handling §1]
Pointer only. Covered by `type-safety.md` (type-safety §2), the home of exhaustive discriminated-union handling. Here the purpose is that an unhandled state is caught at compile time, before it becomes a runtime error.

## Never Defeat a Failing Check to Reach Green [error-handling §2]
- Rule: A failing test, lint error, or type error is fixed at its root cause, never hidden by weakening the check itself.
- Applies: Any automated check in the verification pipeline (tests, linter, type checker, build). Active in this repo.
- Do:
  - When a check fails, diagnose and fix the underlying cause.
  - If a check must be bypassed for the project to proceed, make the bypass an explicit, visible, reviewed decision, never a routine habit, and state its reason in the change history.
  - Never weaken, skip, or quarantine a check, and never bypass hooks (`--no-verify`, `git commit -n`).
  - This repo: the PreToolUse hook `.claude/hooks/pre-commit-check.sh` blocks Claude's `git commit` when `pnpm lint` or `tsc -b` fails. Fix the cause. Never edit or disable that hook or `.claude/settings.json` to get past it.
- Avoid: Deleting or weakening an assertion to make a test pass; skipping or quarantining a flaky test to "move on"; routinely bypassing pre-commit/CI hooks (e.g. a `--no-verify`-style flag) instead of fixing what the hook caught.
- Verify: The full check suite passes with no skipped, quarantined, or weakened checks introduced by the change; any bypass that did occur is visible in the change history with a stated reason. Run `pnpm lint` and `pnpm build`; both must pass.
- Exceptions: A check that is itself broken (not the code) may be fixed or temporarily disabled with an explicit, tracked reason. That is fixing the root cause at the check level, not defeating the check to avoid fixing real code.

## Error Handling and Observability [error-handling §3]
- Rule: An error is handled, propagated, or logged with enough diagnostic context to act on; it is never silently discarded.
- Applies: Any `catch` block, rejected promise, or error-returning function result. Active in this repo.
- Do:
  - On catching an error, either handle it meaningfully (recover, retry, or surface a user-facing failure state) or propagate it to a caller that can.
  - When logging, include enough context to diagnose the error: operation name, relevant non-sensitive identifiers, and error type/message. Match the severity to the error's actual impact.
  - This repo (D4): the only allowed logging calls are `console.error` (failures) and `console.warn` (degraded or recoverable). Use them only inside error-handling paths, always with context. `console.log`, `console.info`, and `console.debug` are never committed.
  - Log only opaque identifiers and error metadata. What may never be logged is defined in `security.md` (security §2), the home of that rule.
  - Failure-path tests exercise these branches (testing-practices §2).
- Avoid: An empty `catch {}` block; a `catch` that only logs with no further handling or propagation; logging an error's full payload when it may carry sensitive data (see `security.md` (security §2)).
- Verify: Review changed code: no empty catch blocks, and no catch blocks containing only a log statement with no state change or propagation. No lint rule exists yet (G1), so this is a manual review.
- Exceptions: A deliberately best-effort, non-critical operation (e.g. a non-essential background ping) may swallow its error after logging it, but that decision must be explicit and documented at the call site, never an accidental default.
