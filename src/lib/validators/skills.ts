import { z } from "zod";
import { SKILLS } from "@/lib/types/skills";
import type { SkillProficiencies } from "@/lib/types/skills";

const skillProficiency = z.object({
  proficient: z.boolean(),
  expertise: z.boolean(),
});

export const skillProficienciesSchema = z.object(
  Object.fromEntries(SKILLS.map((s) => [s, skillProficiency])),
) as unknown as z.ZodType<SkillProficiencies>;
