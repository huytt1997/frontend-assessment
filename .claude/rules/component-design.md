# Component Design

Source: foundational rules, component-design §1–§4, rewritten as directives. Nothing dropped; overlaps noted inline.

## Explicit Handling of All Async Data States [component-design §1]
- Rule: A component driven by asynchronous data renders a correct result for every state that data can be in, not only the successful case.
- Applies: Any component that consumes a query, fetch, or subscription hook. Active in this repo.
- Do:
  - Explicitly render a loading state, an error state, and an empty-result state, in addition to the populated-success state.
- Avoid: A component that only renders correctly once data has successfully arrived, leaving loading, error, or empty to render blank, crash, or show stale UI.
- Verify: Force each state in isolation (slow network, forced error response, empty result set) and confirm an intentional, non-broken UI for each. This repo: tests exist now (G2 closed by 01-foundation). Cover each state with a Vitest and Testing Library test, and force it manually in the running app as well.
- Exceptions: A component whose data is guaranteed synchronously available (e.g. static, build-time data) has no async states to handle.

## Isolate Independent or Risky UI Sections [component-design §2]
- Rule: A UI section that can fail independently (its own data fetch, its own lazily loaded chunk) is isolated so its failure does not take down unrelated sections of the same screen.
- Applies: Screens composed of multiple independently fetching or lazily loaded sections. Active in this repo.
- Do:
  - Wrap each such section in an error boundary with a layout-matched fallback and a local retry action.
  - If the section is lazily code-split, ensure the loading mechanism retries a failed chunk load on retry rather than permanently caching the failure (a bare dynamic `import()` or `React.lazy` can otherwise cache a rejected load forever).
  - This repo: `React.lazy` caches a rejected import. The retry must re-create the lazy import. Keep this requirement; do not prescribe a library.
- Avoid: One section's render error or chunk-load failure blanking or crashing the entire page; a retry action that can never succeed because the failed import is cached.
- Verify: Force one section to throw, or its chunk to fail to load. Sibling sections must keep rendering normally, and the local retry action must recover that section. This repo: cover the failure with a Vitest test (G2 closed by 01-foundation) and force it manually in the running app.
- Exceptions: A screen with a single, tightly-coupled section (nothing else would survive that section's failure anyway) does not need this isolation.

## Consistent Component File Conventions [component-design §3]
- Rule: Component files follow a predictable internal layout so any component can be scanned the same way.
- Applies: Any component-based UI codebase. Active in this repo.
- Do:
  - Define the component's props type immediately above the component in the same file.
  - Put the main exported component first in the file, with any purely local sub-components below it.
- Avoid: Scattering a component's props type elsewhere in the file, or burying the main export below unrelated helper code.
- Verify: A quick scan of any component file shows its props type, then the component, without searching. This repo: check by review; no lint rule exists (G1).
- Exceptions: None of substance. This is a readability convention, not a technical constraint.
- Ownership: This section owns the component-local props type placement (O7). The type-safety §3 exception points here.

## Narrowest-First Platform Divergence [component-design §4]
- Rule: When UI must differ by platform, use the smallest divergence mechanism that solves the problem first.
- Applies: Conditional. Applies to projects that render to more than one platform from shared code (e.g. web + native via React Native). Not active in this repo: web-only (`react-dom`). Becomes active when a second render target (e.g. React Native) is added. Accessibility APIs also differ between web and native (see accessibility §1, the native branch).
- Do:
  - Prefer a platform-aware style or variant mechanism first.
  - Fall back to an imperative platform check confined to non-UI logic, not JSX branching.
  - Reserve full file-splitting (a shared file plus one implementation file per platform) for substantial UI divergence that the first two options cannot express.
- Avoid: Branching on the platform directly inside a component's JSX to return a different element tree per platform. That logic belongs in a style variant or a split file, not an `if` or ternary inside render.
- Verify: A grep for a platform check inside a UI component's render or JSX body returns nothing. Platform-specific implementations live in separate files resolved automatically by the build tool.
- Exceptions: A single-platform project has nothing to diverge, and this rule does not apply. This repo is single-platform (web-only), so the rule is inactive until the trigger above occurs.
