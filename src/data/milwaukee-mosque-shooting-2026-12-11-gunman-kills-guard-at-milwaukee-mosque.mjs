// Every number here is printed on an admitted record.
// CAIR's counts: cair-70-incidents-2026-12-04 (2026 through Dec. 3) and cair-annual-report-2026 (2025).
// The video's spread on X: isd-virality-2026-12-12.
const cair2025 = { damage: 9, harassment: 12, intimidation: 9, zoning: 3 };
const cair2026 = { damage: 16, harassment: 12, intimidation: 24, zoning: 18 };
const total = (t) => Object.values(t).reduce((a, b) => a + b, 0);
if (total(cair2025) !== 33 || total(cair2026) !== 70) throw new Error("CAIR category counts do not match the totals on the records");
const rise = total(cair2026) - total(cair2025);
const intimidationAndZoning = (cair2026.intimidation - cair2025.intimidation) + (cair2026.zoning - cair2025.zoning);

export const n = {
  cair2025: String(total(cair2025)),
  cair2026: String(total(cair2026)),
  rise: String(rise),
  intimidationAndZoning: String(intimidationAndZoning),
  damage2025: String(cair2025.damage),
  damage2026: String(cair2026.damage),
  xViews: "18.8 million",
  xPosts: "20",
};

export const event = {
  slug: "milwaukee-mosque-shooting/2026-12-11-gunman-kills-guard-at-milwaukee-mosque",
  title: "Gunman in swastika armor kills a Milwaukee mosque guard; a second guard stops him",
  dek: "The 19-year-old streamed the attack live during Friday prayers and was shot before he could get inside the mosque.",
  name: "The attack on Milwaukee's Islamic Da'wa Center",
  date: "2026-12-11",
  updated: "2026-12-18",
  kpis: [],
};

// CAIR's incidents targeting Islamic places of worship, by its own categories.
export const cairRows = [
  ["Damage, destruction, vandalism or physical injury", String(cair2025.damage), String(cair2026.damage)],
  ["Harassment", String(cair2025.harassment), String(cair2026.harassment)],
  ["Intimidation, including attack plans not carried out", String(cair2025.intimidation), String(cair2026.intimidation)],
  ["Zoning disputes", String(cair2025.zoning), String(cair2026.zoning)],
  ["Total", String(total(cair2025)), String(total(cair2026))],
];

// The week around the attack. Each title is its claim's short form.
export const week = [
  { date: "Dec. 9", c: "threats-dec-9" },
  { date: "Dec. 11", c: "attack", current: true },
  { date: "Dec. 11", c: "threats-100" },
  { date: "Dec. 12", c: "fitterer" },
  { date: "Dec. 12", c: "aast-claim" },
  { date: "Dec. 17", c: "fpc-review" },
  { date: "Dec. 18", c: "prayers-moved" },
];
