// Each label is its claim's short form in the story's claim ledger.
export const event = {
  slug: "iran-war/2027-01-01-us-and-israel-resume-strikes-on-iran",
  title: "The US and Israel bomb Iran again. The first evidence released describes no imminent attack",
  dek: "Trump says declassified intelligence created a duty to act. The first two documents describe growing plots and work on chemical weapons.",
  name: "US and Israeli strikes on Iran, January 1, 2027",
  date: "2027-01-01",
  updated: "2027-01-01",
  kpis: [],
};

// The two documents the White House released on the night of January 1, read side by side.
export const documents = [
  { label: "When it was written", plots: ["release-approved"], chemical: ["chemical-date"] },
  { label: "What it says", plots: ["release-reciprocity", "release-plots", "release-retaliation"], chemical: ["release-chemical"] },
  { label: "Its strongest detail", plots: ["release-british-plots"], chemical: ["model-deaths"] },
  { label: "Its limits", plots: ["release-open-source"], chemical: ["model-tel-aviv", "release-chemical-limits"] },
];

// Trump's charges, in the order the page takes them, beside what the public record shows.
export const charges = [
  { name: "Assassination plots", charge: "charge-plots", record: ["merchant", "memo-plots", "no-credible-threats"] },
  { name: "Chemical weapons", charge: "charge-chemical", record: ["state-chemical-2024", "chemical-sparse"] },
  { name: "Nuclear weapon", charge: "charge-nuclear", record: ["iaea-cannot-say", "no-nuclear-access"] },
  { name: "Attacks on ships", charge: "charge-shipping", record: ["ships-22", "irgc-harassment"] },
  { name: "Killing protesters", charge: "charge-protesters", record: ["protesters-verified", "protesters-official"] },
  { name: "USS Cole", charge: "charge-cole", record: ["fbi-cole", "cole-court"] },
];

// What Trump and aides said about Iran, beside what was under way.
export const weeks = [
  { date: "Nov. 9", said: ["effectively-over"], did: [] },
  { date: "Nov. 12", said: ["no-deal-november"], did: [] },
  { date: "Dec. 5", said: ["letter-within-days"], did: [] },
  { date: "Dec. 22", said: ["no-immediate-plan", "january-decision"], did: ["agreed-dec22", "agreed-disputed"] },
  { date: "Dec. 30", said: ["reason-talks"], did: ["strikes-every-other-day"] },
  { date: "Dec. 31", said: ["no-decisions-yet", "nothing-imminent"], did: ["decided-thursday", "cabinet-thursday"] },
  { date: "Jan. 1", said: ["no-deal"], did: ["goahead-friday", "strikes-began", "months-planning"] },
];

// The case made for bombing Havana on December 28 beside the case made for Iran.
export const havana = [
  { label: "Days before", cuba: ["cuba-dec22"], iran: ["no-immediate-plan"] },
  { label: "After the strike", cuba: ["cuba-proof"], iran: ["duty-to-act"] },
  { label: "Was an attack coming?", cuba: ["cuba-not-imminent"], iran: ["intel-not-imminent"] },
  { label: "What was shown", cuba: ["cuba-photos"], iran: ["first-release"] },
];
