// Every number here is printed on an admitted record or counted from one.
// National SNAP participants, all ages: fns-snap-monthly-2026-10 ("Jul 2024 42,027,652", "Jul 2025 41,603,048", "Jul 2026 36,087,667").
// Children: benton-2026-12-09-wsj-excerpt (WSJ count) and cbpp-snap-tracker-2026-11-24 (CBPP).
const jul2024 = 42027652;
const jul2025 = 41603048;
const jul2026 = 36087667;
const yearBefore = jul2024 - jul2025;
const yearAfter = jul2025 - jul2026;
if (yearBefore !== 424604 || yearAfter !== 5515381) throw new Error("SNAP July-to-July changes do not match the records");
const fmt = (x) => x.toLocaleString("en-US");

export const n = {
  yearBefore: fmt(yearBefore),
  yearAfter: fmt(yearAfter),
  jul2025: fmt(jul2025),
  aug2026: "35,864,510",
  wsjDrop: "1.9 million",
  wsjNow: "12.3 million",
  wsjStates: "44",
  cbppCounted: "1.6 million",
  cbppStates: "29",
  cbppProjected: "2 million",
  rulePeople: "6.3 million",
  ruleHouseholds: "3.2 million",
  ruleChildren: "1.78 million",
  cbo: "2.4 million",
  cboParents: "300,000",
};

export const event = {
  slug: "snap/2026-12-09-two-million-fewer-children-on-food-stamps",
  title: "Nearly two million fewer children get food stamps in 44 states as agencies tighten checks after the 2025 law",
  dek: "In the 44 states that gave it data, the Wall Street Journal counted more than 1.9 million fewer children on SNAP in July 2026 than a year earlier.",
  name: "The drop in children on SNAP since the 2025 law",
  date: "2026-12-09",
  updated: "2026-12-09",
  kpis: [
    { value: "1.9 million+", label: "fewer children on SNAP, July 2025 to July 2026, in the 44 states that gave the Wall Street Journal data", cites: [{ c: "wsj-count" }] },
    { value: "2 million", label: "CBPP's national projection of fewer children since July 2025, built on 29 states' counts", cites: [{ c: "cbpp-2m-projection" }, { c: "cbpp-29-states" }] },
    { value: fmt(yearAfter), label: "fewer people of all ages on SNAP, July 2025 to July 2026, in USDA's national count (2026 preliminary)", cites: [{ c: "year-compare" }] },
  ],
};

// The two counts of children, side by side. Each cell is its claim's short form.
export const twoCounts = [
  { row: "What it is", wsj: "wsj-kind", cbpp: "cbpp-kind" },
  { row: "Where", wsj: "wsj-places", cbpp: "cbpp-places" },
  { row: "Which months", wsj: "wsj-months", cbpp: "cbpp-months" },
  { row: "The drop", wsj: "wsj-drop-cell", cbpp: "cbpp-drop-cell" },
];

// SNAP participants of all ages, July to July, the year before and the year after the law.
export const yearBars = [
  { label: "July 2024 to July 2025", value: -Math.round(yearBefore / 1000) },
  { label: "July 2025 to July 2026", value: -Math.round(yearAfter / 1000) },
];

// The law's dates, in order; each label is its claim's short form.
export const deadlines = [
  { date: "July 4, 2025", c: "law-date" },
  { date: "July 4, 2025", c: "rule-effective" },
  { date: "Oct. 1, 2026", c: "admin-75" },
  { date: "Nov. 10, 2026", c: "rule-6-3m" },
  { date: "Dec. 9, 2026", c: "house-cr" },
  { date: "Dec. 11, 2026", c: "house-farm-bill", current: true },
  { date: "Dec. 12, 2026", c: "cr-signed" },
  { date: "Oct. 1, 2027", c: "cost-share" },
  { date: "Oct. 2029", c: "delay-deal" },
];

