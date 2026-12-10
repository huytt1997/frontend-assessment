# Naming Conventions

Source: foundational rules, naming-conventions §1–§2, rewritten as directives. Nothing dropped; overlaps noted inline.

## Consistent File Naming by Role [naming-conventions §1]
- Rule: A file's name signals what kind of thing it contains, by a convention applied uniformly across the codebase.
- Applies: Any file in a component-based codebase. Active in this repo.
- Do:
  - Pick one casing or role convention per file category and apply it everywhere. A common pattern is `PascalCase` for component files, `camelCase` for plain modules, hooks, and utility files, and a consistent suffix for test files (e.g. `.test.ts`).
  - This repo (D3): use PascalCase for component files (`App.tsx`) and camelCase for modules, hooks, and utilities (`useCart.ts`, `formatPrice.ts`). Tests use the `.test.ts` / `.test.tsx` suffix.
  - This repo: component folder entry points are `index.ts`. CSS files take their component's name (`App.css`).
- Avoid: Mixing casing conventions for the same file category within the same codebase (some components `PascalCase`, others `kebab-case`, with no reason for the difference).
- Verify: A lint rule or a directory scan shows every file in a category following the same convention. This repo: no naming lint exists yet (G1); scan the directory by eye or with `find`.
- Exceptions: A framework-mandated filename (e.g. a routing convention that requires a specific literal filename) overrides the general convention for that specific file. This repo: `main.tsx`, `index.html`, `vite.config.ts`, and `index.css` are framework- or tooling-mandated names and are the exception.

## Consistent Key Naming for Structured Lookups [naming-conventions §2]
- Rule: Keys used for structured lookups (translation keys, feature-flag keys, structured log event names) follow one naming pattern across the whole codebase.
- Applies: Conditional. Applies to projects that have such a structured key namespace (e.g. an internationalization layer, a feature-flag system). Projects without one can skip this. Not active in this repo: no i18n, feature-flag or structured-log key namespace exists. Becomes active when one is introduced.
- Do:
  - Pick a single pattern (e.g. `domain.context.label`, lowercase, dot-separated) and apply it to every key in that namespace.
- Avoid: Inconsistent key shapes within the same namespace (some keys dot-separated, others camelCase, others free text), because this makes keys hard to search and easy to duplicate accidentally.
- Verify: A lint rule or test asserting the key namespace's shape passes. For internationalization specifically, a test asserts that every key exists across all supported locales (locale parity). When this becomes active, that check must be in place; no such check exists in this repo yet.
- Exceptions: A key namespace owned by an external system with its own required format (e.g. a third-party analytics event schema) follows that system's format instead.
