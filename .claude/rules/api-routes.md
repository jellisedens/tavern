# API route rules — applies to `src/app/api/**`

Conventions for Next.js App Router route handlers in Tavern.

## Structure
- Route handlers live in `src/app/api/<resource>/route.ts` and export named async
  functions per HTTP method (`GET`, `POST`, `PATCH`, `DELETE`).
- Use the Web `Request`/`Response` (or `NextRequest`/`NextResponse`) types. Return
  typed JSON.

## Validation
- Parse and validate every request body and query param with a Zod validator from
  `src/lib/validators/`. Reject invalid input with `400` and the error shape below.
- Never trust client-supplied game state — recompute derived values (HP, initiative,
  DCs) in the deterministic engine, never from the request or from LLM output.

## Responses
- Success: `{ data: T }` with an appropriate 2xx status.
- Error: a consistent shape:
  ```ts
  { error: { code: string; message: string; details?: unknown } }
  ```
  Map validation failures to `code: "VALIDATION_ERROR"` (400), auth failures to
  `"UNAUTHORIZED"` (401) / `"FORBIDDEN"` (403), and missing rows to `"NOT_FOUND"` (404).

## Auth & access control
- Resolve the session (NextAuth) at the top of every handler. Unauthenticated
  requests get `401`.
- Scope every query to the authenticated user and their campaigns. Never return or
  mutate another user's data.

## AI content
- Content is created with `status: 'published'` by default and is immediately
  visible; a creator may instead set `status: 'draft'` to keep it hidden (excluded
  from world map, encounters, and RAG) until they publish it. No approval gate
  (ADR-009 retired).
