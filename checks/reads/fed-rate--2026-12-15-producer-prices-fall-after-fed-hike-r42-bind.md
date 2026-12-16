# Bind check

2 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. Other prices are rising for three reasons. First, the war's fuel costs are spreading: higher fuel prices work their way into the price of other goods and services, over about a year and a half by a Fed staff study's estimate. Second, tariffs raised the price of imports, though Minneapolis Fed economists put their effect on inflation at a few tenths of a point as of July, and John Williams, president of the New York Fed, says it has largely faded. Third, computers and electronic components got more expensive as tech companies build data centers for AI.

- tokens: 3; 1
  - 3: bls-ppi-2026-11: services also moved higher, 0.3 percent and 0.9 percent, respectively.
  - 3: bls-ppi-2026-11-tables: 3.0
  - 3: bls-ppi-2026-10: The Producer Price Index for final demand rose 0.3 percent in October, seasonally adjusted, the
  - 1: bls-ppi-2026-11: The Producer Price Index for final demand fell 0.1 percent in November, seasonally adjusted, the
  - 1: bls-ppi-2026-11-tables: The Producer Price Index for final demand fell 0.1 percent in November, seasonally adjusted, the U.S.
  - 1: bls-ppi-2026-10: Final demand prices advanced 1.4 percent in
- attribution: name 'Neel Kashkari, on Face the Nation' and an attribution verb
  claim war-gas: The Iran war drove up gas and diesel prices, and with them energy prices and broader measures of inflation; costs for crude oil and fuel have since fallen from their highs.
  claim fed-note-passthrough: A Fed staff study estimates that higher prices for refined petroleum products pass into core PCE prices (the PCE price index outside food and energy) over about a year and a half; they had already added about 0.4 point to core PCE inflation through September and, on EIA's forecast, would raise the core PCE price level a little more into 2027.
  claim kashkari-oil: Minneapolis Fed president Neel Kashkari says oil prices are flowing through to other goods and services, and hopes that reverses now that oil is falling.
  claim intermediate-services: Prices for services businesses buy as inputs to production rose 7.5 percent over the year, the most since 2022.
  claim tariffs-mpls: Minneapolis Fed economists estimated tariffs were adding 0.2 to 0.4 point to core PCE inflation (the PCE price index outside food and energy) as of July; a price swing in video and information processing equipment, which they tie mainly to AI demand, added about 0.4 point more.
  claim williams-causes: New York Fed president John Williams blames tariffs, Middle East energy and AI demand, says tariff effects have largely abated, and expects inflation just above 2 percent next year.
  claim ap-ai-demand: AI investment is pushing up prices of computers and electronic components as tech companies build data centers; wholesale prices of computers and computer equipment rose 6.3 percent from October, and electronic components and accessories 12.3 percent.
  claim chips-up: Prices for printed circuit assemblies, boards, modules and modems, counted together, rose 31.2 percent in November.

B2. More of those costs may still reach store shelves. The Fed staff study expects the fuel effect to keep building into 2027, and Thomas Barkin, president of the Federal Reserve Bank of Richmond, expects businesses to push through price increases early next year, from fuel and freight to chips and steel.

- tokens: Federal Reserve Bank
  - Federal Reserve Bank: fomc-projections-dec-2026: Federal Reserve Bank and Branch Directors
  - Federal Reserve Bank: fed-h15-2026-12-14: Users can access data and expanded download options through the Federal Reserve Bank of St.
  - Federal Reserve Bank: fed-g19-2026-10: Users can access data and expanded download options through the Federal Reserve Bank of St.
- attribution: name "a Federal Reserve staff economist's note, December 11 (not the Board's view)" and an attribution verb
- attribution: name 'Thomas Barkin, Richmond Fed president, as Reuters reports' and an attribution verb
  claim fed-note-passthrough: A Fed staff study estimates that higher prices for refined petroleum products pass into core PCE prices (the PCE price index outside food and energy) over about a year and a half; they had already added about 0.4 point to core PCE inflation through September and, on EIA's forecast, would raise the core PCE price level a little more into 2027.
  claim barkin-passthrough: Richmond Fed president Thomas Barkin expects businesses to push through price increases in the first quarter, from fuel and freight to chips and steel.
  claim pc-ppi: Prices domestic producers get for goods and services bound for consumers, sold directly or through stores, are up 5.6 percent over the year; outside food, energy and trade services, 4.3 percent. BLS says this part of the index most closely aligns with consumer prices; it includes some purchases paid by employers or government, such as medical care.
  claim ppi-cpi-differ: The producer and consumer indexes measure different things: the producer index leaves out imports and owners' equivalent rent, the CPI's biggest item, which the consumer index counts.

2 blocks checked; 2 likely to fail bind; 0.649s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "Other prices are rising for three reasons. First, the war's fuel costs are spreading: higher fuel prices work their way " (beyond): The page says tariffs raised the price of imports, as its own fact. None of the cited claims says that; they hold only the Minneapolis Fed's estimate of the effect on core PCE inflation and Williams's view. (again; flagged in r41: The Minneapolis Fed estimate of a few tenths of a point is in the present tense, so a reader would take it as a current figure, when it was an estimate as of July.)
- "More of those costs may still reach store shelves. The Fed staff study expects the fuel effect to keep building into 202" (scope, claim fed-note-passthrough): The study's finding that the fuel effect will keep building into 2027 rests on data through September and an EIA forecast, from before November's fuel drop. The block gives it as the study's current expectation, so a reader would think it still holds after fuel prices fell. (again; flagged in r41: Barkin's expectation that businesses will pass on price increases in the first quarter is stated as the page's own fact: 'More of those costs are still to reach store shelves.')

## For the author to judge

- none

## Previously flagged

- "Other prices are rising for three reasons. First, the war's fuel costs are spreading: higher fuel prices work their way ": flagged in r41: The Minneapolis Fed estimate of a few tenths of a point is in the present tense, so a reader would take it as a current figure, when it was an estimate as of July.; still flagged
- "More of those costs may still reach store shelves. The Fed staff study expects the fuel effect to keep building into 202": flagged in r41: Barkin's expectation that businesses will pass on price increases in the first quarter is stated as the page's own fact: 'More of those costs are still to reach store shelves.'; still flagged

NOT BOUND
