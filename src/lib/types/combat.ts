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

/**
 * Death-save tracker. JSONB shape for `characters.death_saves` (PCs only).
 */
export interface DeathSaves {
  successes: number;
  failures: number;
}

/**
 * A condition applied to an encounter participant, with an optional expiry
 * marker. JSONB element for `encounter_participants.conditions`, e.g.
 * `{ name: "stunned", expiresAt: "end_of_next_turn" }`.
 */
export interface ParticipantCondition {
  name: ConditionName;
  /** Free-form expiry marker, e.g. "end_of_next_turn" or a round number. */
  expiresAt?: string;
  /** Exhaustion uses levels 1–6; other conditions ignore this. */
  level?: number;
}

/**
 * Per-turn action economy for a combatant. JSONB shape for
 * `encounter_participants.turn_resources`.
 */
export interface TurnResources {
  action: boolean;
  bonusAction: boolean;
  reaction: boolean;
}
