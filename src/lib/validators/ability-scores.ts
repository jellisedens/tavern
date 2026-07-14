import { z } from "zod";
import type { AbilityScores, SavingThrows } from "@/lib/types/ability-scores";

const abilityScore = z.number().int().min(1).max(30);

export const abilityScoresSchema = z.object({
  str: abilityScore,
  dex: abilityScore,
  con: abilityScore,
  int: abilityScore,
  wis: abilityScore,
  cha: abilityScore,
}) satisfies z.ZodType<AbilityScores>;

const savingThrow = z.object({ proficient: z.boolean() });

export const savingThrowsSchema = z.object({
  str: savingThrow,
  dex: savingThrow,
  con: savingThrow,
  int: savingThrow,
  wis: savingThrow,
  cha: savingThrow,
}) satisfies z.ZodType<SavingThrows>;
