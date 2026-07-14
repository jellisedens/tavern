import { z } from "zod";
import { CONDITIONS } from "@/lib/types/combat";
import type {
  DeathSaves,
  ParticipantCondition,
  TurnResources,
} from "@/lib/types/combat";

export const deathSavesSchema = z.object({
  successes: z.number().int().min(0).max(3),
  failures: z.number().int().min(0).max(3),
}) satisfies z.ZodType<DeathSaves>;

export const participantConditionSchema = z.object({
  name: z.enum(CONDITIONS),
  expiresAt: z.string().optional(),
  level: z.number().int().min(1).max(6).optional(),
}) satisfies z.ZodType<ParticipantCondition>;

export const turnResourcesSchema = z.object({
  action: z.boolean(),
  bonusAction: z.boolean(),
  reaction: z.boolean(),
}) satisfies z.ZodType<TurnResources>;
