# Engineering Best Practices

Source: foundational rules, engineering-best-practices §1–§5, rewritten as directives. Nothing dropped; overlaps noted inline.

## Resolve Ambiguity Before Implementing [engineering-best-practices §1]
- Rule: An ambiguous request is resolved with the requester before code is written, never by silently picking one interpretation.
- Applies: Any task, human or agent-driven, whose scope or intent is genuinely unclear. Active in this repo.
- Do:
  - Stop and ask, or otherwise resolve the ambiguity with the requester, before proceeding.
- Avoid: Proceeding on a guessed interpretation and discovering the mismatch only after the work is done.
- Verify: Review that the implementation's scope matches what was intended, with no "I assumed you meant..." surprises.
- Exceptions: A reasonable default may be used if it is clearly stated as an assumption (so it can be corrected cheaply) rather than silently acted on. This is acceptable only for low-stakes, easily reversible choices, never for architecturally significant ones.

## Scope Discipline [engineering-best-practices §2]
- Rule: A change touches only what its task requires; it does not refactor, clean up, or add abstractions beyond that scope.
- Applies: Any code change. Active in this repo.
- Do:
  - Match the existing style and pattern of the area being changed, even when a different approach is preferred, unless the task is specifically about changing that pattern.
  - Note unrelated dead code or issues noticed along the way; do not fix them silently in the same change.
  - Remove only what the change itself made dead.
  - This repo (D7): when you meet code that already violates a rule outside your task's scope, add it to `.claude/README.md` under "Known existing violations" and mention it in your report. Do not fix it in the same change unless the task is scoped to it.
- Avoid: A bug-fix change that also reformats unrelated code, renames unrelated variables, or introduces a new abstraction "while we're here."
- Verify: The diff's scope matches the task description; anything outside that scope is called out explicitly rather than silently included.
- Exceptions: A change specifically scoped as a refactor or cleanup is, by definition, not bound by this rule in the area it was asked to refactor.

## No Debug Artifacts or Magic Values in Committed Code [engineering-best-practices §3]
- Rule: Debug-only code and unexplained literal values never reach committed code.
- Applies: Any change being committed. Active in this repo.
- Do:
  - Remove debug logging and print statements before committing.
  - Replace magic numbers and strings with a named constant that explains its meaning, or reference an existing named source of truth for that value.
  - This repo (D4): the only logging calls allowed to remain are defined in `error-handling.md` (error-handling §3). Do not restate or extend that list here.
- Avoid: Leftover `console.log`-style debug statements; an unexplained literal (`if (x > 42)`, `status === "3"`) with no named meaning attached.
- Verify: A lint rule for debug-logging calls and magic-value patterns reports none in changed code, outside the allowed logging calls covered by error-handling §3. No such lint exists yet (G1); grep changed files for `console.` and review literals by hand.
- Exceptions: A genuinely self-explanatory literal (e.g. `0` or `1` in an obvious context) does not need a named constant. Use judgment: the rule targets unexplained values, not every literal.

## Design-Token Discipline [engineering-best-practices §4]
- Rule: Visual values that have a design-token equivalent are referenced through the token system, never hardcoded as literals.
- Applies: Conditional. Applies to projects that maintain a design-token system (colors, spacing, typography defined centrally). Projects without one are not bound until they adopt one. Active in this repo (D6, updated by D14): the design tokens are the Tailwind v4 `@theme` block in `src/index.css`, which generates CSS custom properties (`--color-*`, `--radius-*`, `--font-*`) and utilities such as `bg-primary`. The former `:root` tokens were replaced in 01-foundation.
- Do:
  - Reference the project's token system for color, spacing, and typography values, e.g. `bg-primary` or `var(--color-primary)`.
  - Add a new token to the `@theme` block of `src/index.css` first, then reference it.
  - Reserve inline or literal style values for genuinely runtime-computed values that have no token equivalent (e.g. an animated position, a measured dimension).
- Avoid: A hardcoded hex or `rgb(` color, or a raw pixel value for spacing or typography, where a token already exists for that value.
- Verify: Grep changed files for raw hex colors, `rgb(`, and raw pixel values outside the `@theme` block of `src/index.css`; nothing new may appear. The raw px values of the template (known violation V2) were removed in 01-foundation together with `src/App.css`. Tailwind arbitrary values such as `p-[13px]` or `bg-[#fff]` count as raw values and are not allowed.
- Exceptions: A one-off, genuinely unique visual treatment with no reasonable token equivalent may use a literal value, documented with why no token applies.

## Safety Guardrails for Irreversible Operations [engineering-best-practices §5]
- Rule: Destructive operations require explicit confirmation each time, never a standing blanket approval.
- Applies: Version-control operations that rewrite or discard history or shared state (`git push --force`, `reset --hard`, branch deletion), and any operation that deletes data or credentials without an undo path. Active in this repo.
- Do:
  - Treat a prior approval of a destructive operation as scoped to that one instance, not as standing permission. Get fresh, explicit confirmation for each instance.
  - Before any such operation, check the current state (e.g. `git status` before a command that could discard uncommitted work). Preserve anything that looks like unfinished work rather than assuming it is safe to discard.
  - Never commit generated artifacts that should not be tracked.
  - Never commit secrets or credentials. See `security.md` (security §3), the home of this rule.
  - This repo: `.claude/settings.json` `ask` rules prompt on every use of `git push --force`, `reset --hard`, `branch -D`, remote branch deletion, `git clean -f`, and `--no-verify` or `git commit -n`. The `ask` rules support this confirmation and do not replace it. Commands they miss (e.g. `git -C . push --force`, G8) still need explicit confirmation.
- Avoid: Force-pushing, hard-resetting, or deleting a branch without a fresh, explicit confirmation for that specific instance; bypassing a pre-commit/CI hook instead of fixing what it caught (see `error-handling.md` (error-handling §2), the home of this rule); discarding unfamiliar files, branches, or state without investigating what they are first.
- Verify: Each destructive operation in the change history has a traceable, explicit confirmation tied to that specific instance. Review the history and the `ask` rules in `.claude/settings.json`.
- Exceptions: An operation on a disposable, already-isolated workspace that nothing else depends on (e.g. a throwaway local branch created and destroyed within the same task) carries lower stakes, but still warrants a quick check of what is being discarded.
