/**
 * Typed JSONB shapes for the system-specific character columns. Universal stat
 * block fields (HP, AC, speed, level, CR) are real columns on `characters`;
 * these interfaces cover the JSONB groups.
 */

/** JSONB shape for `characters.senses`. */
export interface Senses {
  passivePerception: number;
  darkvision?: number;
  blindsight?: number;
  tremorsense?: number;
  truesight?: number;
}

/** Element of `characters.features_traits`. */
export interface FeatureTrait {
  name: string;
  description: string;
  /** Where it comes from, e.g. "class", "race", "feat". */
  source: string;
  /** Optional limited-use tracker, e.g. "3/day" or { current, max }. */
  uses?: { current: number; max: number } | string;
}

/** Element of `characters.actions`. */
export interface Action {
  name: string;
  description: string;
  attackBonus?: number;
  /** Damage expression, e.g. "2d6+3 slashing". */
  damage?: string;
}

/** Element of `characters.legendary_actions`. */
export interface LegendaryAction extends Action {
  /** Legendary action cost (default 1). */
  cost?: number;
}

/** Element of `characters.lair_actions`. */
export type LairAction = Action;

/**
 * Spell slots per level. JSONB shape for `characters.spell_slots`, keyed by
 * spell level ("1".."9"), each with current/max remaining.
 */
export type SpellSlots = Record<string, { current: number; max: number }>;

/** JSONB shape for `characters.currency`. */
export interface Currency {
  cp: number;
  sp: number;
  ep: number;
  gp: number;
  pp: number;
}

/** JSONB shape for `characters.proficiencies`. */
export interface Proficiencies {
  weapons: string[];
  armor: string[];
  tools: string[];
  languages: string[];
}

/** JSONB shape for `characters.personality` (PCs/NPCs). */
export interface Personality {
  traits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
}
