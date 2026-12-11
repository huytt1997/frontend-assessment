# Type Safety

Source: foundational rules, type-safety §1–§3, rewritten as directives. Nothing dropped; overlaps noted inline.

## Strict Type-Checking, No Escape Hatches [type-safety §1]
- Rule: Keep the type checker in strict mode and never locally defeat it.
- Applies: Any TypeScript (or equivalent statically-typed) codebase. Active in this repo.
- Do:
  - Enable the compiler's strict mode and keep it passing with zero errors.
  - Resolve type errors by fixing the types, not by widening or disabling the check.
  - This repo: `tsconfig.app.json` sets `"strict": true` explicitly (closes G5, 01-foundation), so the setting is visible in config. Never add `"strict": false` or any per-flag opt-out.
- Avoid: `any`, `@ts-ignore` / `@ts-nocheck`, and forced casts (`as any`, `as unknown as X`) used to make an error disappear rather than to correctly narrow a type.
- Verify: The type-check command (e.g. `tsc --noEmit`) exits with zero errors; a grep for `any`, `@ts-ignore`, `@ts-nocheck`, and `as unknown as` in changed files returns nothing new. This repo: run `pnpm build` (runs `tsc -b`, must report zero errors). Grep changed files for `any`, `@ts-ignore`, `@ts-nocheck`, `as any` and `as unknown as`. No lint ban exists yet (G1).
- Exceptions: A narrow, justified type assertion at a genuine type-system limitation (e.g. narrowing after a runtime check the compiler can't infer) is acceptable when it is documented with why the assertion is safe. This differs from using the same syntax to silence an error. Related: data-integrity §1 — strict typing is a compile-time guarantee only; data crossing a runtime trust boundary still needs runtime validation even when its TypeScript type looks correct.

## Exhaustive Discriminated-Union Handling [type-safety §2]
- Rule: Handle every variant of a tagged union wherever code branches on its discriminant, and let the compiler catch any variant left unhandled.
- Applies: Any discriminated/tagged union used to model state, variants, or domain entities with distinct shapes. Active in this repo.
- Do:
  - Use `switch` or exhaustive `if` chains over the discriminant, with every known variant listed explicitly.
  - Use a compile-time exhaustiveness guard (an `assertNever(x: never)` helper, or the type system's equivalent) in the place a `default` would go, so that adding a new variant without updating every switch fails to compile.
  - This repo: the `assertNever(value: never, message?)` helper exists at `src/lib/assertNever.ts` (01-foundation). Import it from `@/lib/assertNever`. Never re-declare it. `noFallthroughCasesInSwitch` is already on but is not an exhaustiveness guard.
- Avoid: A `default` clause that returns a fallback value instead of asserting exhaustiveness, because it lets the compiler pass silently when a new variant is introduced and a handler is forgotten.
- Verify: Add a new variant to the union and run the type checker (`pnpm build`); it must produce a compile error at every switch that does not yet handle it. This repo: exhaustiveness is checked by the compiler only; no lint rule exists (G1).
- Exceptions: A deliberately open-ended/extensible union that intentionally allows unknown future variants to fall through to a documented generic handler may use a typed fallback instead of `never`. State that design choice explicitly where the union is defined.

## Centralized Domain Types [type-safety §3]
- Rule: Define each domain or shared type once, in a location dedicated to types, and import it everywhere it is used.
- Applies: Any type shared across more than one component, module, or file. Active in this repo.
- Do:
  - Put domain and shared types in a dedicated types module (e.g. `model/types.ts` or equivalent), not declared inline inside a component or handler file.
  - This repo (D13): types shared across modules live in `src/types/` (e.g. `src/types/ui.ts` with `Size` and `Tone`). A module-local type that other files in that module need lives in a `types.ts` beside the module. Never re-declare a shared type; import it.
- Avoid: Re-declaring the same shape in multiple files; exporting a domain type from a component file as a side effect of needing it there.
- Verify: Searching the codebase for a given domain concept's type definition finds exactly one canonical declaration, with all other usages importing it. This repo: grep for the type name; no lint rule exists (G1).
- Exceptions: A type that is genuinely local to one component and never shared (e.g. that component's own props interface) may live alongside it. The component-local props type is owned by component-design §3 (see that section for the placement rule).
