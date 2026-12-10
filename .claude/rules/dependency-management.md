# Dependency Management

Source: foundational rules, dependency-management §1, rewritten as directives. Nothing dropped; overlaps noted inline.

## Deliberate Dependency Addition [dependency-management §1]
- Rule: A new third-party dependency is added only after confirming the capability is not already available, and after weighing its ongoing cost.
- Applies: Any addition to the project's dependency manifest. Active in this repo.
- Do:
  - Before adding a package, check whether an existing dependency or the platform or standard library already covers the need.
  - Evaluate its maintenance signal (recent releases, open critical issues), license compatibility, bundle-size or runtime-cost impact (especially for client-bundled or mobile code), and whether it duplicates functionality another dependency already provides.
  - Record the justification (why existing tools do not cover the need) in the commit or PR description.
  - This repo: use pnpm (`pnpm add`), so `pnpm-lock.yaml` changes in the same commit. For client-facing code, compare `pnpm build` output sizes before and after and record the bundle impact.
- Avoid: Adding a library for a single small utility that could be written in a few lines; adding a second library that overlaps an existing one's purpose (e.g. two date libraries, two state-management libraries) without removing the one it replaces.
- Verify: The addition is justified in the change description; for client-facing code, the bundle-size impact is checked and recorded, using the `pnpm build` output sizes.
- Exceptions: Security-critical primitives (cryptography, authentication) should generally use a vetted, maintained library rather than a hand-rolled implementation. The "write it yourself" bias in this rule does not apply there.
