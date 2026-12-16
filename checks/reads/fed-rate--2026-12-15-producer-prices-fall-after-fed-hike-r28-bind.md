# Bind check

5 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. The war with Iran, which began in February, drove gas prices up; they peaked in May and have been falling since September. The White House says inflation is on target. The latest report on wholesale prices, what businesses get for the goods and services they sell, shows cheaper gasoline pulled them down 0.1% in November, while prices outside food, energy and store markups kept rising at October's pace. Wholesale prices can give an early look at where store prices are headed.

- attribution: name 'the Associated Press' and an attribution verb
  claim war-start: The war with Iran began on February 28, 2026.
  claim war-gas: The Iran war drove up gas and diesel prices, and with them energy prices and broader measures of inflation; costs for crude oil and fuel have since fallen from their highs.
  claim gas-path: Gasoline was $2.94 a gallon the week before the war, hit $4.50 in May, was $4.48 on September 21, and was $4.15 on November 2, the day before the election.
  claim gas-now: Regular gasoline averaged $3.39 a gallon on December 14.
  claim wh-case: The White House says inflation is on target: consumer prices fell in November for the first time since June, and inflation has run at 1.9 percent over the past six months.
  claim ppi-fell: Wholesale prices, the producer price index for final demand, fell 0.1 percent in November, seasonally adjusted.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim goods-services: Goods prices fell 1.4 percent while services rose 0.5 percent.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.
  claim ap-pipeline: AP says wholesale prices can offer an early look at where consumer inflation might be headed.
  claim ppi-12mo: Over the 12 months to November, wholesale prices rose 5.7 percent, unadjusted.
  claim ppi-oct-revised: October's 12-month rise was first published as 6.5 percent and now stands at 6.3 percent after revision, the same as September.

B2. Most Fed officials judge that rates should be higher at the end of 2027 than they are now, while President Trump wants a "giant" rate cut. Prices had already cost Republicans: in AP's voter poll, voters blamed Trump for his tariffs, his war with Iran and his unkept promise to bring down prices, and Republicans lost the midterms in November. The Fed's next decision is in late January.

- quotes: giant
  claim dots-2027: Seventeen of 18 officials judge the right rate at the end of 2027 to be higher than today's; one puts it half a point lower.
  claim trump-no-inflation: Trump wrote on December 6: "THERE IS NO REAL INFLATION, THERE IS DEFLATION." and "WE DON’T NEED A LITTLE RATE CUT, WE NEED A GIANT ONE".
  claim ap-voter-prices: AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms; voters blamed Trump for his tariffs, his war in Iran and his unkept promise to bring down prices; about two-thirds said his policies had made the economy worse; and slightly more voters called government corruption crucial to their vote than the cost of living.
  claim next-fomc: The Fed's next rate decision is at its January 26-27 meeting.

B4. Gas got cheaper even though the war goes on. The Energy Information Administration says refineries are running at the highest rate for any November on record, and Americans buy less gasoline in winter. The agency says supply from the Gulf remains exposed: attacks and constrained shipping through the Strait of Hormuz helped push oil back up in early December.

- tokens: Americans; Gulf
  - Americans: warsh-presser-dec-2026: among the most regressive and unfair burdens for our fellow Americans.
  - Americans: reuters-fed-officials-2026-12-11: Are there red flags in the economy about what hikes in particular could mean for ordinary Americans?
  - Americans: benzinga-farm-bill-2026-12-15: Farm Bill, saying, "Trump and the GOP drove up food costs and slashed SNAP benefits for millions of Americans."
  - Gulf: eia-gas-weekly-2026-12-14: | Gulf Coast (PADD3) | 3.065 | 3.003 | 2.944 | 0.382 | 0.452 | -0.059 |
  - Gulf: eia-steo-2026-12: 19.2 billion cubic feet per day in 2027, up 27% from 2025, supported by the scheduled startup of three Gulf Coast export facilities during 2027.
  - Gulf: rs-oil-2026-12-15: But barring escalation in the Gulf or another unforeseen disruption, prices of oil and gasoline should continue to drop modestly in the new year.
- attribution: name 'Reuters' and an attribution verb
  claim war-start: The war with Iran began on February 28, 2026.
  claim oil-why: Reuters reports that oil prices fell in November, their first monthly drop since June, as Middle East producers kept exporting crude despite the war.
  claim eia-gas-why: The Energy Information Administration says pump prices are falling this quarter mainly because refineries are running hard, at 96 percent in November, the highest for any November on record, and because demand for gasoline is lower in winter.
  claim energy-drop: Energy prices at the wholesale level fell 6.8 percent, and crude oil 13.0 percent.
  claim eia-oil-fragile: The Energy Information Administration says oil's fall in early November came partly from October exports refilling depleted stocks, estimates that shut-ins rose in November, and says attacks on oil infrastructure and constrained flows through the Strait of Hormuz helped push oil back up in early December.
  claim oil-demand: The Energy Information Administration expects world oil use to fall 2.3 million barrels a day this year, mostly from China and the war-hit Middle East.

5 blocks checked; 3 likely to fail bind; 0.446s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "Gas got cheaper even though the war goes on. The Energy Information Administration says refineries are running at the hi" (beyond, claim eia-oil-fragile): The claim does not say the EIA called Gulf supply 'exposed'; the sentence gives the agency an assessment of continuing vulnerability that the claim doesn't hold. (again; flagged in r27: The claim that attacks and constrained shipping through the Strait of Hormuz pushed oil back up in early December is the EIA's account, but the sentence states it as established fact with no attribution.)
- "Most Fed officials judge that rates should be higher at the end of 2027 than they are now, while President Trump wants a" (status, claim ap-voter-prices): The page states as fact that prices cost Republicans the midterms, but the claim is AP's reading of its voter poll, which says only that Trump's failure to tame inflation weighed on Republicans, who lost.

## For the author to judge

- none

## Previously flagged

- "The Fed's increase reaches people through what they owe. Most credit cards have the prime rate built into their variable": flagged in r27: The reader would believe savings rates barely rose after the Fed's increase, but the cited figure comes from end-of-October data published November 16, before the increase, and no claim says how savings rates changed.; now resolved
- "Gas got cheaper even though the war goes on. The Energy Information Administration says refineries are running at the hi": flagged in r27: The claim that attacks and constrained shipping through the Strait of Hormuz pushed oil back up in early December is the EIA's account, but the sentence states it as established fact with no attribution.; still flagged

NOT BOUND
