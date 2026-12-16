import { readFileSync } from "node:fs";
import { join } from "node:path";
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

const MONTHS = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
const weekly = readFileSync(join(process.cwd(), "data/sources/fed-rate/eia-gas-history.txt"), "utf8")
  .split("\n")
  .filter((line) => /^\| 2026-[A-Z][a-z]{2} \|/.test(line))
  .flatMap((line) => {
    const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
    const month = MONTHS[cells[0].slice(5)];
    const weeks = [];
    for (let k = 1; k + 1 < cells.length; k += 2) {
      const [mm, dd] = cells[k].split("/");
      if (mm !== month) throw new Error(`gas week ${cells[k]} outside ${cells[0]}`);
      weeks.push({ date: `2026-${mm}-${dd}`, value: Number(cells[k + 1]) });
    }
    return weeks;
  });
const at = (date) => {
  const week = weekly.find((w) => w.date === date);
  if (!week) throw new Error(`no gas week ${date}`);
  return week.value;
};
if (at("2026-02-23") !== gas.prewar || at("2026-09-21") !== gas.september || at("2026-11-02") !== gas.election || at("2026-12-14") !== gas.now) throw new Error("gas series does not match the records");
const peakWeek = weekly.reduce((max, w) => (w.value > max.value ? w : max));
if (peakWeek.date !== "2026-05-11") throw new Error("gas peak moved");

export const gasChart = {
  start: weekly[0],
  changes: weekly.slice(1, -1),
  end: weekly.at(-1),
  yRange: [2.4, 5.0],
  ariaLabel: `Weekly U.S. average retail price of regular gasoline, January 5 to December 14, 2026: ${dollars(weekly[0].value)} a gallon in early January, ${dollars(gas.prewar)} in the last reading before the war with Iran began, a peak of ${dollars(peakWeek.value)} on May 11, ${dollars(gas.september)} on September 21, then falling to ${dollars(gas.now)} on December 14.`,
  annotations: [
    { date: "2026-02-23", value: 2.55, text: `War with Iran: ${dollars(gas.prewar)}` },
    { date: peakWeek.date, value: peakWeek.value, text: `May peak: ${dollars(peakWeek.value)}`, anchor: "middle" },
    { date: "2026-09-21", value: gas.september, text: `Falling since September`, anchor: "middle" },
    { date: "2026-12-14", value: 3.05, text: `${dollars(gas.now)} on Dec. 14`, anchor: "end", accent: true },
  ],
};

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
  gasMay: "$4.50",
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
  title: "Wholesale prices dipped in November as gas fell, but other prices kept rising",
  dek: `The Fed raised rates on December 9 because inflation remains elevated; President Trump says there is "no real inflation" and wants a "giant" cut.`,
  name: "November wholesale prices, a week after the Fed's increase",
  date: "2026-12-15",
  updated: "2026-12-15",
  kpis: [
    { value: `-${n.ppiMonth}`, label: "change in wholesale prices in November", cites: [{ c: "ppi-fell" }] },
    { value: n.ppiYear, label: "rise in wholesale prices over the past year", cites: [{ c: "ppi-12mo" }] },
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
