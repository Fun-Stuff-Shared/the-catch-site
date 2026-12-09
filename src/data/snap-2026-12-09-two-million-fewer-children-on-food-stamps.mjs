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
  title: "About two million fewer children get food stamps. The count is of children who left, not children cut",
  dek: "In the 44 states that gave it data, the Wall Street Journal counted more than 1.9 million fewer children on SNAP in July 2026 than a year earlier.",
  name: "The drop in children on SNAP since the 2025 law",
  date: "2026-12-09",
  updated: "2026-12-09",
  kpis: [
    { value: "1.9 million+", label: "fewer children on SNAP, July 2025 to July 2026, in the 44 states that gave the Wall Street Journal data", cites: [{ c: "wsj-count" }] },
    { value: "2 million", label: "CBPP's national projection of fewer children since July 2025, built on 29 states' counts", cites: [{ c: "cbpp-2m-projection" }] },
    { value: fmt(yearAfter), label: "fewer people of all ages on SNAP, July 2025 to July 2026, in USDA's national count", cites: [{ c: "year-compare" }] },
  ],
};

// The two counts of children, side by side. Each cell is its claim's short form.
export const twoCounts = [
  { row: "What it is", wsj: "wsj-kind", cbpp: "cbpp-kind" },
  { row: "Where", wsj: "wsj-places", cbpp: "cbpp-places" },
  { row: "Which children", wsj: "wsj-ages", cbpp: null },
  { row: "Which months", wsj: "wsj-months", cbpp: "cbpp-months" },
  { row: "The drop", wsj: "wsj-drop-cell", cbpp: "cbpp-drop-cell" },
];

// SNAP participants of all ages, July to July, the year before and the year after the law.
export const yearBars = [
  { label: "July 2024 to July 2025", value: -Math.round(yearBefore / 1000) },
  { label: "July 2025 to July 2026", value: -Math.round(yearAfter / 1000) },
];

// What the record says about each explanation for why children left.
export const explanations = [
  {
    id: "rules",
    name: "The law's rules cut children off",
    holders: "Magaziner",
    verdict: "not",
    summary: "The new rules name adults; children leave with their households.",
    claim: [["Rep. Seth Magaziner said the 2 million children had their benefits cut \"as a direct result\" of the law.", { c: "magaziner-claim" }]],
    evidenceFor: [["Children are roughly a third of everyone who has left SNAP, by the Journal's count.", { c: "wsj-third" }]],
    evidenceAgainst: [
      ["The work rule applies to adults up to 64 without children and to parents of children 14 or older.", { c: "cbo-work-rule-adults" }],
      ["CBO's estimate of who the rules would remove lists only adult groups.", { c: "cbo-2-4m" }],
      ["The House Democrats' letter that Magaziner signed says some of the drop is due to measures states are taking ahead of the cost shift.", { c: "hayes-letter-states" }],
    ],
    conclusion: [["No rule in the record ends a child's eligibility; children leave the rolls when their household's case closes.", { c: "cbo-work-rule-adults" }, { c: "la-working-households" }]],
  },
  {
    id: "states",
    name: "States tightened checks to avoid the law's penalties",
    holders: "Economists quoted by the Journal; Louisiana and Arizona officials",
    verdict: "supported",
    summary: "State officials say so in their own words; the national drop sped up after the law.",
    claim: [["Economists told the Journal children are likely being swept up in states' efforts to meet new administrative demands.", { c: "economists-wsj" }]],
    evidenceFor: [
      ["Louisiana's SNAP director says its extra proof demands are aimed at getting payments right and avoiding penalties.", { c: "la-proof" }],
      ["Arizona's agency removed hundreds of thousands of people, citing a goal of lowering its error rate to avoid steeper penalties.", { c: "az-penalty" }],
      ["All SNAP participants fell by 424,604 in the year before the law and by 5,515,381 in the year after.", { c: "year-compare" }],
    ],
    evidenceAgainst: [["No national data says why each case closed, so the share this explains cannot be measured.", { c: "usda-no-child-data" }]],
    conclusion: [["Supported by the officials who run the program and by the timing; its size is not measured.", { c: "la-proof" }, { c: "az-penalty" }]],
  },
  {
    id: "ineligible",
    name: "Ineligible or fraudulent households left",
    holders: "Rollins; AEI's Rachidi",
    verdict: "partly",
    summary: "Some leavers were ineligible; the fraud claim comes with no data.",
    claim: [
      ["Agriculture Secretary Brooke Rollins contended most people removed were fraudulent.", { c: "rollins-fraud" }],
      ["Angela Rachidi of AEI said much of the decline was likely fewer ineligible households.", { c: "rachidi" }],
    ],
    evidenceFor: [["Some families who lost SNAP were properly disenrolled.", { c: "mixed-leavers" }]],
    evidenceAgainst: [
      ["Others were eligible and re-enrolled.", { c: "mixed-leavers" }],
      ["Arizona's agency and attorney general and Louisiana's SNAP director say payment errors are not a measure of fraud.", { c: "errors-not-fraud" }, { c: "conaway-errors" }],
    ],
    conclusion: [["Part of the drop, by an amount no national data measures.", { c: "mixed-leavers" }]],
  },
  {
    id: "economy",
    name: "A better economy",
    holders: "Tested; no one quoted holds it",
    verdict: "not",
    summary: "Unemployment barely moved while SNAP fell 13%.",
    claim: [["Families who earn more leave SNAP, so a drop this size from better jobs would show in the unemployment rate."]],
    evidenceFor: [],
    evidenceAgainst: [["The unemployment rate was 4.3% in July 2025 and 4.1% in July 2026.", { c: "unemployment" }]],
    conclusion: [["Economists told the Journal the drop does not reflect a better economy.", { c: "economists-wsj" }]],
  },
  {
    id: "trend",
    name: "A slide that began before the law",
    holders: "Tested; no one quoted holds it",
    verdict: "partly",
    summary: "SNAP was shrinking before the law, at a small fraction of the later pace.",
    claim: [["SNAP fell from 42,415,717 people in January 2025 to 41,603,048 in July 2025.", { c: "pre-law-slide" }]],
    evidenceFor: [["Child enrollment in 26 states drifted down slowly in the first half of 2025.", { c: "ccf-children-trend" }]],
    evidenceAgainst: [["From fall 2025 on, it fell much faster.", { c: "ccf-children-trend" }]],
    conclusion: [["A small part of the drop, not separated in any count of children.", { c: "year-compare" }]],
  },
];

export const subjectFigure = { label: "Fewer children on SNAP, July 2025 to July 2026, in 44 states (Wall Street Journal count)", value: "1.9 million+" };
