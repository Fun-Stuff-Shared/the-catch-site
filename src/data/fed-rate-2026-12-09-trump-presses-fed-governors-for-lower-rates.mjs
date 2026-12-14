// Every number here is printed on an admitted record or computed from one.
// Debt: treasury-debt-to-penny-2026-12-07 (tot_pub_debt_out_amt 40826839250853.76; debt_held_public_amt 33054156790911.22).
// Repricing within a year: treasury-mspd-2026-11 (Bills 7608235.5302 and Floating Rate Notes 682718.2768, millions).
// CPI: bls-cpi-2026, September 2026 336.940 against September 2025 324.800.
// CPI, November: bls-cpi-2026-11 (USDL-26-1764), as the release prints them.
// CBO: cbo-rules-of-thumb-2026, $60 billion in 2036 for 0.1 point, scalable to 1 point.
const totalDebt = 40826839250853.76;
const publicDebt = 33054156790911.22;
const billsAndFrn = (7608235.5302 + 682718.2768) * 1e6;
const point = (stock) => stock / 100;
const billions = (x) => `$${Math.round(x / 1e9)} billion`;
const trillions = (x) => `$${(x / 1e12).toFixed(2)} trillion`;
const cpi = ((336.940 / 324.800 - 1) * 100).toFixed(1);
if (cpi !== "3.7") throw new Error("CPI does not match the records");
const cbo2036 = 60 * 10;

export const n = {
  cpi: `${cpi}%`,
  cpiNov: "3.7%",
  cpiNovMonth: "0.1%",
  gasNovMonth: "8.6%",
  coreCpiNovMonth: "0.2%",
  coreCpiNov: "2.9%",
  pce: "3.8%",
  corePce: "3.3%",
  totalDebt: trillions(totalDebt),
  publicDebt: trillions(publicDebt),
  billsAndFrn: trillions(billsAndFrn),
  pointAll: billions(point(totalDebt)),
  pointPublic: billions(point(publicDebt)),
  pointFirstYear: billions(point(billsAndFrn)),
  cbo2036: `$${cbo2036} billion`,
  cboTenth: "$60 billion",
  cboDecade: "$379 billion",
  gdpQ3: "4.3%",
  sep2026: "2.9%",
  sep2027Rate: "4.6",
  rateNow: "4.1",
};

export const event = {
  slug: "fed-rate/2026-12-09-trump-presses-fed-governors-for-lower-rates",
  title: "Trump pressed the Fed to cut rates, saying there is “no inflation”; the Fed raised 12-0, calling inflation “elevated”",
  dek: `An aide emailed members of the Fed's board a message from Trump on December 5, according to people familiar with it; the message says every point of interest costs the U.S. $660 billion. On December 9 the Fed's rate committee voted 12-0 to raise its rate, and the median of its officials' projections has the rate rising from 4.1 percent at the end of 2026 to 4.6 percent at the end of 2027.`,
  name: "Trump's email to Fed governors and the December rate rise",
  date: "2026-12-09",
  updated: "2026-12-11",
  kpis: [
    { value: "12-0", label: "vote to raise the Fed's rate a quarter point, to 4 to 4¼ percent", cites: [{ c: "fed-raised-12-0" }] },
    { value: n.cpiNov, label: `rise in U.S. consumer prices over the year to November on the CPI; on PCE, the measure the Fed's 2% goal uses, ${n.pce} to October`, cites: [{ c: "cpi-nov" }, { c: "fed-goal-pce" }, { c: "pce-oct" }] },
    { value: "4 of 8", label: "foreign rates on Trump's chart that were out of date when the email went out", cites: [{ c: "four-of-eight" }, { c: "chart-dated" }] },
  ],
};

// The chart's nine bars against each central bank's own rate and each economy's latest consumer-price reading.
// Each row cites the claim that holds its numbers.
export const chartRows = [
  { economy: "United States", chart: "3.75%", actual: "3.75–4.00% (4.00–4.25% from Dec. 10)", inflation: "CPI 3.7% (Nov.)", c: ["old-us-range", "fed-raised-12-0", "cpi-nov"] },
  { economy: "China", chart: "3.00%", actual: "1.25% overnight operations; 3.0% is the loan prime rate", inflation: "CPI 0.6% (Nov.)", c: ["china-rate"], flag: true },
  { economy: "South Korea", chart: "3.00%", actual: "3.25% since Nov. 26", inflation: "CPI 2.7% (Nov.)", c: ["korea-rate"], flag: true },
  { economy: "New Zealand", chart: "2.75%", actual: "2.75%; 3% from Dec. 9", inflation: "CPI 3.7% (Sept. quarter)", c: ["nz-rate"] },
  { economy: "Euro area", chart: "2.50%", actual: "2.50% since Sept. 16", inflation: "HICP 3.7% (Nov., flash)", c: ["euro-rate"] },
  { economy: "Canada", chart: "2.25%", actual: "2.50% from Oct. 29; 2.75% from Dec. 10", inflation: "CPI 3.1% (Oct.)", c: ["canada-rate"], flag: true },
  { economy: "Sweden", chart: "1.75%", actual: "2.00% since Nov. 11", inflation: "CPI 1.9% (Nov.)", c: ["sweden-rate"], flag: true },
  { economy: "Japan", chart: "1.00%", actual: "around 1.25% since Sept. 24", inflation: "CPI 2.3% (Oct.)", c: ["japan-rate"], flag: true },
  { economy: "Switzerland", chart: "0.00%", actual: "0%", inflation: "CPI 1.4% (Nov.)", c: ["swiss-rate"] },
];

export const higherRows = [
  { economy: "Brazil", rate: "13.75%" },
  { economy: "Mexico", rate: "6.25%" },
  { economy: "India", rate: "6.00%" },
  { economy: "Australia", rate: "4.85%" },
  { economy: "United Kingdom", rate: "4%" },
];

export const subjectFigure = { label: "Fed target range after December 9, 2026", value: "4.00–4.25%" };

// The series chart, extended from the September story's path with the December 10 change (fed-openmarket-rates: "December 10 25 0 4.00-4.25").
import { ratePath as septemberPath } from "./fed-rate-2026-09-16-unanimous-quarter-point-hike.mjs";
export const ratePath = {
  start: septemberPath.start,
  changes: [...septemberPath.changes, { date: "2026-12-10", value: 4.25 }],
  end: { date: "2026-12-10", value: 4.25 },
};
