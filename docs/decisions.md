## ADR-009: Draft/approval workflow for AI content — RETIRED
- **Date**: 2026-07-14
- **Status**: Retired (superseded). Original rule never shipped in the schema.
- **Original decision**: AI-generated content (characters, locations, notes, items,
  recaps) would enter as `status: 'draft'` and require an explicit DM approval action
  before becoming `'approved'` / canon.
- **Decision now**: There is no mandatory approval gate. Content **auto-publishes**;
  the `status` enum is `'draft' | 'published'` (default `'published'`), and any member
  who can create a given piece of content can publish it. A creator may set `'draft'`
  to keep a row **hidden** — excluded from the world map, encounters, and RAG/embedding
  search — until they choose to publish it. `draft` is a creator-controlled visibility
  toggle, not an approval state.
- **Rationale**: The approval queue added friction for solo DMs (the common case)
  without a clear payoff; creators already own their content. Visibility control
  (hide-until-ready) covers the real need. AI-generated rows are **not** forced to
  start as `draft`.
- **Consequences**: `content_status` enum values are `draft`/`published` (was
  `draft`/`approved`); defaults flip to `published` across `notes`, `locations`,
  `factions`, `item_templates`, `sessions.summary_status`, and `characters.status`.
  Supersedes the draft/approval language in CLAUDE.md, `.claude/rules/database.md`,
  `.claude/rules/api-routes.md`, and `docs/data-model.md`.

## ADR-003: Postgres + Drizzle + Supabase + TanStack Query
  Supabase bundles pgvector so RAG doesn't need a separate vector service. Drizzle gives
  type-safe queries with explicit SQL control. TanStack Query handles caching,
  deduplication, and polling out of the box.
## ADR-002: Web-first platform
- **Date**: 2026-07-06
- **Decision**: Ship as a web app. Mobile via PWA or React Native later.
- **Rationale**: DMs primarily use laptops/desktops. Web deploys instantly with no app store
  friction and works on any device with a browser. Responsive design covers tablet use at the
  table. A future React Native app can share the entire API layer without changes.
## ADR-001: Core architectural principles
- **Date**: 2026-07-06
- **Decision**: Five foundational rules (see project instructions for full text):
  1. Deterministic game engine (code) vs. AI layer (language tasks only)
  2. AI accesses game state through tool calling — never invents state
  3. SRD-only content (5.1 CC-BY-4.0 and/or 5.2)
  4. Lore as structured knowledge base with RAG (hybrid search)
  5. Prompts are versioned code with eval tests
- **Status**: Foundational — these override any future decision that would contradict them.