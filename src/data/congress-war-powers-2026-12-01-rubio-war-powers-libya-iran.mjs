// Figures are from the Senate roll calls, the committee report and the War Powers letters
// admitted in checks/manifests/congress-war-powers--2026-12-01-rubio-war-powers-libya-iran.json.
export const n = {
  clockDays: 60,
  committeeYes: 14,
  committeeNo: 5,
  nov19Yes: 48,
  nov19No: 51,
  june24Yes: 47,
  june24No: 50,
  override2020Yes: 49,
  override2020No: 44,
  senateSeats2027: 56,
  republicansNeeded: "four",
};

export const event = {
  slug: "congress-war-powers/2026-12-01-rubio-war-powers-libya-iran",
  title: "In 2011 Rubio said U.S. forces were in “hostilities.” On Iran, he says they ended.",
  dek: "He faulted Obama for telling Congress U.S. forces in Libya were not in hostilities; 60 days after notifying Congress of the Iran war, the White House said those hostilities had ended, and Rubio backed it.",
  name: "Marco Rubio and the War Powers clock, Libya 2011 and Iran 2026",
  date: "2026-12-01",
  updated: "2026-12-01",
  kpis: [],
};

// Rubio on "hostilities" and on the law, in date order. Each title is its claim's short form,
// filled in by the page.
export const record = [
  { date: "June 23, 2011", c: "rubio-2011-we-are" },
  { date: "June 28, 2011", c: "rubio-2011-committee" },
  { date: "Sept. 2014", c: "rubio-2014-isil" },
  { date: "Nov. 2018", c: "rubio-2018-never-believed" },
  { date: "June 27, 2019", c: "rubio-2019-floor" },
  { date: "Feb. 12, 2020", c: "rubio-2020-sa1320" },
  { date: "May 5, 2026", c: "rubio-2026-05-05-concluded", current: true },
];
