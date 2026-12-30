import { describe, expect, it } from "vitest";
import { company } from "../config/company";
import { rank, scoreJob } from "../lib/score";
import type { Analysis } from "../lib/types";

const job = (over: Partial<Analysis> = {}): Analysis => ({
  summary: "",
  items: [],
  truckFraction: 0.1,
  accessProblems: [],
  urgency: "unknown",
  prohibitedItems: [],
  confidence: "high",
  ...over,
});
const item = (resaleUsd: number, condition: "good" | "worn" | "broken" | "unknown" = "good", quantity = 1) => ({
  name: "thing",
  quantity,
  condition,
  resaleUsd,
  heavyType: "none" as Analysis["items"][number]["heavyType"],
});
const p = company.prices;

describe("scoreJob", () => {
  it("adds up: worth = fee + resale - cost", () => {
    const s = scoreJob(job({ truckFraction: 1, items: [item(100)] }), p);
    expect(s.fee).toBe(p.fullTruckFee);
    expect(s.resale).toBe(100);
    expect(s.cost).toBe(p.visitCost + p.fullTruckDumpCost + p.fullTruckLabourCost);
    expect(s.worth).toBe(s.fee + s.resale - s.cost);
  });

  it("never charges less than the minimum fee", () => {
    expect(scoreJob(job({ truckFraction: 0.01 }), p).fee).toBe(p.minimumFee);
  });

  it("does not let a resaleable sofa beat a full garage cleanout", () => {
    const sofa = scoreJob(job({ truckFraction: 0.2, items: [item(75)] }), p);
    const garage = scoreJob(job({ truckFraction: 1 }), p);
    expect(garage.worth).toBeGreaterThan(sofa.worth);
  });

  it("lets a rare, valuable item push a small job above a full cleanout", () => {
    const antique = scoreJob(job({ truckFraction: 0.1, items: [item(1500)] }), p);
    const garage = scoreJob(job({ truckFraction: 1 }), p);
    expect(antique.worth).toBeGreaterThan(garage.worth);
  });

  it("values better condition higher and broken items at nothing", () => {
    const resale = (c: "good" | "worn" | "broken" | "unknown") => scoreJob(job({ items: [item(100, c)] }), p).resale;
    expect(resale("good")).toBe(100);
    expect(resale("worn")).toBeLessThan(resale("good"));
    expect(resale("worn")).toBeGreaterThan(resale("broken"));
    expect(resale("unknown")).toBeLessThan(resale("good"));
    expect(resale("broken")).toBe(0);
  });

  it("multiplies by quantity", () => {
    expect(scoreJob(job({ items: [item(50, "good", 4)] }), p).resale).toBe(200);
  });

  it("lowers the worth for each access problem", () => {
    const easy = scoreJob(job({ truckFraction: 1 }), p);
    const hard = scoreJob(job({ truckFraction: 1, accessProblems: ["stairs", "long carry"] }), p);
    expect(easy.worth - hard.worth).toBe(2 * p.accessProblemCost);
  });

  it("flags one item worth telling the customer about, but not many cheap ones", () => {
    expect(scoreJob(job({ items: [item(p.tellCustomerAbove)] }), p).tellCustomer).toEqual(["thing"]);
    expect(scoreJob(job({ items: [item(60, "good", 10)] }), p).tellCustomer).toEqual([]);
  });

  it("flags a possibly valuable item even when its condition is unknown", () => {
    expect(scoreJob(job({ items: [item(900, "unknown")] }), p).tellCustomer).toEqual(["thing"]);
  });

  it("adds a fee and a crew cost for each heavy item, whatever its condition", () => {
    const plain = scoreJob(job({ items: [item(0, "broken", 3)] }), p);
    const fridges = scoreJob(job({ items: [{ ...item(0, "broken", 3), heavyType: "refrigerant" }] }), p);
    const extra = p.heavyItems.refrigerant;
    expect(fridges.heavyFee).toBe(3 * extra.fee);
    expect(fridges.fee - plain.fee).toBe(3 * extra.fee);
    expect(fridges.cost - plain.cost).toBe(3 * extra.cost);
  });

  it("prices one upright piano at $200 or more, in line with Dallas haulers", () => {
    expect(scoreJob(job({ truckFraction: 0.2, items: [{ ...item(0), heavyType: "piano" }] }), p).fee).toBeGreaterThanOrEqual(200);
  });

  it("still scores enquiries saved before heavy items existed", () => {
    const old = { ...item(50), heavyType: undefined } as unknown as Analysis["items"][number];
    expect(scoreJob(job({ items: [old] }), p)).toMatchObject({ heavyFee: 0, resale: 50 });
  });

  it("survives nonsense numbers from the model", () => {
    const s = scoreJob(job({ truckFraction: -5, items: [item(-100), item(NaN), item(50, "good", -2)] }), p);
    expect(Number.isFinite(s.worth)).toBe(true);
    expect(s.resale).toBeGreaterThanOrEqual(0);
    expect(scoreJob(job({ truckFraction: 9999 }), p).fee).toBeLessThanOrEqual(p.fullTruckFee * 10);
  });
});

describe("rank", () => {
  const row = (id: string, analysis: Analysis | null, createdAt = "2027-01-01T00:00:00Z") => ({ id, analysis, createdAt: new Date(createdAt) });

  it("puts the highest dollars first", () => {
    const { ranked } = rank([row("small", job()), row("big", job({ truckFraction: 1 }))], p);
    expect(ranked.map((r) => r.id)).toEqual(["big", "small"]);
  });

  it("breaks ties with the oldest enquiry first", () => {
    const { ranked } = rank([row("new", job(), "2027-01-02T00:00:00Z"), row("old", job())], p);
    expect(ranked.map((r) => r.id)).toEqual(["old", "new"]);
  });

  it("never drops an enquiry it could not analyse or is unsure about", () => {
    const { ranked, needsLook } = rank([row("failed", null), row("unsure", job({ confidence: "low" })), row("ok", job())], p);
    expect(ranked.map((r) => r.id)).toEqual(["ok"]);
    expect(needsLook.map((r) => r.id).sort()).toEqual(["failed", "unsure"]);
  });
});
