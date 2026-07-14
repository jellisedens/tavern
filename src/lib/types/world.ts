/**
 * JSONB shape for `locations.metadata` — flavor/reference fields that vary by
 * location type (population, climate, government, etc.). Permissive by design.
 */
export interface LocationMetadata {
  population?: number;
  climate?: string;
  government?: string;
  [key: string]: unknown;
}
