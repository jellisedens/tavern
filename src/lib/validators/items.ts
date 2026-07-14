import { z } from "zod";

/**
 * Permissive validators for the item JSONB blobs. Named fields are checked when
 * present; unknown keys pass through (SRD/homebrew items vary widely).
 */
export const itemPropertiesSchema = z
  .object({
    damage: z.string().optional(),
    versatileDamage: z.string().optional(),
    armorClass: z.number().int().optional(),
    weaponProperties: z.array(z.string()).optional(),
    range: z
      .object({ normal: z.number().int(), long: z.number().int().optional() })
      .optional(),
    strengthRequirement: z.number().int().optional(),
    stealthDisadvantage: z.boolean().optional(),
  })
  .catchall(z.unknown());

export const customItemPropertiesSchema = z.record(z.string(), z.unknown());
