import { z } from "zod";
import { abilityScoresSchema } from "./ability-scores";
import { skillProficienciesSchema } from "./skills";
import { hitPointsSchema, deathSavesSchema, activeConditionSchema } from "./combat";
import type { CharacterSheet } from "@/lib/types/character-sheet";

const savingThrows = z.object({
  str: z.boolean(),
  dex: z.boolean(),
  con: z.boolean(),
  int: z.boolean(),
  wis: z.boolean(),
  cha: z.boolean(),
});

export const characterSheetSchema = z.object({
  abilityScores: abilityScoresSchema,
  proficiencyBonus: z.number().int().min(0),
  skills: skillProficienciesSchema,
  savingThrowProficiencies: savingThrows,
  hitPoints: hitPointsSchema,
  hitDice: z.object({
    die: z.string(),
    total: z.number().int().min(0),
    remaining: z.number().int().min(0),
  }),
  armorClass: z.number().int(),
  initiativeBonus: z.number().int(),
  speed: z.object({
    walk: z.number().int().min(0),
    fly: z.number().int().min(0).optional(),
    swim: z.number().int().min(0).optional(),
    climb: z.number().int().min(0).optional(),
    burrow: z.number().int().min(0).optional(),
  }),
  deathSaves: deathSavesSchema,
  conditions: z.array(activeConditionSchema),
  passivePerception: z.number().int(),
  otherProficiencies: z.array(z.string()),
}) satisfies z.ZodType<CharacterSheet>;
