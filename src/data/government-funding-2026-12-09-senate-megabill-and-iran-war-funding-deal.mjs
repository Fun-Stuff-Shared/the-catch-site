// Every figure is printed on an admitted record.
// House vote: house-roll-343-2026-12-09 ("Yeas: 344, Nays: 74"). Stopgap end: pl-119-103 ("December 11, 2026").
// Bills: crs-r49353 ("all 12 regular appropriations bills"). Air traffic money: senate-cr-text-2026-12-08 ("$12,500,000,000").
// 2025 law: crs-in12580 ("$156.2 billion"); war-obbba-2026-10-28 ("$148.5 billion of the $152.4 billion").

export const n = {
  houseYeas: "344",
  houseNays: "74",
  bills: "12",
  faa: "$12.5 billion",
  obbba: "$156.2 billion",
  obbbaObligated: "$148.5 billion",
  obbbaReceived: "$152.4 billion",
};

export const event = {
  slug: "government-funding/2026-12-09-senate-megabill-and-iran-war-funding-deal",
  title: "Senate blocks Thune's funding plan 45-50 over Iran limits; Thune turns to House stopgap",
  dek: "Funding runs out at the end of Friday. After the Senate's first vote failed Wednesday night, Thune moved to take up the House's stopgap to March 19, Politico reported.",
  name: "The Senate funding package and the Iran war limit",
  date: "2026-12-09",
  updated: "2026-12-10",
  kpis: [
    { value: "45-50", label: "the Senate vote on Wednesday evening against starting debate on Thune's package; 60 were needed", cites: [{ c: "senate-vote-failed" }] },
    { value: "344-74", label: "the House vote on Wednesday for its bill to fund the government to March 19", cites: [{ c: "house-passed-stopgap" }, { c: "house-bill-contents" }] },
    { value: "Dec. 11", label: "the stopgap now in force runs out at the end of the day", cites: [{ c: "deadline" }] },
  ],
};

// The amendment as released against the language as senators and The Hill describe it now.
// Each row cites the claims its cells state.
export const compareRows = [
  { point: "Money it reaches", filed: "Pentagon money from any law, and money moved in from other agencies", now: "Duckworth: money moved from other sources and departments stays barred", cites: ["filed-any-act", "filed-dod-only", "described-transfers"] },
  { point: "What it bars", filed: "Any military operation or activity against Iran", now: "Duckworth: \"offensive, unprovoked attacks\"", cites: ["filed-any-operation", "described-unprovoked"] },
  { point: "Defense", filed: "Defending against an attack", now: "The Hill: pre-emptive defensive strikes allowed", cites: ["filed-four-exceptions", "described-preemptive"] },
  { point: "The blockade", filed: "Named as barred", now: "Duckworth: barred even if unnamed; wording open to negotiation", cites: ["filed-any-operation", "blockade-negotiable"] },
  { point: "Strait of Hormuz", filed: "Not mentioned", now: "The Hill: Navy convoys allowed", cites: ["described-preemptive"] },
  { point: "Text", filed: "Published December 1", now: "Still being edited with the White House", cites: ["filed-any-act", "deal-text-not-public"] },
];

export const subjectFigure = { label: "House vote for its stopgap to March 19", value: "344-74" };
