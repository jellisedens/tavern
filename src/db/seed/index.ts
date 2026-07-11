/**
 * SRD seed entry point (Phase 0).
 *
 * Populates the global SRD reference tables (spells, classes, conditions,
 * damage types, base items) from SRD 5.1 (CC-BY-4.0) / 5.2 data. Only SRD
 * content may be seeded here — no copyrighted material.
 *
 * Run with: `npx tsx src/db/seed/index.ts`
 *
 * TODO: load SRD source data (JSON) and upsert into the reference tables.
 */
import { db } from "@/db/client";
import { conditions } from "@/db/schema";
import { CONDITIONS } from "@/lib/types/combat";

async function seed() {
  // Minimal example: seed condition names. Descriptions come from SRD source data.
  await db
    .insert(conditions)
    .values(
      CONDITIONS.map((name) => ({
        slug: name,
        name: name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        description: "TODO: SRD description",
      })),
    )
    .onConflictDoNothing({ target: conditions.slug });

  console.log("Seed complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
