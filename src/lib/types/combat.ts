/**
 * The fifteen SRD conditions.
 */
export const CONDITIONS = [
  "blinded",
  "charmed",
  "deafened",
  "exhaustion",
  "frightened",
  "grappled",
  "incapacitated",
  "invisible",
  "paralyzed",
  "petrified",
  "poisoned",
  "prone",
  "restrained",
  "stunned",
  "unconscious",
] as const;

export type ConditionName = (typeof CONDITIONS)[number];

export interface HitPoints {
  current: number;
  max: number;
  /** Temporary hit points; not restored by healing. */
  temp: number;
}

export interface DeathSaves {
  successes: number;
  failures: number;
}

export interface ActiveCondition {
  name: ConditionName;
  /** Exhaustion uses levels 1–6; other conditions ignore this. */
  level?: number;
  /** Free-text source, e.g. "Hold Person" or the granting creature id. */
  source?: string;
}

/**
 * A single row in the initiative order for an encounter.
 */
export interface InitiativeEntry {
  /** Stable id for this combatant within the encounter. */
  id: string;
  name: string;
  initiative: number;
  /** Dexterity used to break initiative ties. */
  dexTiebreaker: number;
  isPlayerCharacter: boolean;
  /** Optional link to a character row when this is a PC. */
  characterId?: string;
  hitPoints: HitPoints;
  armorClass: number;
  conditions: ActiveCondition[];
  hasReaction: boolean;
}

export interface CombatState {
  round: number;
  /** Index into the initiative order whose turn it is. */
  activeIndex: number;
  order: InitiativeEntry[];
}
