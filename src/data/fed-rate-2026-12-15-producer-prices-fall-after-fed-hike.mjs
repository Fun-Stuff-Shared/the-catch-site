// Every number is printed on an admitted record or computed from one.
// PPI: bls-ppi-2026-11 (USDL 26-1858) and its tables; October's first print bls-ppi-2026-10.
// Gasoline: eia-gas-history, weekly U.S. regular, $/gal: 2.937 (Feb 23), 4.478 (Sep 21), 4.153 (Nov 2), 3.393 (Dec 14).
// Rates: fed-h15-2026-12-14 (prime 7.00 to 7.25 on Dec 10), bankrate-heloc-2026-12 (7.66), fdic-national-rates-2026-11 (0.39).
// Pay and prices: bls-jobs-2026-11 (3.0), bls-cpi-nov-2026 (3.7).
// Mortgages: freddie-pmms-2026-12-10 (7.23 the week of December 9, 7.21 a week earlier).
const gas = { prewar: 2.937, september: 4.478, election: 4.153, now: 3.393 };
const cents = (x) => `${Math.round(x * 100)} cents`;
const dollars = (x) => `$${x.toFixed(2)}`;
const belowSeptember = gas.september - gas.now;
const abovePrewar = gas.now - gas.prewar;
const aboveRounded = 3.39 - 2.94;
if (Math.abs(belowSeptember - 1.085) > 0.001 || Math.abs(abovePrewar - 0.456) > 0.001) throw new Error("gas arithmetic does not match the records");

export const n = {
  ppiMonth: "0.1%",
  ppiYear: "5.7%",
  ppiOct: "6.3%",
  gasolinePpi: "15.6%",
  core: "0.4%",
  coreYear: "4.9%",
  mortgage: "7.23%",
  mortgageBefore: "7.21%",
  pcPpi: "5.6%",
  cpiYear: "3.7%",
  pceOct: "3.8%",
  gasNow: dollars(gas.now),
  gasPrewar: dollars(gas.prewar),
  gasSeptember: dollars(gas.september),
  gasBelowSeptember: "about a dollar",
  gasAbovePrewar: `about ${cents(aboveRounded)}`,
  prime: "7.25%",
  primeBefore: "7.00%",
  heloc: "7.66%",
  savings: "0.39%",
  pay: "3.0%",
  whSix: "1.9%",
};

export const event = {
  slug: "fed-rate/2026-12-15-producer-prices-fall-after-fed-hike",
  title: "Cheaper gas pulled wholesale prices down, but most Fed officials say rates should go higher",
  dek: `Gasoline drove November's dip, while other prices kept rising at October's pace.`,
  name: "November wholesale prices, a week after the Fed's increase",
  date: "2026-12-15",
  updated: "2026-12-15",
  kpis: [
    { value: `-${n.ppiMonth}`, label: "wholesale prices in November, after seasonal adjustment", cites: [{ c: "ppi-fell" }] },
    { value: `+${n.core}`, label: "prices outside food, energy and store and wholesaler markups, the same as October", cites: [{ c: "core-ppi" }] },
    { value: n.ppiYear, label: "rise in wholesale prices over the year to November", cites: [{ c: "ppi-12mo" }] },
  ],
  household: [
    { value: n.gasNow, label: "a gallon of regular gas on December 14", cites: [{ c: "gas-now" }] },
    { value: n.prime, label: `the prime rate from December 10, up from ${n.primeBefore}`, cites: [{ c: "prime-rate" }] },
    { value: n.heloc, label: "average rate on a $30,000 home-equity line, Bankrate's December 9 survey", cites: [{ c: "heloc-rate" }] },
    { value: n.savings, label: "national rate on a savings account, FDIC, end of October", cites: [{ c: "savings-rate" }] },
  ],
};

export const nextDates = [
  { date: "December 23", title: "November PCE prices, the Fed's preferred inflation measure", cites: [{ c: "next-pce" }] },
  { date: "January 13", title: "December consumer prices", cites: [{ c: "next-cpi" }] },
  { date: "January 14", title: "December wholesale prices", cites: [{ c: "next-cpi" }] },
  { date: "January 26-27", title: "The Fed's next rate decision", cites: [{ c: "next-fomc" }], current: true },
];

export const subjectFigure = { label: "Wholesale prices, 12 months to November 2026", value: "5.7%" };
