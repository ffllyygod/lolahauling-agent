import type { Prices } from "../config/company";
import type { Analysis, Condition } from "./types";

/**
 * TODO(Ayush): your call. How much of an item's good-condition resale price
 * should count, per condition? 1 = full price, 0 = nothing.
 *
 * "unknown" matters most: photos are often blurry. High = chase more maybes,
 * low = trust only what is clearly visible. The numbers below are stand-ins.
 */
export const CONDITION_MULTIPLIER: Record<Condition, number> = {
  good: 1,
  worn: 0.5,
  broken: 0,
  unknown: 0.3,
};

/** Model output is a guess, so keep every number inside a sane range. */
const clamp = (n: number, min: number, max: number) => (Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min);

export type Score = {
  /** Includes heavyFee. */
  fee: number;
  heavyFee: number;
  resale: number;
  cost: number;
  worth: number;
  /** Items valuable enough that the customer should be told before removal. */
  tellCustomer: string[];
};

export function scoreJob(a: Analysis, p: Prices): Score {
  const trucks = clamp(a.truckFraction, 0, 10);
  let resale = 0;
  let heavyFee = 0;
  let heavyCost = 0;
  const tellCustomer: string[] = [];
  for (const item of a.items) {
    const price = clamp(item.resaleUsd, 0, 20_000);
    const quantity = clamp(Math.floor(item.quantity), 0, 100);
    const multiplier = CONDITION_MULTIPLIER[item.condition];
    // Enquiries saved before heavyType existed do not have it.
    const heavy = item.heavyType && item.heavyType !== "none" ? p.heavyItems[item.heavyType] : null;
    heavyFee += (heavy?.fee ?? 0) * quantity;
    heavyCost += (heavy?.cost ?? 0) * quantity;
    resale += price * quantity * multiplier;
    // Uses the undiscounted price: a possible antique deserves a mention even when we are unsure.
    if (quantity > 0 && item.condition !== "broken" && price >= p.tellCustomerAbove) tellCustomer.push(item.name);
  }
  resale = Math.round(resale);

  const fee = Math.round(Math.max(p.minimumFee, trucks * p.fullTruckFee) + heavyFee);
  const cost = Math.round(
    p.visitCost + heavyCost + trucks * (p.fullTruckDumpCost + p.fullTruckLabourCost) + Math.min(a.accessProblems.length, 6) * p.accessProblemCost,
  );

  return { fee, heavyFee, resale, cost, worth: fee + resale - cost, tellCustomer };
}

type Rankable = { analysis: Analysis | null; createdAt: Date };

/** Splits enquiries into a ranked list and a "needs a look" list. Nothing is ever dropped. */
export function rank<T extends Rankable>(rows: T[], p: Prices) {
  const ranked: (T & { analysis: Analysis; score: Score })[] = [];
  const needsLook: T[] = [];
  for (const row of rows) {
    if (!row.analysis || row.analysis.confidence === "low") needsLook.push(row);
    else ranked.push({ ...row, analysis: row.analysis, score: scoreJob(row.analysis, p) });
  }
  const oldestFirst = (a: Rankable, b: Rankable) => a.createdAt.getTime() - b.createdAt.getTime();
  ranked.sort((a, b) => b.score.worth - a.score.worth || oldestFirst(a, b));
  needsLook.sort(oldestFirst);
  return { ranked, needsLook };
}
