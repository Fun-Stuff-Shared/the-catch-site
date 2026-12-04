// Every number here is printed on an admitted record or counted from one.
// Block month: wsj-spiraled-2026-11-10 (June 2025). Disclosure month: nyt-warning-signs-2026-12-01
// ("disclosed only last month", published December 1, 2026) and wsj-spiraled-2026-11-10.

const monthsBetween = (a, b) => {
  const [ay, am] = a.split("-").map(Number);
  const [by, bm] = b.split("-").map(Number);
  return (by - ay) * 12 + (bm - am);
};
const blocked = "2025-06";
const disclosed = "2026-11";
const months = monthsBetween(blocked, disclosed);
if (months !== 17) throw new Error("months from block to disclosure do not match the records");

export const n = {
  months,
  gb300: "17,544",
  undercount: "50,000",
  shipped: "$800 million",
  answerDays: 30,
};

export const event = {
  slug: "ai-chip-exports/2026-12-03-huang-senate-hearing",
  title: "Huang says chips are being smuggled; Nvidia stopped selling directly to Megaspeed in 2025 and kept saying it found 'no evidence of diversion'",
  dek: "Nvidia did not publicly disclose its block on Megaspeed until November 2026, The New York Times reports; at the December 3 hearing, Huang said he believes Megaspeed did not divert chips to China.",
  name: "Jensen Huang's Senate Banking Committee testimony",
  date: "2026-12-03",
  updated: "2026-12-03",
  kpis: [
    { value: String(months), unit: "months", label: "From the June 2025 block Nvidia gives to its first public word of it, in November 2026", cites: [{ c: "months-block-to-disclosure" }] },
    { value: "Dec. 17", label: "Commerce Secretary Lutnick's hearing; a subpoena is authorized if he does not appear", cites: [{ c: "lutnick-subpoena-vote" }] },
    { value: String(30), unit: "days", label: "For Huang's written answers to senators' follow-up questions, due December 10", cites: [{ c: "written-answers" }] },
  ],
};

export const subjectFigure = { label: "Months from Nvidia's Megaspeed block to its first public word of it", value: String(months), unit: "months" };

// The Megaspeed block and what Nvidia said around it; each label is its claim's short form with any date prefix dropped.
export const chronology = [
  { date: "June 2025", c: "block-june-2025-government" },
  { date: "Oct. 2025", c: "block-october-2025-teter" },
  { date: "Oct. 2025", c: "nvidia-oct-2025-statement" },
  { date: "Nov. 2025", c: "nvidia-nov-2025-partners" },
  { date: "Dec. 2025", c: "nvidia-dec-2025-statement" },
  { date: "Oct. 2026", c: "oct-2026-counted-every-one" },
  { date: "Oct. 2026", c: "nvidia-oct-2026-debunked" },
  { date: "Nov. 2026", c: "cutoff-disclosed-november-2026" },
  { date: "Dec. 1", c: "house-did-not-recall-why" },
  { date: "Dec. 3", c: "hearing-held-dec-3", current: true },
];

// Who says what about how Huang left.
export const resignation = [
  { who: "Huang, under oath, December 3", c: "board-did-not-ask" },
  { who: "Nvidia's board and its filing", c: "board-voluntary" },
  { who: "CBS News and The Wall Street Journal, from unnamed sources", c: "reports-preparing-oust" },
  { who: "The New York Times", c: "nyt-meeting-then-resign" },
];
