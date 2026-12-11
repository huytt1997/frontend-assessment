# Documentation Maintenance

Source: foundational rules, documentation-maintenance §1, rewritten as directives. Nothing dropped; overlaps noted inline.

## Documentation Kept in Sync [documentation-maintenance §1]
- Rule: A change that alters a public API, required environment configuration, architecture, or a developer workflow updates the documentation describing it in the same change.
- Applies: Changes to a public or exported interface, a required environment variable or setup step, project structure (folder layout, component entry points), or a command or workflow a developer must run. Active in this repo.
- Do:
  - Update the corresponding documentation (README, architecture doc, API reference, setup guide) in the same change, never as a deferred follow-up.
  - This repo's docs: `README.md` (a skeleton since 01-foundation; plan 22 completes it, G7), `CLAUDE.md` (commands, project context), `.claude/rules/*`, and `.claude/README.md` (traceability, decisions, known violations).
  - A new env var means updating `.env.example` and the README in the same change.
- Avoid: Shipping a renamed or removed public function, a new required environment variable, or a changed setup step without touching any documentation that described the previous behavior.
- Verify: A reviewer confirms that documentation referencing the changed area is either updated or explicitly confirmed still accurate. No automated check exists yet, so this is a review step.
- Exceptions: A purely internal refactor with no change to any publicly documented surface needs no documentation update. State that explicitly rather than skipping the check silently.
