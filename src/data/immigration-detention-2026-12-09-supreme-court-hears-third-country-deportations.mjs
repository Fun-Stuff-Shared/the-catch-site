// Every number here is printed on an admitted record.
// 29,000 and the 2025-2026 dates: ri-tracker-december-2026. 20,700 and 5,500: tcdw-overview-2026-12.
// 25,000: scotus-transcript-26-426-2026-12-09 (Adams). 24 and 6 hours: ja-26-426-guidance.

export const n = {
  tracker: "29,000",
  mexico: "20,700",
  mexicansElsewhere: "5,500",
  adams: "25,000",
  noticeHours: 24,
  exigentHours: 6,
};

export const event = {
  slug: "immigration-detention/2026-12-09-supreme-court-hears-third-country-deportations",
  title: "Supreme Court hears third-country deportation case; the oft-cited 29,000 deportations aren't a count of this policy's removals",
  dek: "The policy sends people under final deportation orders, with no pending case to claim protection, to countries other than their own, with no further procedures when the State Department deems the new country's assurances credible and usually after 24 hours' notice otherwise.",
  name: "Supreme Court argument in Department of Homeland Security v. D.V.D.",
  date: "2026-12-09",
  updated: "2026-12-09",
  kpis: [
    { value: String(n.noticeHours), unit: "hours", label: "Usual notice before removal to a country that gave no assurances, for people with no pending protection case; six in exigent cases with a lawyer's access and the general counsel's approval", cites: [{ c: "guidance-notice-track" }] },
    { value: `${n.tracker}+`, label: "Refugees International and Human Rights First's count of transfers under U.S. agreements to 31 countries, Jan. 2025 to Aug. 2026; not a count of this policy's removals", cites: [{ c: "tcdw-29000" }, { c: "tracker-not-policy" }] },
    { value: "June", label: "A decision is expected by the end of June", cites: [{ c: "decision-expected" }] },
  ],
};

export const subjectFigure = { label: "People sent to 31 third countries, January 2025 to August 2026, by Refugees International and Human Rights First's count", value: n.tracker, unit: "people" };

// How the case reached the Court; each label is its claim's short form.
export const chronology = [
  { date: "Mar. 30, 2025", c: "guidance-march-july" },
  { date: "June 23, 2025", c: "june-2025-stay" },
  { date: "Feb. to Sept. 2026", c: "dc-final-judgment" },
  { date: "Sept. 29, 2026", c: "sept-29-stay-grant" },
  { date: "Dec. 9, 2026", c: "argued-dec-9", current: true },
];

// What each justice asked, in the order the Court seats them.
export const justices = [
  { who: "Chief Justice John Roberts", c: "roberts-counsel" },
  { who: "Chief Justice John Roberts", c: "roberts-munaf" },
  { who: "Justice Clarence Thomas", c: "thomas-reviewable" },
  { who: "Justice Samuel Alito", c: "alito-two-extremes" },
  { who: "Justice Sonia Sotomayor", c: "sotomayor-24" },
  { who: "Justice Elena Kagan", c: "kagan-favors" },
  { who: "Justice Neil Gorsuch", c: "gorsuch-bare-bones" },
  { who: "Justice Brett Kavanaugh", c: "kavanaugh-munaf-floor" },
  { who: "Justice Amy Coney Barrett", c: "barrett-obstacle" },
  { who: "Justice Ketanji Brown Jackson", c: "jackson-regents" },
];

// The count, piece by piece, and what each piece counts.
export const counts = [
  { figure: `${n.tracker}+`, c: "tcdw-29000" },
  { figure: `${n.mexico} and ${n.mexicansElsewhere}+`, c: "tcdw-includes" },
  { figure: `About ${n.adams}`, c: "adams-25000" },
  { figure: "Where most went", c: "split-contradiction" },
];
