/**
 * Words on the public front page. Taken from lolohauling.com in December 2026.
 * Reviews are exact quotes from that site; "…" marks a cut.
 */
export const site = {
  email: "info@lolohauling.com",
  description: "Junk removal across Dallas–Fort Worth. Send photos of what needs to go and get a free quote.",
  hours: [
    { days: "Monday to Friday", time: "7 AM to 8 PM" },
    { days: "Saturday and Sunday", time: "7 AM to 7 PM" },
  ],
  googleReviews: "https://share.google/E8FohH07OVbpXpiNL",
  /** Same view before and after, from the company's own site. */
  jobs: [
    { name: "Garage", photo: "garage" },
    { name: "Hot tub", photo: "hottub" },
    { name: "Old shed", photo: "shed" },
    { name: "Theater seats", photo: "seats" },
    { name: "Curbside mattresses", photo: "curb" },
  ],
  /** Paths on the company's existing site, so its search rankings are kept. */
  services: [
    { name: "Furniture", path: "/furniture-removal/", photo: "furniture", alt: "Crew member tipping a tall wooden cabinet across a lawn" },
    { name: "Fridges and appliances", path: "/appliance-removal/", photo: "fridge", alt: "Crew member loading a steel fridge onto the trailer" },
    { name: "Mattresses", path: "/mattress-removal/", photo: "mattress", alt: "Crew member lifting a mattress into the trailer" },
    { name: "Pianos", path: "/piano-removal/", photo: "piano", alt: "Crew member moving an upright piano" },
    { name: "Hot tubs", path: "/hot-tub-removal/", photo: "hottub", alt: "Crew member beside a hot tub cut into pieces" },
    { name: "Yard waste", path: "/yard-waste-removal/", photo: "yard", alt: "Crew member wheeling branches up the trailer ramp" },
    { name: "Sheds and light demolition", path: "/shed-demolition/", photo: "demo", alt: "Crew member taking down the inside of a shed" },
    { name: "Offices", path: "/commercial-junk-removal/", photo: "office", alt: "Crew member taking apart a conference table" },
  ],
  moreServices: [
    ["garage", "/garage-cleanout/"],
    ["house", "/house-cleanout/"],
    ["estate", "/estate-cleanout/"],
    ["storage unit", "/storage-unit-cleanout/"],
    ["rental property", "/property-management-junk-removal/"],
  ],
  allServices: "/junk-removal-services/",
  notAccepted: "Paint, oils, gasoline, chemicals, asbestos, biohazards and other hazardous materials. Not sure about something? Call first.",
  steps: [
    ["Show us", "Send a few photos and tell us about stairs or tight access."],
    ["Get your price", "We review the details and give you a free quote before any work begins."],
    ["We clear it", "We lift, load, haul and clean up. You don't carry a thing."],
  ],
  leadReview: {
    text: "I'm a realtor. Anthony saved A deal for me when the seller left almost 3 trailers full of junk in his attic and yard. Not only did he answer the phone when I called last night he was personable, affordable, and did exactly what he said he was going to do!",
    name: "Anne W.",
  },
  reviews: [
    { text: "They were very professional Anthony always texted before they came to let us know when they would be at our home and they were always on time.", name: "Keith R." },
    { text: "They took the stress off of wondering where I would go to dump everything. They move quick & are very professional.", name: "Antonio M." },
    { text: "Anthony responded quickly with a price, arrived on time, and even swept the area before leaving. Excellent service!", name: "Aric B." },
  ],
  /** City pages that exist on the company's site. Other cities show as plain text. */
  cityPages: {
    Dallas: "/junk-removal-dallas-tx/",
    Garland: "/junk-removal-garland/",
    Mesquite: "/junk-removal-mesquite/",
    Lancaster: "/junk-removal-lancaster-tx/",
  } as Record<string, string>,
  cities: ["Dallas", "Fort Worth", "Garland", "Richardson", "Mesquite", "Addison", "Irving", "Plano", "Denton", "Lewisville", "Lancaster", "DeSoto", "Cedar Hill", "Waxahachie", "Midlothian"],
  faqs: [
    ["How much does it cost?", "It depends on how much there is, the type and weight of the items, access and labor. Send photos for a free quote. We review the details before work begins."],
    ["Can you come today?", "Same-day or next-day appointments may be available, depending on the schedule, job size, location and access. Call or text to check."],
    ["Do you take fridges and washers?", "Yes. Please empty the appliance and have any water, gas or electrical connection safely disconnected before we arrive."],
    ["Do you work with businesses and landlords?", "Yes. We review requests for offices, shops, landlords and property managers. Tell us about loading zones and building rules."],
    ["Can you clear a whole property?", "Yes. We help with garage, estate, rental and other cleanouts. Before we come, mark what should stay."],
  ],
};
