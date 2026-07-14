import { z } from "zod";

/**
 * Permissive validator for `locations.metadata`. Named fields are checked when
 * present; unknown keys pass through.
 */
export const locationMetadataSchema = z
  .object({
    population: z.number().int().optional(),
    climate: z.string().optional(),
    government: z.string().optional(),
  })
  .catchall(z.unknown());
