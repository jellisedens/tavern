import { ok } from "@/lib/api/response";

/**
 * Liveness probe. Demonstrates the consistent success envelope.
 * GET /api/health -> { data: { status: "ok", ... } }
 */
export function GET() {
  return ok({
    status: "ok",
    service: "tavern",
    timestamp: new Date().toISOString(),
  });
}
