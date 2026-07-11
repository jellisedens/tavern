import type { Ability } from "./ability-scores";

/**
 * The eighteen SRD skills.
 */
export const SKILLS = [
  "acrobatics",
  "animal_handling",
  "arcana",
  "athletics",
  "deception",
  "history",
  "insight",
  "intimidation",
  "investigation",
  "medicine",
  "nature",
  "perception",
  "performance",
  "persuasion",
  "religion",
  "sleight_of_hand",
  "stealth",
  "survival",
] as const;

export type Skill = (typeof SKILLS)[number];

/** Which ability governs each skill (SRD). */
export const SKILL_ABILITY: Record<Skill, Ability> = {
  acrobatics: "dex",
  animal_handling: "wis",
  arcana: "int",
  athletics: "str",
  deception: "cha",
  history: "int",
  insight: "wis",
  intimidation: "cha",
  investigation: "int",
  medicine: "wis",
  nature: "int",
  perception: "wis",
  performance: "cha",
  persuasion: "cha",
  religion: "int",
  sleight_of_hand: "dex",
  stealth: "dex",
  survival: "wis",
};

export interface SkillProficiency {
  proficient: boolean;
  /** Doubles the proficiency bonus. */
  expertise: boolean;
}

export type SkillProficiencies = Record<Skill, SkillProficiency>;
