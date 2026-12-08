// Every date and count here is printed on an admitted record or counted from one.
// Shutdown of 2025: ig-oar-2025-q4 ("from October 1 to November 12"), counted inclusive of both days.
// Stopgap end: pl-119-103 sec. 106 ("December 11, 2026"). Payday: dfas-mpa-13-26 ("15-Dec-26").
// Troops: dod-lapse-guidance-2026-01-30 ("2,067,700"); ig-oar-2026-q3 ("78,000").
const DAY = 86400000;
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const shutdown2025Days = days("2025-10-01", "2025-11-12") + 1;
if (shutdown2025Days !== 43) throw new Error("2025 shutdown length does not match the records");

export const n = {
  shutdown2025Days,
  keepWorking: "2,067,700",
  eucom: "78,000",
  floor: "76,000",
  drawdownLeft: "$4.76 billion",
  purl: "$4.89 billion",
};

export const event = {
  slug: "government-funding/2026-12-07-trump-threatens-troop-pullout-if-government-shuts-down",
  title: "Trump says a shutdown would force troops out of Europe, Asia and Africa. The Pentagon's own shutdown plan doesn't require it",
  dek: "A Pentagon official also gave reporters an unsigned memo that would suspend all Pentagon support for Ukraine and begin redeploying U.S. troops stationed in Europe if funding lapses after December 11.",
  name: "Trump's threat to pull troops and end Ukraine aid in a shutdown",
  date: "2026-12-07",
  updated: "2026-12-07",
  kpis: [
    { value: "2,067,700", label: "service members the Pentagon's January plan estimates would keep working in a lapse", cites: [{ c: "plan-2067700" }] },
    { value: "Dec. 11", label: "the stopgap that funds the Pentagon runs out at the end of the day", cites: [{ c: "stopgap-ends" }] },
    { value: "78,000", label: "U.S. military personnel in European Command on September 30", cites: [{ c: "eucom-78000" }] },
  ],
};

// The claim the page checks, against what the Pentagon's own plan and the 2025 record say.
export const sideBySide = [
  { said: "trump-post-forced", record: "plan-normal-duty" },
  { said: "official-effects", record: "ig-2025-not-impacted" },
  { said: "memo-reason", record: "memo-fifth-option" },
];

// How the pullout came to be on the table; each label is its claim's short form.
export const chronology = [
  { date: "Oct.–Nov. 2025", c: "ig-2025-not-impacted" },
  { date: "Jan. 30, 2026", c: "plan-normal-duty" },
  { date: "Jan. 31, 2026", c: "pentagon-lapse-jan2026" },
  { date: "Feb. 14, 2026", c: "dhs-lapse-2026" },
  { date: "May 1, 2026", c: "may-cut-germany" },
  { date: "June 18, 2026", c: "review-june" },
  { date: "Sept. 18, 2026", c: "memo-fifth-option" },
  { date: "Dec. 7, 2026", c: "memo-from-official", current: true },
];

export const subjectFigure = { label: "Service members who keep working in a shutdown, under the Pentagon's plan", value: "2,067,700" };
