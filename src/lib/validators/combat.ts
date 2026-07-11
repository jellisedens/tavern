import { z } from "zod";
import { CONDITIONS } from "@/lib/types/combat";
import type {
  HitPoints,
  DeathSaves,
  ActiveCondition,
  InitiativeEntry,
  CombatState,
} from "@/lib/types/combat";

export const hitPointsSchema = z.object({
  current: z.number().int(),
  max: z.number().int().min(0),
  temp: z.number().int().min(0),
}) satisfies z.ZodType<HitPoints>;

export const deathSavesSchema = z.object({
  successes: z.number().int().min(0).max(3),
  failures: z.number().int().min(0).max(3),
}) satisfies z.ZodType<DeathSaves>;

export const activeConditionSchema = z.object({
  name: z.enum(CONDITIONS),
  level: z.number().int().min(1).max(6).optional(),
  source: z.string().optional(),
}) satisfies z.ZodType<ActiveCondition>;

export const initiativeEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  initiative: z.number().int(),
  dexTiebreaker: z.number().int(),
  isPlayerCharacter: z.boolean(),
  characterId: z.string().uuid().optional(),
  hitPoints: hitPointsSchema,
  armorClass: z.number().int(),
  conditions: z.array(activeConditionSchema),
  hasReaction: z.boolean(),
}) satisfies z.ZodType<InitiativeEntry>;

export const combatStateSchema = z.object({
  round: z.number().int().min(0),
  activeIndex: z.number().int().min(0),
  order: z.array(initiativeEntrySchema),
}) satisfies z.ZodType<CombatState>;
