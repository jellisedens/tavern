import { z } from "zod";

/**
 * Permissive validator for `classes.data` (full 5e-bits class payload). Named
 * fields are checked when present; unknown keys pass through.
 */
export const classDataSchema = z
  .object({
    proficiencies: z.array(z.string()).optional(),
    proficiencyChoices: z.array(z.unknown()).optional(),
    savingThrows: z.array(z.string()).optional(),
    spellcasting: z.unknown().optional(),
    subclasses: z.array(z.unknown()).optional(),
    featuresByLevel: z.record(z.string(), z.array(z.unknown())).optional(),
  })
  .catchall(z.unknown());
