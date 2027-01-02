export const event = {
  slug: "military-draft/2026-12-18-automatic-draft-registration-begins",
  title: "US now registers men 18 to 25 for the draft automatically",
  dek: "There is no draft, and only Congress could open the way to one, but the law already lets the Pentagon use the list to recruit.",
  name: "Automatic draft registration takes effect",
  date: "2026-12-18",
  updated: "2027-01-02",
  kpis: [],
};

// Active-duty troops by year, without the Coast Guard: claim force-by-year. Before 1980 each
// total is the sum of the four branches in usafacts-branches; from 1980 it is usafacts-totals.
export const force = [
  [1960, 2476435], [1961, 2483771], [1962, 2807819], [1963, 2699677], [1964, 2687409],
  [1965, 2655389], [1966, 3094058], [1967, 3376880], [1968, 3547902], [1969, 3460162],
  [1970, 3066294], [1971, 2714727], [1972, 2323079], [1973, 2252787], [1974, 2162005],
  [1975, 2128120], [1976, 2081910], [1977, 2074543], [1978, 2062404], [1979, 2027494],
  [1980, 2050627], [1981, 2082560], [1982, 2108612], [1983, 2123349], [1984, 2138157],
  [1985, 2151032], [1986, 2169112], [1987, 2174217], [1988, 2138213], [1989, 2130229],
  [1990, 2043705], [1991, 1985555], [1992, 1807177], [1993, 1705103], [1994, 1608829],
  [1995, 1536138], [1996, 1473830], [1997, 1438225], [1998, 1406787], [1999, 1383440],
  [2000, 1383214], [2001, 1400379], [2002, 1420620], [2003, 1437450], [2004, 1424787],
  [2005, 1386407], [2006, 1385870], [2007, 1378769], [2008, 1401079], [2009, 1418813],
  [2010, 1430552], [2011, 1424317], [2012, 1400535], [2013, 1382684], [2014, 1338487],
  [2015, 1313940], [2016, 1301308], [2017, 1307366], [2018, 1317325], [2019, 1339036],
  [2020, 1346651], [2021, 1348479], [2022, 1317067], [2023, 1273079], [2024, 1267738],
  [2025, 1285084],
];

export const forceMarks = [
  { year: 1968, label: "Vietnam War peak", value: "3.5 million", anchor: "start", dx: 20, dy: -10 },
  { year: 1973, label: "The draft ends", value: "2.25 million", anchor: "start", dx: 12, dy: -26 },
  { year: 2000, label: "After the Cold War", value: "1.38 million", anchor: "middle", dx: 14, dy: -32, wideOnly: true },
  { year: 2025, label: "September 2025", value: "1.29 million", anchor: "end", dx: 0, dy: -32 },
];

// Claim ids: who the list covers, and whom it leaves off.
export const onList = ["immigrants-on", "covers-undocumented", "disabled"];
export const offList = ["women-exempt", "temporary-visa"];

// The order of a call-up by age: claims lottery and call-order.
export const callOrder = ["Turning 20 that year", "21 to 25", "19", "18"];

// Claim ids whose short form reads "situation: what would happen".
export const excused = ["student-high-school", "student-college", "hardship", "co", "ministers", "family-loss", "unfit"];

export const timeline = [
  { date: "1973", c: "inductions-ended" },
  { date: "1975", c: "registration-stopped" },
  { date: "1980", c: "carter-1980" },
  { date: "2020", c: "student-aid-2020" },
  { date: "2024", c: "dropped-2024" },
  { date: "December 18, 2025", c: "signed" },
  { date: "July 23, 2026", c: "rule-withdrawn" },
  { date: "December 18, 2026", c: "duty-moved" },
  { date: "January 1, 2027", c: "agency-says-registered", current: true },
];

// Share of eligible men registered, each year with its claim.
export const rates = [
  { year: 2019, pct: 92, c: "rate-2019" },
  { year: 2023, pct: 84, c: "rate-fell" },
  { year: 2024, pct: 81, c: "rate-fell" },
  { year: 2025, pct: 78.7, c: "rate-fell" },
];
