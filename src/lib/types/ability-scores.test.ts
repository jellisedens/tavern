import { describe, it, expect } from "vitest";
import { abilityModifier } from "./ability-scores";

describe("abilityModifier", () => {
  it("computes standard 5e modifiers", () => {
    expect(abilityModifier(10)).toBe(0);
    expect(abilityModifier(11)).toBe(0);
    expect(abilityModifier(12)).toBe(1);
    expect(abilityModifier(8)).toBe(-1);
    expect(abilityModifier(20)).toBe(5);
    expect(abilityModifier(1)).toBe(-5);
  });
});
