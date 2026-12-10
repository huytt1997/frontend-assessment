# Data Migrations

Source: foundational rules, data-migrations §1, rewritten as directives. Nothing dropped; overlaps noted inline.

## Safe Data Migrations [data-migrations §1]
- Rule: A schema or data migration is designed with rollback and data-integrity failure modes considered before it runs, not discovered after.
- Applies: Conditional. Applies only to projects with a persistent data store (a database, a persisted file format, a durable queue schema), not to stateless frontend logic with nothing persisted. Not active in this repo: no database, persisted file format or durable queue exists. Becomes active when one is introduced.
- Unresolved (G6): if a change persists versioned or structured data in browser storage (`localStorage`, IndexedDB), stop and ask whether this rule applies before writing it. Do not decide this silently.
- Do:
  - Before writing a migration, define how it can be rolled back: a reverse migration, or a documented recovery procedure.
  - For destructive changes (dropping a column, narrowing a type), verify that no in-use consumer still needs the old shape.
  - Prefer an additive-then-cleanup sequence over a single destructive step: add the new shape, backfill, switch readers over, then remove the old shape.
  - Test the migration against representative existing data, not only an empty schema.
- Avoid: A migration with no rollback path; combining a destructive schema change with the same deploy that starts relying on it, leaving no safe rollback window; a migration tested only against an empty table or store, never against realistic or edge-case existing data (nulls, legacy formats, large volumes).
- Verify: The migration has a documented or automated rollback path; running it against a copy of representative existing data completes without data loss for any field meant to be preserved. Not runnable here: there is no persistent store.
- Exceptions: A brand-new table or structure with no existing rows carries no data-loss risk and needs only a schema-correctness check, not a data-preservation check.

Related: contract-compatibility §1. A persisted schema is itself a contract, so the same consumer-impact analysis applies before changing it.
