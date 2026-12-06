// Every number here is printed on an admitted record or counted from one.
// Population: census-state-population-2025, POPESTIMATE2025 for the 11 states and the United States row.

const banStatesPop = 117788619;
const usPop = 341784857;
const share = Math.round((banStatesPop / usPop) * 1000) / 10;
if (share !== 34.5) throw new Error("population share does not match the Census table");
// In force: the ten states other than Virginia (enjoined) plus D.C. (693645).
const inForcePop = banStatesPop - 8880107 + 693645;
const shareInForce = Math.round((inForcePop / usPop) * 1000) / 10;
if (shareInForce !== 32.1) throw new Error("in-force population share does not match the Census table");

export const n = {
  share,
  shareInForce,
  states: 11,
  owners: "26 million",
  ownersAr: "22 million",
  rifles: "40 million",
  produced: "32 million",
  poll: "16 million",
  kavanaugh: "20 to 30 million",
};

export const event = {
  slug: "ar-15-bans/2026-12-02-supreme-court-hears-ar-15-ban-challenge",
  title: "Supreme Court weighs whether states can ban AR-15s",
  dek: "The gun owners say a rifle this common cannot be banned; Cook County and Connecticut say the nation's history permits bans on unusually dangerous weapons. Eleven states have similar laws.",
  name: "Supreme Court argument in the Cook County and Connecticut AR-15 ban cases",
  date: "2026-12-02",
  updated: "2026-12-05",
  kpis: [
    { value: String(n.states), unit: "states", label: "Have laws banning the sale or possession of AR-15-style rifles, plus D.C.", cites: [{ c: "states-list" }] },
    { value: String(share), unit: "%", label: "Of the U.S. population lives in those 11 states (2025 Census estimates)", cites: [{ c: "population-share" }] },
    { value: "June", label: "A decision is expected by the end of June 2027", cites: [{ c: "decision-expected" }] },
  ],
};

export const subjectFigure = { label: "States with laws banning AR-15-style rifles", value: String(n.states), unit: "states" };

// From Blackstone to the argument; each label is its claim's short form.
export const chronology = [
  { date: "1769", c: "blackstone-or" },
  { date: "1934", c: "nfa-1934" },
  { date: "1939", c: "miller-1939" },
  { date: "1993", c: "cook-county-1993" },
  { date: "1994", c: "federal-ban-1994-2004" },
  { date: "1994", c: "staples-ar15" },
  { date: "2008", c: "heller-m16" },
  { date: "2010", c: "mcdonald-2010" },
  { date: "Dec. 2012", c: "sandy-hook" },
  { date: "2013", c: "ct-2013-law" },
  { date: "2022", c: "bruen-2022" },
  { date: "June 2024", c: "rahimi-2024" },
  { date: "Aug. 2024", c: "fourth-circuit-md" },
  { date: "June 2025", c: "snope-kavanaugh" },
  { date: "June 2025", c: "seventh-circuit-record" },
  { date: "Aug. 2025", c: "second-circuit-ct" },
  { date: "June 30, 2026", c: "cert-granted" },
  { date: "July 2026", c: "third-circuit-nj" },
  { date: "Aug. 4, 2026", c: "nj-stay" },
  { date: "Dec. 2, 2026", c: "argued-dec-2", current: true },
];

// Every state law, plus D.C.: what it bans and who may keep a rifle they already had.
export const states = [
  { who: "California", c: "ca-possession" },
  { who: "Connecticut", c: "ct-possession" },
  { who: "Delaware", c: "de-possession" },
  { who: "Illinois", c: "il-possession" },
  { who: "Maryland", c: "md-possession" },
  { who: "Massachusetts", c: "ma-possession" },
  { who: "New Jersey", c: "nj-possession" },
  { who: "New York", c: "ny-possession" },
  { who: "Rhode Island", c: "ri-sale-ban" },
  { who: "Virginia", c: "va-sale" },
  { who: "Washington", c: "wa-sale" },
  { who: "District of Columbia", c: "dc-registration" },
];

// Each ownership figure and what it counts.
export const ownership = [
  { figure: n.owners, c: "ownership-26m" },
  { figure: n.rifles, c: "ownership-40m" },
  { figure: n.produced, c: "nssf-32m" },
  { figure: n.poll, c: "ipsos-16m" },
  { figure: n.kavanaugh, c: "kavanaugh-20-30m" },
];

// The deadliest-shootings counts and the homicide count, side by side.
export const lethality = [
  { who: "Cook County: 7 of the 8 deadliest attacks since 9/11", c: "klarevas-7-of-8" },
  { who: "Connecticut: 12 of the 17 deadliest mass killings since 2012", c: "ct-12-of-17" },
  { who: "Expert data in the Illinois case", c: "high-fatality-share" },
];

// What the studies of the 1994 to 2004 federal ban, and of bans generally, found.
export const studies = [
  { who: "Christopher Koper, for the Justice Department (2004)", c: "koper-small" },
  { who: "DiMaggio and others (2019)", c: "dimaggio-70" },
  { who: "Crime Prevention Research Center (2026)", c: "cprc-no-change" },
  { who: "RAND review of assault weapon bans", c: "rand-inconclusive" },
  { who: "RAND review of high-capacity magazine bans", c: "rand-limited" },
];
