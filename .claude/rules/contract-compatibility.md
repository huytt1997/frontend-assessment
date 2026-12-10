# Contract Compatibility

Source: foundational rules, contract-compatibility §1–§2, rewritten as directives. Nothing dropped; overlaps noted inline. §1 and §2 are read together: both prevent breaking consumers of a shared surface, §1 by the shape of the data and §2 by the interface or module that exposes it.

## Preserve API and Data Contracts [contract-compatibility §1]
- Rule: A change to the shape of a request or response, a function signature, or a shared data structure is treated as a breaking change unless proven otherwise.
- Applies: Any interface consumed by more than one module, any externally facing API, and any data structure persisted or transmitted across a boundary. Active in this repo.
- Do:
  - Before changing a shared type, API payload, or function signature, identify its consumers (callers, serialized-data readers, downstream services) and confirm the change does not break them.
  - Prefer additive changes (e.g. a new optional field) over renaming, removing, or retyping an existing field or parameter.
  - This repo: the package is `"private": true`. Public surfaces today are component folder entry points (see architecture-structure §2) and any external API contract.
- Avoid: Renaming or removing a field or parameter that other code reads without checking every consumer first; changing a field's type in place (e.g. `string` to `number`) without a transition plan.
- Verify: All existing consumers, code and tests, still compile and pass against the new contract; a diff of the contract shows only additive changes, or the breaking change has an explicit, documented migration plan. No test runner exists yet (G2), so run `pnpm build` (`tsc -b`) to confirm consumers still compile.
- Exceptions: A contract explicitly marked `@internal`, or unstable, or a module never exposed outside its own boundary, may change freely since it has no external consumers.

## Backward Compatibility [contract-compatibility §2]
- Rule: A change to a public interface, shared module, or API is evaluated for its effect on existing consumers before it is made.
- Applies: Public exports (a package's public API, a shared module's entry-point export, an HTTP or RPC interface) consumed by code the author does not fully control or cannot change atomically with this change. Active in this repo for component folder entry points. The module-surface rule is owned by architecture-structure §2 (O6); this section governs change compatibility, and each cites the other.
- Do:
  - When a breaking change is necessary, use an explicit migration strategy: version the interface, deprecate before removing (with a clear deprecation signal and a stated timeline), or provide a compatibility shim during the transition period.
- Avoid: Silently changing or removing a public export's behavior in a way existing callers cannot detect until it fails at runtime.
- Verify: Existing consumers either keep working unchanged, or receive an explicit, visible signal (a type error, a deprecation warning, a versioned path), never a silent behavior change. Run `pnpm build` so type errors surface any breakage.
- Exceptions: A pre-release or explicitly unstable API (e.g. versioned as `0.x`, or labeled experimental) may break without a migration path, provided that instability is stated upfront to its consumers.

Related: data-integrity §1 (validating at runtime that data matches a contract) and data-migrations §1 (a persisted schema usually needs a migration, not just a version bump).
