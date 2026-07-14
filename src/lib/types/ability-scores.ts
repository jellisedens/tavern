/**
 * The six D&D ability scores (SRD).
 */
export const ABILITIES = ["str", "dex", "con", "int", "wis", "cha"] as const;

export type Ability = (typeof ABILITIES)[number];

/**
 * Raw ability scores for a creature (typically 1–30). JSONB shape for
 * `characters.ability_scores`.
 */
export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

/**
 * Saving-throw proficiencies keyed by ability. JSONB shape for
 * `characters.saving_throws`, e.g. `{ str: { proficient: true }, ... }`.
 */
export type SavingThrows = Record<Ability, { proficient: boolean }>;

/** Standard 5e ability modifier: floor((score - 10) / 2). */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export const ABILITY_LABELS: Record<Ability, string> = {
  str: "Strength",
  dex: "Dexterity",
  con: "Constitution",
  int: "Intelligence",
  wis: "Wisdom",
  cha: "Charisma",
};
