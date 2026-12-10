# Performance

Source: foundational rules, performance §1–§2, rewritten as directives. Nothing dropped; overlaps noted inline.

## Profile Before Optimizing or Memoizing [performance §1]
- Rule: Add a performance optimization, especially manual memoization, only after profiling shows a real bottleneck, never preemptively.
- Applies: Any component or function where a memoization or optimization technique is being considered. Active in this repo.
- Do:
  - Measure first with a profiler, render-count tooling, or equivalent (e.g. React DevTools Profiler).
  - Add memoization or another optimization only where the measurement shows a measurable cost.
  - If the project uses a compiler or tool that already handles common memoization automatically, rely on it instead of hand-adding the same optimization.
  - This repo: React Compiler is **not** enabled, so manual memoization needs a measurement (React DevTools Profiler as an example).
- Avoid: Wrapping values or callbacks in memoization hooks by default "just in case", without a measurement showing it matters. This adds complexity and can itself introduce bugs (stale closures, dependency-array mistakes) for no measured benefit.
- Verify: Each manual memoization added in a change is traceable to a specific profiling result or measured regression it fixes. This repo: no lint rule enforces this; check in review.
- Exceptions: A known expensive, pure computation (e.g. a heavy sort or transform run on every render) can be memoized proactively when its cost is obvious without formal profiling. Use judgment, but default to measuring.

## Evidence-Based Performance Changes [performance §2]
- Rule: A change whose purpose is performance improvement includes a concrete measurement of the improvement.
- Applies: Any change motivated primarily by performance, not a functional change that happens to also be faster. Active in this repo.
- Do:
  - Capture a before/after measurement relevant to the change (e.g. render time, frame rate, bundle size, largest-contentful-paint, time-to-interactive, interaction latency).
  - Record that measurement with the change.
  - This repo: record the before/after number in the commit message or PR description. For bundle size, compare the `pnpm build` output sizes.
- Avoid: Describing a change as a "performance improvement" with no measurement to support the claim.
- Verify: The change's description or commit message includes a specific before/after number, not just a qualitative claim.
- Exceptions: A trivial, obviously correct optimization (e.g. removing a provably dead computation) does not need formal measurement, but should still state why it is obviously beneficial.
