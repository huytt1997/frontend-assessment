# Data Integrity

Source: foundational rules, data-integrity §1, rewritten as directives. Nothing dropped; overlaps noted inline.

## Runtime Validation at System Boundaries [data-integrity §1]
- Rule: Data crossing a trust boundary is validated at runtime before use; a static type is a compile-time annotation, not a runtime guarantee.
- Applies: Conditional on the boundary. Applies to data from an external API response, URL or query parameters, form input, local or session storage, a third-party SDK callback, or any other source outside this codebase's own type-checked code. Does not apply to values passed between internal functions the type checker already covers. Active in this repo at each such boundary; `import.meta.env` values are an example boundary (D5).
- Do:
  - Parse and validate the shape, type, and range of boundary data before trusting it downstream, e.g. with a schema-validation library (Zod or io-ts are examples only) or explicit manual checks.
  - Treat a validation failure as a handled error case, not an uncaught exception.
  - This repo: adding a schema library goes through dependency-management §1.
  - Failure paths must be tested (testing-practices §2).
- Avoid: Casting an API response directly to an interface (e.g. `as ApiResponse`) and trusting it without a runtime check; assuming a third-party SDK's documented return type matches what it actually returns at runtime.
- Verify: Feed malformed or unexpected data at each boundary; it must produce a handled error at that boundary, not a crash or an `undefined`-propagation bug found deep in the call stack. No test runner exists yet (G2), so exercise this manually in the running app.
- Exceptions: Data originating entirely within this codebase's own type-checked code does not need boundary validation. The boundary is specifically the trust edge, not every function call.

Related: strict typing (type-safety §1) does not substitute for this at runtime. Preserving a contract's shape over time is covered by contract-compatibility §1.
