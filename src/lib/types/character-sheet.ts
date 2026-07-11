import type { AbilityScores } from "./ability-scores";
import type { SkillProficiencies } from "./skills";
import type { HitPoints, DeathSaves, ActiveCondition } from "./combat";

/**
 * The full JSONB shape stored on a character row. This is the deterministic,
 * engine-owned state — never written directly from LLM output.
 */
export interface CharacterSheet {
  abilityScores: AbilityScores;
  proficiencyBonus: number;
  skills: SkillProficiencies;
  savingThrowProficiencies: {
    str: boolean;
    dex: boolean;
    con: boolean;
    int: boolean;
    wis: boolean;
    cha: boolean;
  };
  hitPoints: HitPoints;
  hitDice: {
    /** e.g. "d8" */
    die: string;
    total: number;
    remaining: number;
  };
  armorClass: number;
  initiativeBonus: number;
  speed: {
    walk: number;
    fly?: number;
    swim?: number;
    climb?: number;
    burrow?: number;
  };
  deathSaves: DeathSaves;
  conditions: ActiveCondition[];
  /** Passive senses. */
  passivePerception: number;
  /** Free-form proficiencies (languages, tools, armor, weapons). */
  otherProficiencies: string[];
}
