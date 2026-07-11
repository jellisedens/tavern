---
name: prd-to-tickets
description: >
  Break a PRD into vertical-slice tracer bullet tickets. Each ticket cuts through
  database → API → UI and produces something independently testable. Output is an
  ordered list of tickets with dependencies.
---

## Process
1. Read the PRD completely
2. Identify the thinnest possible end-to-end slice that proves the feature works
3. Build outward from that slice — each subsequent ticket adds capability
4. Every ticket must be independently deployable and testable

## Ticket format

### Ticket [number]: [short title]
**Slice:** What layer(s) this cuts through (db / api / ui)
**Depends on:** Ticket numbers that must be done first
**Description:** What to build, in 2-3 sentences
**Schema changes:** Any new tables, columns, or migrations
**API endpoints:** Routes to create or modify
**UI components:** What the user sees when this is done
**Tests:**
- [ ] Specific test cases to write
**Done when:** One sentence stating the verifiable outcome
