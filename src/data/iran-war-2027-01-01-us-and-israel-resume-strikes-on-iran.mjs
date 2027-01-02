// Each label is its claim's short form in the story's claim ledger.
export const event = {
  slug: "iran-war/2027-01-01-us-and-israel-resume-strikes-on-iran",
  title: "US and Israel bomb Iran again over a threat US officials say grew for months",
  dek: "The readable parts of five declassified documents describe serious Iranian plots. None describes an attack about to happen.",
  name: "US and Israeli strikes on Iran, January 1, 2027",
  date: "2027-01-01",
  updated: "2027-01-02",
  kpis: [],
};

// The declassified documents the White House has released, in the order they are dated.
export const documents = [
  { name: "Plots against officials", date: "Sept. 11, 2026", says: ["doc-sept"], limits: ["doc-sept-paused"] },
  { name: "Plots worldwide", date: "October 2026", says: ["doc-oct"], limits: ["doc-oct-limits"] },
  { name: "Terrorist operations", date: "Dec. 1, 2026", says: ["release-plots"], limits: ["release-open-source"] },
  { name: "Chemical weapons", date: "No date can be read", says: ["release-chemical"], limits: ["model-tel-aviv", "release-chemical-limits"] },
  { name: "Iran's intelligence ministry", date: "Dec. 16, 2026", says: ["doc-dec16"], limits: ["doc-dec16-detail"] },
];

// Deaths reported from the strikes and the attacks that followed, by country. A null count means none was reported.
export const deaths = [
  { place: "Iran", killed: 161, by: "strikes", notes: ["iran-dead-161", "iran-dead-97"] },
  { place: "Iraq", killed: 42, by: "disputed", notes: ["iraq-dead-42"] },
  { place: "Saudi Arabia", killed: 12, by: "iran", notes: ["saudi-dead-12"] },
  { place: "Kuwait", killed: 3, by: "iran", notes: ["kuwait-dead-3"] },
  { place: "United Arab Emirates", killed: 1, by: "iran", notes: ["uae-dead-1"] },
  { place: "Israel", killed: null, notes: ["israel-hurt"] },
  { place: "Three U.S. embassies", killed: null, notes: ["us-hurt-unknown"] },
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

// What U.S. and Israeli leaders said about Iran, beside what was under way.
export const weeks = [
  { date: "Nov. 9", said: ["effectively-over"], did: [] },
  { date: "Nov. 12", said: ["no-deal-november"], did: [] },
  { date: "Dec. 5", said: ["letter-within-days"], did: [] },
  { date: "Dec. 16", said: [], did: ["doc-dec16"] },
  { date: "Dec. 22", said: ["no-immediate-plan", "eisenkot-not-imminent"], did: ["agreed-dec22", "agreed-disputed"] },
  { date: "Dec. 23", said: ["trump-not-urgent"], did: [] },
  { date: "Dec. 30", said: ["reason-talks"], did: ["strikes-every-other-day"] },
  { date: "Dec. 31", said: ["no-decisions-yet", "nothing-imminent"], did: ["decided-thursday", "cabinet-thursday"] },
  { date: "Jan. 1", said: ["no-deal"], did: ["goahead-friday", "strikes-began"] },
];

// The case made for bombing Havana on December 28 beside the case made for Iran.
export const havana = [
  { label: "Days before", cuba: ["cuba-dec22"], iran: ["no-immediate-plan"] },
  { label: "After the strike", cuba: ["cuba-proof"], iran: ["duty-to-act"] },
  { label: "Was an attack coming?", cuba: ["cuba-not-imminent"], iran: ["intel-not-imminent"] },
  { label: "What was shown", cuba: ["cuba-photos"], iran: ["five-released"] },
];
