export const event = {
  slug: "cuba-strikes/2026-12-28-us-bombs-havana-shipyard",
  title: "US bombs Havana shipyard after a year of pressuring Cuba to give in",
  dek: "President Trump says Cuba was building attack drones there, and Cuba says it is breaking off relations with the US.",
  name: "The US strike on a Havana shipyard",
  date: "2026-12-28",
  updated: "2026-12-30",
  kpis: [],
};

// Printed on the records the claims cite: casablanca-village, gdp-15.
export const n = {
  casablanca: "6,000",
  gdpFall: "15%",
};

// Claim ids by date: pressure on Cuba, then what was said about its weapons.
export const buildup = [
  { key: "Summer 2025", cells: [[], ["israel-briefing-2025"]] },
  { key: "January 2026", cells: [["maduro-captured", "oil-cut-venezuela", "oil-tariff-threat"], ["papers-no-drones-order"]] },
  { key: "February", cells: [["talks-february"], []] },
  { key: "Spring", cells: [["plans-spring"], ["warned-since-spring"]] },
  { key: "April", cells: [[], ["papers-no-drones-april"]] },
  { key: "May", cells: [["oil-sanctions-may"], ["axios-may-drones", "rubio-may-declined"]] },
  { key: "July", cells: [[], ["july-report-drones"]] },
  { key: "Weeks before the strike", cells: [["trump-impatient"], ["wsj-memos"]] },
  { key: "Dec. 22", cells: [[], ["trump-dec22-nobody-sure"]] },
  { key: "Dec. 24", cells: [[], ["trump-dec24-not-known"]] },
  { key: "Dec. 27", cells: [[], ["trump-dec27-they-have"]] },
  { key: "Dec. 28", cells: [["strike-0157"], ["trump-proof-two-months"]] },
];

// Claim ids by question: the US account, Cuba's account, what has been shown.
export const sides = [
  { key: "The yard", cells: [["trump-says-site"], ["diaz-canel-kitchen"], ["yard-military-role", "hulls-at-site", "torpedo-located"]] },
  { key: "The weapons", cells: [["strike-aim-missiles"], ["cuba-denies"], ["photo-reviews-no-missile"]] },
  { key: "The threat to the US", cells: [["trump-says-direct-threat"], ["cuba-not-threat"], ["photos-experts", "luckey-disagrees"]] },
];
