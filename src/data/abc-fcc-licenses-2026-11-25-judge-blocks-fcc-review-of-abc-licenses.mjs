// Every number here is printed on an admitted record; the claim each comes from is named.
// Stations and expirations: abc-complaint-2026-08-18 (license-expirations, eight-stations).
// Trump calls: dcd-opinion-2026-11-25 (eleven-calls). Deadlines and bond: dcd-order-2026-11-25 (deadlines).
export const n = {
  stations: 8,
  trumpCalls: 11,
  bondDollars: 1,
  renewalDays: 30,
};

export const event = {
  slug: "abc-fcc-licenses/2026-11-25-judge-blocks-fcc-review-of-abc-licenses",
  title: "Judge halts FCC's early review of ABC's licenses, not its other probes",
  dek: "Judge Loren AliKhan found ABC likely to prove the review punished its coverage, and refused ABC's request to bar the FCC from threatening it in other ways.",
  name: "ABC's challenge to the FCC's early review of its station licenses",
  date: "2026-11-25",
  updated: "2026-11-28",
  kpis: [],
  visual: {
    kind: "timeline",
    title: "ABC v. FCC",
    entries: [
      { date: "Apr. 27, 2026", title: "Trump demands Kimmel's firing" },
      { date: "Apr. 28, 2026", title: "FCC orders early renewal" },
      { date: "Aug. 18, 2026", title: "ABC sues" },
      { date: "Nov. 25, 2026", title: "Judge halts the review", current: true },
    ],
  },
};

export const licenses = [
  { station: "WTVD", city: "Durham, N.C.", expires: "2028" },
  { station: "WLS-TV", city: "Chicago", expires: "2029" },
  { station: "KTRK-TV", city: "Houston", expires: "2030" },
  { station: "KABC-TV", city: "Los Angeles", expires: "2030" },
  { station: "KGO-TV", city: "San Francisco", expires: "2030" },
  { station: "KFSN-TV", city: "Fresno, Calif.", expires: "2030" },
  { station: "WABC-TV", city: "New York", expires: "2031" },
  { station: "WPVI-TV", city: "Philadelphia", expires: "2031" },
];

export const stillOpen = [
  { tool: "The investigation of Disney's diversity practices", c: "investigations-untouched" },
  { tool: "The inquiry into The View", c: "investigations-untouched" },
  { tool: "Subpoenas and fines", c: "other-tools-open" },
  { tool: "Proceedings to revoke a license", c: "other-tools-open" },
];

export const chronology = [
  { date: "Sept. 11, 2024", title: "The day after the debate ABC News moderated, Trump says ABC ought to lose its license.", cites: [{ c: "trump-debate-license" }] },
  { date: "Jan. 2025", title: "Trump names Brendan Carr chairman of the FCC.", cites: [{ c: "carr-who" }] },
  { date: "Mar. 2025", title: "Carr opens an investigation of Disney's diversity practices.", cites: [{ c: "dei-probe-opened" }] },
  { date: "Sept. 2025", title: "After Kimmel's remarks on Charlie Kirk's killing, Carr: \"We can do this the easy way or the hard way.\"", cites: [{ c: "carr-easy-way" }] },
  { date: "Feb. 2026", title: "The FCC opens an inquiry into The View.", cites: [{ c: "view-inquiry" }] },
  { date: "Apr. 27, 2026", title: "Trump posts that Kimmel should be fired over his \"expectant widow\" joke.", cites: [{ c: "kimmel-day-before" }] },
  { date: "Apr. 28, 2026", title: "The FCC orders all eight stations to file for renewal within 30 days.", cites: [{ c: "early-renewal-order" }, { c: "order-dated-apr-28" }] },
  { date: "May 15, 2026", title: "The FCC first spells out in writing what it found lacking in Disney's answers.", cites: [{ c: "may-15-explanation" }] },
  { date: "May 28, 2026", title: "The stations file for renewal under protest.", cites: [{ c: "filed-under-protest" }] },
  { date: "July 2026", title: "In his July address, Trump says ABC and NBC refused to cover it and that \"fraud like this should mean a revocation of their licenses.\"", cites: [{ c: "trump-july-revocation" }] },
  { date: "Aug. 18, 2026", title: "ABC and Disney sue.", cites: [{ c: "sued-august" }] },
  { date: "Oct. 6, 2026", title: "The judge hears arguments.", cites: [{ c: "hearing-oct-6" }] },
  { date: "Nov. 25, 2026", title: "The judge halts the early review.", cites: [{ c: "injunction-early-renewal" }], current: true },
];
