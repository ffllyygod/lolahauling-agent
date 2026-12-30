import { z } from "zod";

export const CONDITIONS = ["good", "worn", "broken", "unknown"] as const;
export const HEAVY_TYPES = ["none", "piano", "hot_tub", "refrigerant", "very_heavy"] as const;

export type Condition = (typeof CONDITIONS)[number];

export const itemSchema = z.object({
  name: z.string().describe("Short plain name, e.g. 'front-load washer'"),
  quantity: z.number().describe("How many of this item, at least 1"),
  condition: z
    .enum(CONDITIONS)
    .describe("good = usable and clean; worn = usable with visible wear; broken = damaged or not usable; unknown = cannot tell"),
  heavyType: z
    .enum(HEAVY_TYPES)
    .describe("refrigerant = fridge, freezer or air conditioner; very_heavy = over about 300 lb, e.g. safe, slate pool table, machinery; none = everything else, including sofas, washers and treadmills"),
  resaleUsd: z
    .number()
    .describe("Realistic local second-hand price in USD for ONE of these IF it were in good condition. 0 if nobody would buy it"),
});

export const analysisSchema = z.object({
  summary: z.string().describe("Job title for the crew, at most 10 words, e.g. 'Full garage cleanout with two sofas'"),
  items: z.array(itemSchema),
  truckFraction: z.number().describe("Share of a 15 cubic yard junk truck this fills. 0.1 = one small item, 1 = full, 2 = two trucks"),
  accessProblems: z.array(z.string()).describe("Short labels for what makes carrying items to the truck slower, e.g. '3rd floor, no elevator'. Usually empty"),
  urgency: z.enum(["today_or_tomorrow", "this_week", "flexible", "unknown"]),
  prohibitedItems: z.array(z.string()).describe("Short labels for paint, oil, gasoline, chemicals, asbestos, biohazards or other hazardous material"),
  confidence: z.enum(["high", "medium", "low"]).describe("low if photos are unreadable, unrelated, or the job is unclear"),
});

export type Analysis = z.infer<typeof analysisSchema>;
