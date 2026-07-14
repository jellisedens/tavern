import { z } from "zod";
import type {
  Senses,
  FeatureTrait,
  Action,
  LegendaryAction,
  LairAction,
  SpellSlots,
  Currency,
  Proficiencies,
  Personality,
} from "@/lib/types/character";

export const sensesSchema = z.object({
  passivePerception: z.number().int(),
  darkvision: z.number().int().optional(),
  blindsight: z.number().int().optional(),
  tremorsense: z.number().int().optional(),
  truesight: z.number().int().optional(),
}) satisfies z.ZodType<Senses>;

export const featureTraitSchema = z.object({
  name: z.string(),
  description: z.string(),
  source: z.string(),
  uses: z
    .union([
      z.object({ current: z.number().int(), max: z.number().int() }),
      z.string(),
    ])
    .optional(),
}) satisfies z.ZodType<FeatureTrait>;

export const actionSchema = z.object({
  name: z.string(),
  description: z.string(),
  attackBonus: z.number().int().optional(),
  damage: z.string().optional(),
}) satisfies z.ZodType<Action>;

export const legendaryActionSchema = actionSchema.extend({
  cost: z.number().int().optional(),
}) satisfies z.ZodType<LegendaryAction>;

export const lairActionSchema = actionSchema satisfies z.ZodType<LairAction>;

export const spellSlotsSchema = z.record(
  z.string(),
  z.object({ current: z.number().int().min(0), max: z.number().int().min(0) }),
) satisfies z.ZodType<SpellSlots>;

export const currencySchema = z.object({
  cp: z.number().int().min(0),
  sp: z.number().int().min(0),
  ep: z.number().int().min(0),
  gp: z.number().int().min(0),
  pp: z.number().int().min(0),
}) satisfies z.ZodType<Currency>;

export const proficienciesSchema = z.object({
  weapons: z.array(z.string()),
  armor: z.array(z.string()),
  tools: z.array(z.string()),
  languages: z.array(z.string()),
}) satisfies z.ZodType<Proficiencies>;

export const personalitySchema = z.object({
  traits: z.string().optional(),
  ideals: z.string().optional(),
  bonds: z.string().optional(),
  flaws: z.string().optional(),
}) satisfies z.ZodType<Personality>;