// What the record says about each explanation for why children left.
export const explanations = [
  {
    id: "rules",
    name: "The law directly cut these children's benefits",
    holders: "Magaziner",
    verdict: "partly",
    summary: ["One provision bars refugee and asylee children; the work rule names adults.", { c: "magaziner-claim" }, { c: "noncitizen-children" }, { c: "cbo-work-rule-adults" }],
    claim: [["Rep. Seth Magaziner said the 2 million children had their benefits cut \"as a direct result\" of the law.", { c: "magaziner-claim" }]],
    evidenceFor: [
      ["From July 4, 2025, refugee or asylee status, including for those under 18, no longer makes a person eligible.", { c: "noncitizen-children" }],
      ["CBPP estimates that more than 20,000 of the people that provision removes in an average month are children.", { c: "cbpp-imm-children" }],
    ],
    evidenceAgainst: [
      ["The work rule applies to able-bodied adults up to 64 without children and to parents of children 14 or older.", { c: "cbo-work-rule-adults" }],
      ["When an adult hits the time limit, the rest of the household's eligibility is decided without that adult.", { c: "children-stay-eligible" }],
      ["The House Democrats' letter that Magaziner signed says some of the drop is due to measures states are taking ahead of the cost shift.", { c: "hayes-letter-states" }],
    ],
    conclusion: [["A rule bars some children directly: more than 20,000 in an average month, by CBPP's estimate. The work rule names adults; when a parent hits its time limit, the children can keep SNAP on a smaller benefit, and children still on the rolls are not in the two million.", { c: "cbpp-imm-children" }, { c: "children-stay-eligible" }, { c: "net-not-cut" }]],
  },
  {
    id: "states",
    name: "States tightened checks to avoid the law's penalties",
    holders: "Economists quoted by the Wall Street Journal; Louisiana and Arizona officials",
    verdict: "supported",
    summary: "State officials say so in their own words; the national drop sped up after the law.",
    claim: [["Economists told the Journal children are likely being swept up in states' efforts to meet new administrative demands.", { c: "economists-wsj" }]],
    evidenceFor: [
      ["Louisiana's SNAP director says its extra proof demands are aimed at getting payments right and avoiding penalties.", { c: "la-proof" }],
      ["Arizona's agency removed hundreds of thousands of people, citing a goal of lowering its error rate to avoid steeper penalties.", { c: "az-penalty" }],
      ["All SNAP participants fell by 424,604 in the year before the law and by 5,515,381 in the year after.", { c: "year-compare" }],
    ],
    evidenceAgainst: [["It is not wholly clear why families with children lost aid, the Times reports.", { c: "why-unclear" }]],
    conclusion: [["Louisiana's SNAP director says its proof demands aim to get payments right and avoid penalties, Arizona's agency cut its rolls citing the law's penalties, and the program lost far more people in the year after the law than in the year before; Louisiana's SNAP director says there is no way to know how many who lost aid were still eligible.", { c: "la-proof" }, { c: "az-penalty" }, { c: "year-compare" }, { c: "why-unclear" }]],
  },
  {
    id: "ineligible",
    name: "Ineligible or fraudulent households left",
    holders: "Agriculture Secretary Brooke Rollins; Angela Rachidi of the American Enterprise Institute",
    verdict: "partly",
    summary: "Some leavers were ineligible; the fraud claim comes with no data.",
    claim: [
      ["Agriculture Secretary Brooke Rollins contended most people removed were fraudulent.", { c: "rollins-fraud" }],
      ["Angela Rachidi of AEI said much of the decline was likely fewer ineligible households.", { c: "rachidi" }],
    ],
    evidenceFor: [["The New York Times found families who were properly disenrolled.", { c: "mixed-leavers" }]],
    evidenceAgainst: [
      ["It also found parents who were eligible and re-enrolled.", { c: "mixed-leavers" }],
      ["Arizona's agency and attorney general and Louisiana's SNAP director say payment errors are not a measure of fraud.", { c: "errors-not-fraud" }, { c: "conaway-errors" }],
    ],
    conclusion: [["Part of the drop; Louisiana's SNAP director says there is no way to know how many people losing aid remained eligible.", { c: "why-unclear" }]],
  },
  {
    id: "economy",
    name: "A better economy",
    holders: "Louisiana's SNAP director, as one possibility",
    verdict: "not",
    summary: "Unemployment barely moved while SNAP lost 5.5 million people.",
    claim: [["Louisiana's SNAP director named better jobs raising parents' incomes as one possible reason for the state's drop.", { c: "conaway-jobs" }]],
    evidenceFor: [],
    evidenceAgainst: [["The unemployment rate was 4.3% in July 2025 and 4.1% in July 2026.", { c: "unemployment" }]],
    conclusion: [["Economists told the Journal the drop does not reflect a better economy.", { c: "economists-wsj" }]],
  },
  {
    id: "trend",
    name: "A slide that began before the law",
    holders: "No one quoted",
    verdict: "partly",
    summary: "SNAP was shrinking before the law, at a small fraction of the later pace.",
    claim: [["Part of the drop would have happened anyway, because SNAP was already shrinking."]],
    evidenceFor: [["SNAP lost 424,604 people of all ages from July 2024 to July 2025, before the law.", { c: "year-compare" }], ["Child enrollment in 26 states drifted down slowly in the first half of 2025.", { c: "ccf-children-trend" }]],
    evidenceAgainst: [["Before the law, CBO projected SNAP participation to hold steady at 42.5 million to 42.6 million a month.", { c: "cbo-baseline" }], ["The program lost 5,515,381 people the following year, and child enrollment in 26 states fell much faster from fall 2025 on.", { c: "year-compare" }, { c: "ccf-children-trend" }]],
    conclusion: [["Across all ages, the year before the law lost 424,604 people; the year after lost 5,515,381.", { c: "year-compare" }]],
  },
];

export const subjectFigure = { label: "Fewer children on SNAP, July 2025 to July 2026, in 44 states (Wall Street Journal count)", value: "1.9 million+" };
