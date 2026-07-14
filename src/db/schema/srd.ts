import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createdAt, source } from "./_shared";
import type { ClassData } from "@/lib/types/srd";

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
