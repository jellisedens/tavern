import { z } from "zod";
import type { AbilityScores } from "@/lib/types/ability-scores";

const abilityScore = z.number().int().min(1).max(30);

export const abilityScoresSchema = z.object({
  str: abilityScore,
  dex: abilityScore,
  con: abilityScore,
  int: abilityScore,
  wis: abilityScore,
  cha: abilityScore,
}) satisfies z.ZodType<AbilityScores>;
