# Security

Source: foundational rules, security §1–§4, rewritten as directives. Nothing dropped; overlaps noted inline.

## No Dynamic Code Execution or Unsanitized HTML Injection [security §1]
- Rule: Dynamic code execution is banned entirely: `eval` and `new Function(...)`-style execution of a string as code is never used, whether the input is static or dynamic, trusted or untrusted.
- Rule: Untrusted strings never become unsanitized markup: HTML injected into the DOM must be sanitized first.
- Applies: Any code that executes a string as code, or injects a string as HTML or markup. Active in this repo.
- Do:
  - Do not use `eval` or `Function()`-style dynamic code execution at all; there is no safe-input exception.
  - Render through the framework's normal text and element APIs by default.
  - If HTML must be injected into the DOM, sanitize it first with an allowlist-based sanitizer, and keep that injection point the single, documented, reviewed exception, not a pattern repeated elsewhere.
- Avoid: `eval` and `new Function(...)` in any form and on any input, static or dynamic; injecting raw HTML (e.g. `dangerouslySetInnerHTML`) with unsanitized user- or third-party-sourced content.
- Verify: Grep the codebase for `eval(`, `new Function(`, and raw-HTML-injection APIs (e.g. `dangerouslySetInnerHTML`). The dynamic-code-execution grep must return nothing. The raw-HTML-injection grep must return nothing, or only the documented, sanitized exception point(s). No lint rule exists yet (G1); run the grep in review.
- Exceptions: The HTML-injection rule only: a single documented injection point for machine-generated, escaped content with no reachable user input (e.g. structured data serialized and escaped by trusted code) may be the sole allowed exception. It still needs its own explicit review, not a blanket allowance. The `eval` / `new Function(...)` ban has no exception.

## No Sensitive Data in Logs [security §2]
- Rule: Logs and analytics carry identifiers and diagnostic metadata, never personal data, credentials, or secrets.
- Applies: Any `console`, logger, or analytics call, anywhere in the codebase. Active in this repo. This is the home of this rule; the allowed logging calls in `error-handling.md` (error-handling §3) must follow it.
- Do:
  - Log opaque identifiers (an ID, a request ID, an error code) instead of the underlying personal data (name, email, free-text user content) or secret value.
- Avoid: Logging a user's name, email, or personal details "for debugging"; logging a full request or response payload, or an error's full payload, that may contain credentials, tokens, or personal data.
- Verify: Grep logging calls for known personal-data fields or credential or secret variables passed directly; review must report none. No lint rule exists yet (G1); grep `console.` in changed files by hand.
- Exceptions: A dedicated, access-controlled audit log that exists specifically to record who did what (with its own stricter access and retention controls) may record identifying information. That is a deliberate audit-trail design, not incidental debug logging.

## Secrets Never Reach Client-Exposed Code [security §3]
- Rule: A secret that would let someone bypass server-side access control is never shipped to client-executed code.
- Applies: Any environment variable, API key, or credential used by the project. Active in this repo. This is the home of the never-commit-secrets rule, cross-referenced from `engineering-best-practices.md` (engineering-best-practices §5).
- Do:
  - Use an explicit naming or configuration convention that marks which values are safe for the client bundle, and treat everything else as server-only by default. Never commit secret values to version control.
  - This repo (D5): only `VITE_*` variables reach the client bundle, read via `import.meta.env`. Every `VITE_*` value is public by construction, so it must never hold a secret. The repo has no server, so no privileged (server-only) secret has any place in it.
  - `.env*` files are gitignored. `.env.example` is the only committable env file, and it holds no real values.
  - Before committing, check `git status` and `git diff --cached` to confirm no secret file or value is staged, and grep `src/` for credential patterns.
- Avoid: A privileged credential (a server- or admin-level API key, a signing secret) referenced anywhere in client-bundled code; a `.env`-style secrets file committed to the repository.
- Verify: Grep `src/` for known privileged-credential patterns; nothing may match. Confirm `.env*` is gitignored in `.gitignore`. Before each commit, `git status` and `git diff --cached` confirm no secret file is staged. No lint rule exists yet (G1).
- Exceptions: A key specifically designed to be public (e.g. a publishable or anon key meant for client use, scoped by the backend's own access rules) is not a secret in this sense. The underlying access control must still hold without trusting the client.

## Secure Storage for Sensitive Client-Side Data [security §4]
- Rule: Sensitive client-side data (auth tokens, session data) uses the platform's secure storage mechanism, never plain unencrypted storage.
- Applies: Any client-side persistence of an auth token, session identifier, or other sensitive value. The web clause is active in this repo. The native clause is not active in this repo (web-only); it becomes active when a native target is added.
- Do:
  - Native (not active here): use OS-level secure storage (keychain- or keystore-backed storage), not plain unencrypted storage.
  - Web (active): use the best available option given the platform's constraints, and never expose the value to third-party scripts unnecessarily.
- Avoid: Storing an auth token or session secret in plain unencrypted storage on a platform that offers an encrypted alternative.
- Verify: Grep for direct writes of token- or session-like values to unencrypted storage APIs (e.g. `localStorage`) where a secure alternative exists; the result must be nothing.
- Exceptions: Non-sensitive client state (UI preferences, non-identifying settings) has no need for secure storage. This rule targets genuinely sensitive values specifically.
