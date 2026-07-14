# Tavern — D&D DM Assistant

## Build / test / lint
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npx vitest` — run tests (watch)
- `npx vitest run` — run tests once (CI)
- `npx drizzle-kit generate` — generate migration from schema changes
- `npx drizzle-kit push` — push schema to database

## Stack
Next.js (App Router) · TypeScript · Drizzle ORM · Supabase (Postgres + pgvector) ·
NextAuth.js · TanStack Query · Tailwind CSS · Vitest

## Directory layout
- `src/app/` — Next.js pages and API routes
- `src/db/schema/` — Drizzle schema files, one per domain
- `src/db/seed/` — SRD seed data scripts
- `src/lib/types/` — TypeScript interfaces for JSONB column shapes
- `src/lib/validators/` — Zod schemas matching the TS types
- `src/components/` — React components

## Project docs
- `docs/product-brief.md` — what Tavern is, who it's for, features, MVP scope
- `docs/data-model.md` — canonical entity/table reference (source of truth for the schema)
- `docs/decisions.md` — architecture decision records (ADRs)

## Architectural principles (never violate)
1. Game engine (dice, HP, initiative, conditions) is deterministic code, never LLM output
2. AI reads game state through tool calling — never invents state
3. SRD-only content (5.1 CC-BY-4.0 / 5.2) — no copyrighted material
4. Campaign lore is a structured knowledge base with RAG (hybrid search)
5. Prompts are versioned files with eval tests, not inline strings

## Conventions
- All PKs are UUIDs via gen_random_uuid()
- All tables have created_at; mutable tables have updated_at
- Enums are Postgres enums mirrored as TypeScript union types
- JSONB columns have matching TypeScript interfaces + Zod validators
- Content carries a status: 'draft' | 'published', defaulting to 'published' (auto-publish); a creator may set 'draft' to hide a row from the world map, encounters, and RAG until published. No approval gate (ADR-009 retired)
- One Drizzle schema file per domain (users, campaigns, characters, etc.)
- API routes return typed responses; errors use consistent shape
