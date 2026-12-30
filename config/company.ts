/**
 * Everything that changes from one hauling company to the next lives here.
 *
 * PRICES ARE ESTIMATES, checked against public Dallas prices in December 2026.
 * They are not this company's real rates. Replace them before going live.
 */
export const company = {
  name: "Lolo Hauling",
  city: "Dallas–Fort Worth",
  phoneDisplay: "214-870-8053",
  phoneHref: "+12148708053",
  officialSite: "https://lolohauling.com",
  /** Shows the "unofficial demo" banner. Set to false only once they are a customer. */
  isDemo: true,
  pricesConfirmed: false,

  prices: {
    /** Our guess. No reliable Dallas figure found. */
    minimumFee: 100,
    /** Hauling fee for one full truckload; part loads scale from it. Angi's Dallas range is $620-825. */
    fullTruckFee: 700,
    /** Dump fees for one full truckload. McCommas Bluff: about $50 per ton with fees; assumes up to 1.5 tons. */
    fullTruckDumpCost: 75,
    /** Crew and fuel for any visit, however small. */
    visitCost: 40,
    /** Extra crew cost for loading one full truckload. */
    fullTruckLabourCost: 100,
    /** Extra crew cost for each access problem (stairs, long carry, tight space). */
    accessProblemCost: 25,
    /**
     * Added per item on top of truck space, with the extra crew cost. The split is our guess,
     * set so a piano totals $200+ and a hot tub $300+, as DFW haulers advertise.
     */
    heavyItems: {
      piano: { fee: 100, cost: 40 },
      hot_tub: { fee: 100, cost: 50 },
      /** Fridges, freezers and air conditioners: handling and disposal only. Lolo does not service refrigerant. */
      refrigerant: { fee: 25, cost: 15 },
      /** Safes, pool tables, machinery and similar. */
      very_heavy: { fee: 150, cost: 75 },
    },
    /** Items worth at least this are flagged so the customer is told first. */
    tellCustomerAbove: 200,
  },
};

export type Prices = typeof company.prices;
