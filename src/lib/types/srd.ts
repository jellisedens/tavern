/**
 * JSONB shape for `classes.data` — full class data sourced from
 * 5e-bits/5e-database (features by level, proficiencies, subclasses). Kept
 * permissive: the SRD source is the authority on structure.
 */
export interface ClassData {
  proficiencies?: string[];
  proficiencyChoices?: unknown[];
  savingThrows?: string[];
  spellcasting?: unknown;
  subclasses?: unknown[];
  featuresByLevel?: Record<string, unknown[]>;
  [key: string]: unknown;
}
