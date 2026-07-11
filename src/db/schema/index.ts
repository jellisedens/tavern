/**
 * Single entry point for the Drizzle schema. `drizzle.config.ts` points here so
 * every table across the domain files is picked up for migrations.
 */
export * from "./_shared";
export * from "./users";
export * from "./campaigns";
export * from "./characters";
export * from "./sessions";
export * from "./encounters";
export * from "./world-building";
export * from "./notes";
export * from "./srd";
export * from "./items";
export * from "./ai";
