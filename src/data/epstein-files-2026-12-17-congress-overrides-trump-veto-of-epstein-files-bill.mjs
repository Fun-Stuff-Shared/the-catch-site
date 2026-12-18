// Every number is printed on an admitted record.
// Votes: house-roll-379 and house-roll-333 (Clerk XML), senate-floor-log-2026-12-17.
// Pages: cnbc-doj-release-2026-01-30 and doj-production-letter-2026-01-30 (3.5 million produced).
// Foreign-language records: collier-declaration-2026-12-10 (5,724 marked responsive).
// January override votes: house-roll-2026-8 (R 24-188), house-roll-2026-9 (R 35-177).
export const n = {
  houseOverride: "415-5",
  senateOverride: "98-1",
  housePassage: "419-4",
  rPassage: "208-4",
  rOverride: "204-5",
  pagesOut: "3.5 million",
  pagesCollected: "6 million",
  memberDays: 7,
  foreignResponsive: "5,724",
  privilegePages: "200,000",
  janOverride1: 24,
  janOverride2: 35,
};

const votes = {
  passage: { yea: 208, nay: 4 },
  override: { yea: 204, nay: 5 },
};
if (`${votes.passage.yea}-${votes.passage.nay}` !== n.rPassage || `${votes.override.yea}-${votes.override.nay}` !== n.rOverride) throw new Error("Republican vote counts do not match the roll calls");

export const republicanVotes = {
  columns: ["House vote", "Republicans for", "Republicans against"],
  rows: [
    ["Dec. 1: passing the bill, before any veto", votes.passage.yea, votes.passage.nay],
    ["Dec. 17: overriding the veto", votes.override.yea, votes.override.nay],
  ],
  caption: "House Republicans on the bill, before and after Trump's veto. Source: House Clerk roll calls 333 and 379.",
};

export const promiseTimeline = [
  { date: "June 2024", title: "Asked on Fox whether he would declassify the Epstein files, Trump says, \"Yeah, yeah, I would.\"", cites: [{ c: "trump-2024-fox" }] },
  { date: "Nov. 19, 2025", title: "After months of calling it a hoax, Trump signs the first Epstein files law.", cites: [{ c: "first-law-signed" }] },
  { date: "Jan. 30, 2026", title: `The Justice Department says its release of about ${n.pagesOut} pages meets the law, and that no more will be released.`, cites: [{ c: "doj-jan30-half" }] },
  { date: "June 25, 2026", title: "A federal judge rules for the journalist Katie Phang in her suit to enforce the law.", cites: [{ c: "phang-conceded" }] },
  { date: "Dec. 1, 2026", title: `The House passes the second bill, ${n.housePassage}; the Senate passes it without objection.`, cites: [{ c: "house-passed-dec1" }] },
  { date: "Dec. 16, 2026", title: "Trump vetoes it just before midnight.", cites: [{ c: "veto-before-midnight" }] },
  { date: "Dec. 17, 2026", title: "The House and Senate override the veto.", cites: [{ c: "override-votes" }], current: true },
];

export const event = {
  slug: "epstein-files/2026-12-17-congress-overrides-trump-veto-of-epstein-files-bill",
  title: "Congress overrides Trump's Epstein veto; his own Justice Department is still reviewing files",
  dek: `The House voted ${n.houseOverride} and the Senate ${n.senateOverride}, the first override of Trump's second term.`,
  name: "Congress overrides Trump's veto of the second Epstein files bill",
  date: "2026-12-17",
  updated: "2026-12-18",
};

export const subjectFigure = { label: "House vote to override, Dec. 17, 2026", value: n.houseOverride };
