// Every number here is printed on an admitted record; the claim each comes from is named.
// Gaza's counts: gmo-160k-tents, gmo-18-deaths, gmo-103k-own-breakdown, twenty-thousand-gmo, gmo-1-5m-affected, dec17-sites-flooded.
// UN counts: tents-1-4m, un-950k-at-risk, no-drains-67, flooding-before-rain, rainfall-84, moh-13-breakdown (the ministry via OCHA).
export const n = {
  tents: "160,000",
  deaths: 18,
  sandCliff: 4,
  sites: 206,
  inTents: "1.4 million",
  atRisk: "950,000",
  affectedClaim: "1.5 million",
  firstDay: "20,000",
  threeStorms: "103,630",
  wave1: "70,000",
  wave2: "22,500",
  wave3: "11,130",
  noDrainsPct: 67,
  earlyFloodSites: 688,
  seasonPct: 84,
  decemberPct: 80,
  mohDeaths: 13,
  mohCold: 10,
  israelTents: "120,000",
  approvedWaiting: "60,000",
  pipeline: "167,300",
  pumps: 11,
  timberKits: "1,200",
  fundingGap: "143.7",
  fundingNeed: "283.2",
  mobileHomesAsked: "100,000",
  pilotPeople: "20,000 to 22,000",
  houseMembers: 83,
};

export const event = {
  slug: "gaza-winter-floods/2026-12-17-storms-flood-gaza-tent-camps",
  title: "Rain floods Gaza's tent camps again; the tent totals cover storms since November, not a week",
  dek: `Gaza's authorities count more than ${n.tents} tents flooded or damaged and more than ${n.deaths} people dead since storms began in early November.`,
  name: "Winter storms flood Gaza's tent camps",
  date: "2026-12-17",
  updated: "2026-12-18",
  kpis: [],
};

export const subjectFigure = { label: "Tents flooded or damaged since early November, by the count of Gaza's Government Media Office", value: n.tents, unit: "tents" };

// The numbers in circulation, and what each one counts.
export const numbers = [
  { figure: `${n.sites} sites`, who: "Gaza's Winter Emergency Committee", counts: "Sites hit by flooding and sewage overnight and into the morning of December 17. Emergency crews reached about half.", c: ["dec17-committee-response"] },
  { figure: "7,291 families", who: "Gaza's social development ministry", counts: "Families affected by the December 17 storm, at 63 damaged sites, as of that evening, with assessments continuing.", c: ["dec17-msd-families"] },
  { figure: "36,422 tents", who: "Gaza's Winter Emergency Committee", counts: "The storm of December 2 to 10, not December 17.", c: ["dec2-10-storm-count"] },
  { figure: `${n.tents}+ tents`, who: "Gaza's Government Media Office", counts: "Tents flooded or damaged in all the storms since early November, as of December 17.", c: ["gmo-160k-tents"] },
  { figure: `${n.threeStorms} tents`, who: "Gaza's Government Media Office", counts: `Three storms, not one week: ${n.wave1} on November 7, ${n.wave2} from December 2 and ${n.wave3} more, as of December 5. As of December 8 the office had not said whether a tent damaged twice counts twice.`, c: ["gmo-103k-own-breakdown", "count-repeats-unknown"] },
  { figure: `${n.firstDay}+ tents`, who: "Gaza's Government Media Office", counts: "The storm of December 2 alone. UNICEF repeated the figure as local authorities' count, pending UN verification.", c: ["twenty-thousand-gmo"] },
  { figure: n.atRisk, who: "The UN", counts: "Displaced people living in areas at risk of flooding, not people flooded.", c: ["un-950k-at-risk"] },
  { figure: n.affectedClaim, who: "Gaza's Government Media Office", counts: "People the office said the December 2 storm affected.", c: ["gmo-1-5m-affected"] },
  { figure: `${n.deaths}+ deaths`, who: "Gaza's Government Media Office", counts: `Deaths from the storms, the cold and collapsing buildings, as of December 17. The office counts ${n.sandCliff} more, killed earlier in a sand-cliff collapse in Deir al-Balah, separately.`, c: ["gmo-18-deaths", "sand-collapse-outside-18"] },
];

// What is getting in and what is not, item by item; each cell is a claim's short form.
export const goods = [
  { item: "Tents", c: ["israel-120k-tents", "israel-60k-waiting", "ocha-tent-pipeline"] },
  { item: "Pumps", c: ["eleven-pumps"] },
  { item: "Repairs at the Sheikh Radwan wastewater facility", c: ["basin-approval-timeline"] },
  { item: "Mobile homes and trailers", c: ["no-caravans", "trailers-planks-banned", "emirati-pilot"] },
  { item: "Modular shelters", c: ["rhu-permitted"] },
  { item: "Timber", c: ["timber-1200"] },
  { item: "Heavy equipment", c: ["no-heavy-machinery"] },
];
