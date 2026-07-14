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