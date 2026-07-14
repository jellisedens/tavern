import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createdAt, source, creatureSize } from "./_shared";
import type { ClassData } from "@/lib/types/srd";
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
} from "@/lib/types/character";

/**
 * SRD 5.1/5.2 reference content. These tables are global (not campaign-scoped)
 * and populated by the seed scripts in src/db/seed. Content is SRD-only.
 */

export const magicSchool = pgEnum("magic_school", [
  "abjuration",
  "conjuration",
  "divination",
  "enchantment",
  "evocation",
  "illusion",
  "necromancy",
  "transmutation",
]);

export const spells = pgTable(
  "spells",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    level: integer("level").notNull(), // 0 = cantrip
    school: magicSchool("school").notNull(),
    castingTime: text("casting_time").notNull(),
    range: text("range").notNull(),
    /** Component tags, e.g. ['V', 'S', 'M']. */
    components: text("components").array().notNull().default([]),
    /** Material component description, when components include 'M'. */
    material: text("material"),
    duration: text("duration").notNull(),
    concentration: boolean("concentration").notNull().default(false),
    ritual: boolean("ritual").notNull().default(false),
    description: text("description").notNull(),
    higherLevels: text("higher_levels"),
    /** Class slugs that can learn this spell, e.g. ['wizard', 'sorcerer']. */
    spellClasses: text("spell_classes").array().notNull().default([]),
    source: source("source").notNull().default("srd"),
    ...createdAt,
  },
  (t) => [index("spells_level_idx").on(t.level)],
);

/**
 * Class reference data. `data` carries the full 5e-bits payload (features by
 * level, proficiencies, subclasses); the multiclass join is `character_classes`.
 */
export const classes = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  hitDie: integer("hit_die").notNull(), // e.g. 8 for d8
  source: source("source").notNull().default("srd"),
  data: jsonb("data").$type<ClassData>(),
  ...createdAt,
});

export const conditions = pgTable("conditions", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  ...createdAt,
});

export const damageTypes = pgTable("damage_types", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  ...createdAt,
});

export const equipmentProperties = pgTable("equipment_properties", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  ...createdAt,
});

/**
 * SRD monster reference stat blocks (global, read-only). A DM crafts a campaign
 * monster by spawning a `characters` row of type `monster_instance` seeded from
 * one of these; the instance is then the source of truth (copy-on-spawn — edits
 * here never propagate). Homebrew/custom monsters are instances, not templates,
 * so this table is SRD-only: `slug` is always present and unique.
 */
export const monsterTemplates = pgTable("monster_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  size: creatureSize("size").notNull().default("medium"),
  alignment: text("alignment"),
  challengeRating: numeric("challenge_rating"),
  hpMax: integer("hp_max").notNull().default(1),
  armorClass: integer("armor_class").notNull().default(10),
  /** Base walking speed in feet. */
  speed: integer("speed").notNull().default(30),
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
  source: source("source").notNull().default("srd"),
  ...createdAt,
});
