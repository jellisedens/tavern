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
import { createdAt } from "./_shared";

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
    components: text("components").notNull(),
    duration: text("duration").notNull(),
    concentration: boolean("concentration").notNull().default(false),
    ritual: boolean("ritual").notNull().default(false),
    description: text("description").notNull(),
    higherLevels: text("higher_levels"),
    ...createdAt,
  },
  (t) => [index("spells_level_idx").on(t.level)],
);

export const characterClasses = pgTable("character_classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  hitDie: text("hit_die").notNull(), // e.g. "d10"
  /** Ability slugs the class is proficient in for saving throws. */
  savingThrows: jsonb("saving_throws").$type<string[]>().notNull().default([]),
  primaryAbility: text("primary_ability"),
  description: text("description"),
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
