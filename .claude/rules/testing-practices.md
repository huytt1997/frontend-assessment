# Testing Practices

Source: foundational rules, testing-practices §1–§4, rewritten as directives. Nothing dropped; overlaps noted inline.

## Behavior-Based Testing [testing-practices §1]
- Rule: Tests verify observable behavior and outcomes, not internal implementation details.
- Applies: Unit and integration tests for any function, hook, or component. Active in this repo. Related: error-handling §2 — never defeating a failing check applies directly to these tests once written.
- Do:
  - Assert on what a caller or user can actually observe: return values, thrown errors, rendered output (by role, label, or visible state), and calls to collaborators that are part of the unit's documented contract.
  - Query UI by role, label, or test identifier and by observable state, not by internal variable names or private method calls.
  - This repo: there is no test runner yet (G2). The first change that needs tests adds one through dependency-management §1 (Vitest and Testing Library are examples only), and documents its command in `CLAUDE.md` in the same change (documentation-maintenance §1). Query by role, label, or test id.
- Avoid: Asserting on private internal state; asserting on call counts of helper functions that are implementation detail rather than part of the public contract; asserting on internal structure (e.g. "this component must call a specific hook exactly twice").
- Verify: A refactor that preserves behavior does not require changing the test; if it does, the test was coupled to implementation rather than behavior. This repo: no test runner exists yet (G2), so this check applies once the first test is written.
- Exceptions: A test of a small, well-defined internal unit (e.g. a pure helper function) that directly asserts on that unit's own output is not a violation. The unit under test is the internal detail in that case, not something the test is reaching into from outside.

## Edge Case and Failure-Path Testing [testing-practices §2]
- Rule: Test coverage includes invalid input, boundary values, and failure paths, not only the happy path.
- Applies: Any function or component that branches on input validity, an external response, or state. Active in this repo. Related: data-integrity §1 — runtime-validation failure paths are exactly the kind of edge case this section requires coverage for.
- Do:
  - For each unit under test, include cases for empty, null, or undefined input.
  - Include boundary values (minimum, maximum, zero, off-by-one).
  - Include malformed or unexpected-shape input.
  - Include the failure branch of any operation that can fail (a rejected promise, a thrown error, a non-success response).
- Avoid: A test suite that only exercises valid, well-formed input on the success path.
- Verify: For each conditional branch or error path present in the implementation, at least one test exercises it. A coverage report for branches (not just lines) shows the failure branches are hit. This repo: no test runner or coverage tool exists yet (G2).
- Exceptions: Trivial pass-through code with no branching (e.g. a one-line re-export) does not need dedicated edge-case tests.

## Deterministic and Isolated Tests [testing-practices §3]
- Rule: A test produces the same result on every run, regardless of execution order, wall-clock time, or external systems.
- Applies: All automated tests, especially those run in continuous integration. Active in this repo.
- Do:
  - Control time and randomness explicitly: use an injected clock or seed, not the real system clock or random source.
  - Isolate each test's state so tests do not share mutable fixtures.
  - Replace real network calls and external services with controlled stand-ins at the system boundary.
  - This repo: the randomized-order verification depends on the future runner's shuffle option (G2).
- Avoid: A fixed `sleep` or arbitrary timeout used to "wait" for asynchronous work instead of awaiting the actual completion signal; tests that only pass when run in a particular order; a test that depends on a real external or production service being reachable.
- Verify: Running the suite in randomized order, and running it twice in succession, produces identical pass/fail results both times. This repo: no test runner exists yet (G2); this check becomes runnable when the runner's shuffle option is available.
- Exceptions: A genuine end-to-end test against a dedicated test environment may need real integrations, but should still avoid depending on mutable shared data that another test could change concurrently.

## Regression Testing [testing-practices §4]
- Rule: Every bug fix is accompanied by a test that fails before the fix and passes after it.
- Applies: Any change whose motivation is "this was producing incorrect behavior." Active in this repo.
- Do:
  - Before changing the implementation, write or confirm a test that reproduces the reported failure.
  - Confirm it fails against the pre-fix code.
  - Then apply the fix and confirm the same test now passes.
  - This repo: the pre-fix checkout run needs a test runner (G2), which does not exist yet.
- Avoid: Fixing a bug with no accompanying test; writing a test that happens to pass without actually exercising the failure condition that was reported.
- Verify: Running the new regression test against a checkout of the pre-fix code produces a failure. This repo: not runnable until a test runner exists (G2).
- Exceptions: A fix to a non-testable concern (a pure typo, or a config value with no behavioral surface to assert on) may skip this, with the reason for skipping stated explicitly.
