import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  pgEnum,
  jsonb,
  index,
  unique,
} from "drizzle-orm/pg-core";
import {
  timestamps,
  createdAt,
  source,
  contentStatus,
  creatureSize,
} from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";
import { classes, spells, monsterTemplates } from "./srd";
import type {
  AbilityScores,
  SavingThrows,
} from "@/lib/types/ability-scores";
import type { SkillProficiencies } from "@/lib/types/skills";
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
import type { DeathSaves } from "@/lib/types/combat";

/**
 * Creature discriminator. PCs, NPCs, and campaign monster instances share this
 * table. Generic SRD monster stat blocks live in `monster_templates`; a
 * monster_instance is a DM-crafted campaign creature, optionally seeded from a
 * template via `sourceTemplateId`.
 */
export const characterType = pgEnum("character_type", [
  "pc",
  "npc",
  "monster_instance",
]);

/**
 * Lifecycle of a creature, tracked for all character types (a slain monster
 * instance is retained as `dead`, not deleted). `dead → active` is allowed for
 * revival. Independent of the `status` visibility flag.
 */
export const characterLifecycle = pgEnum("character_lifecycle", [
  "active",
  "dead",
  "retired",
]);

/**
 * The unified creature table: PCs, NPCs, and monster instances are all rows
 * here. The universal stat block (HP, AC, speed, level, CR) lives in real
 * columns for fast querying; system-specific data lives in typed JSONB columns
 * validated at the application boundary. See docs/data-model.md.
 */
export const characters = pgTable(
  "characters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    /** Author; null for seed data. */
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    /** Player who controls this PC; null for NPCs and monsters. */
    ownedBy: uuid("owned_by").references(() => users.id, {
      onDelete: "set null",
    }),
    /** Provenance: the SRD template a monster_instance was seeded from, if any.
     * Copy-on-spawn — the instance owns its stats and never re-reads this. */
    sourceTemplateId: uuid("source_template_id").references(
      () => monsterTemplates.id,
      { onDelete: "set null" },
    ),
    name: text("name").notNull(),
    type: characterType("type").notNull().default("npc"),
    source: source("source").notNull().default("homebrew"),
    /** Lifecycle (active/dead/retired). */
    lifecycle: characterLifecycle("lifecycle").notNull().default("active"),
    /** Visibility: `draft` hides the character until `published`. */
    status: contentStatus("status").notNull().default("published"),

    // Universal stat block (columns)
    /** Total character level; CR is stored separately for monsters. */
    level: integer("level").notNull().default(1),
    challengeRating: numeric("challenge_rating"),
    hpMax: integer("hp_max").notNull().default(1),
    hpCurrent: integer("hp_current").notNull().default(1),
    hpTemp: integer("hp_temp").notNull().default(0),
    armorClass: integer("armor_class").notNull().default(10),
    /** Base walking speed in feet. */
    speed: integer("speed").notNull().default(30),
    size: creatureSize("size").notNull().default("medium"),
    alignment: text("alignment"),

    // System-specific (JSONB)
    abilityScores: jsonb("ability_scores").$type<AbilityScores>().notNull(),
    savingThrows: jsonb("saving_throws").$type<SavingThrows>().notNull(),
    skills: jsonb("skills").$type<SkillProficiencies>().notNull(),
    senses: jsonb("senses").$type<Senses>().notNull(),
    featuresTraits: jsonb("features_traits")
      .$type<FeatureTrait[]>()
      .notNull()
      .default([]),
    actions: jsonb("actions").$type<Action[]>().notNull().default([]),
    legendaryActions: jsonb("legendary_actions").$type<LegendaryAction[]>(),
    lairActions: jsonb("lair_actions").$type<LairAction[]>(),
    spellSlots: jsonb("spell_slots").$type<SpellSlots>(),
    currency: jsonb("currency").$type<Currency>().notNull(),
    deathSaves: jsonb("death_saves").$type<DeathSaves>(),
    proficiencies: jsonb("proficiencies").$type<Proficiencies>().notNull(),
    personality: jsonb("personality").$type<Personality>(),

    // Metadata
    /** Appearance, backstory, DM notes. */
    description: text("description"),
    portraitUrl: text("portrait_url"),
    /** Soft-delete marker; characters are never hard-deleted (history is kept). */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("characters_campaign_id_idx").on(t.campaignId),
    index("characters_type_idx").on(t.type),
    index("characters_source_idx").on(t.source),
  ],
);

/**
 * Multiclass join: one row per class a character has levels in. A level 5
 * Fighter / 3 Wizard has two rows; `characters.level` is their sum. A character
 * never holds the same class twice.
 */
export const characterClasses = pgTable(
  "character_classes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    /** Chosen subclass name, if any. */
    subclass: text("subclass"),
    level: integer("level").notNull().default(1),
    ...createdAt,
  },
  (t) => [
    index("character_classes_character_id_idx").on(t.characterId),
    unique("character_classes_character_class_uq").on(
      t.characterId,
      t.classId,
    ),
  ],
);

/**
 * Spells known/prepared by a character, referencing the SRD spell list. A
 * character never holds the same spell twice.
 */
export const characterSpells = pgTable(
  "character_spells",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    spellId: uuid("spell_id")
      .notNull()
      .references(() => spells.id, { onDelete: "restrict" }),
    prepared: boolean("prepared").notNull().default(false),
    /** Where the spell comes from: class · racial · feat · item. */
    source: text("source").notNull().default("class"),
    ...createdAt,
  },
  (t) => [
    index("character_spells_character_id_idx").on(t.characterId),
    unique("character_spells_character_spell_uq").on(t.characterId, t.spellId),
  ],
);
