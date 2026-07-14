# Database rules — applies to `src/db/**`

Drizzle ORM conventions for Tavern. Follow these whenever editing schema, the client,
or seed scripts.

## Schema
- One schema file per domain under `src/db/schema/`. Re-export everything from
  `src/db/schema/index.ts` so `drizzle-kit` sees a single entry point.
- All primary keys are UUIDs: `uuid("id").primaryKey().defaultRandom()`
  (emits `gen_random_uuid()`).
- Every table has `created_at timestamptz not null default now()`.
- Mutable tables also have `updated_at timestamptz not null default now()`; update it
  in application code (or a trigger) on write.
- Enums are Postgres enums via `pgEnum(...)`, defined once and mirrored as a TypeScript
  union in `src/lib/types/`.
- JSONB columns must be typed with `.$type<T>()` where `T` lives in `src/lib/types/`
  and has a matching Zod validator in `src/lib/validators/`.
- Foreign keys use `.references(() => other.id, { onDelete: ... })` with an explicit
  delete behavior. Add indexes for every FK you query on.
- Content rows carry a `status` enum of `'draft' | 'published'` defaulting to
  `'published'` (auto-publish). A creator may set `'draft'` to hide the row from the
  world map, encounters, and RAG until they publish it. No approval gate (ADR-009
  retired).

## Vectors / RAG
- Embedding columns use `vector("embedding", { dimensions: N })` (pgvector).
- The `vector` extension must be enabled on the database before pushing.

## Migrations
- Never hand-edit generated SQL in `drizzle/`. Change the schema, then run
  `npx drizzle-kit generate` (or `push` in dev).
- Validate JSONB shapes with Zod at the application boundary — the database only
  enforces that the column is valid JSON.
