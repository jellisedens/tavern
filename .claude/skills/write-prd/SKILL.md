---
name: write-prd
description: >
  Generate a product requirements document from conversation context, grill-me output,
  or a feature description. Produces a structured PRD with scope, entities, API shape,
  acceptance criteria, and test plan.
---

## PRD template

Generate a PRD with these sections:

### Feature name
One-line description of what this feature does.

### Goal
What problem does this solve? Who benefits?

### Scope
- What's included in this ticket
- What's explicitly excluded (future work)

### Entities touched
Which database tables are read/written. Note any schema changes needed.

### API shape
Route, method, request body, response shape for each endpoint.

### UI behavior
What the user sees and does. Key states (empty, loading, error, populated).

### Acceptance criteria
Numbered list of testable statements: "Given X, when Y, then Z."

### Test plan
- Unit tests (what functions/utilities to test)
- Integration tests (what API routes to test)
- Edge cases to cover

### Dependencies
What must exist before this can be built? (other tables, auth, seed data)

### Open questions
Anything unresolved that needs a decision before or during implementation.
