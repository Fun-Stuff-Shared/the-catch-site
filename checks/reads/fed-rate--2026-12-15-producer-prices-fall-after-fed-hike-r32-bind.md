# Bind check

9 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B2. The Fed raised rates on December 9 because inflation remains elevated; President Trump says there is "no real inflation" and wants a "giant" cut.

- quotes: no real inflation; giant
  claim fed-hike: On December 9 the Fed raised its rate a quarter point to 4 to 4¼ percent, 12 to 0, saying inflation remains elevated.
  claim trump-no-inflation: Trump wrote on December 6: "THERE IS NO REAL INFLATION, THERE IS DEFLATION." and "WE DON’T NEED A LITTLE RATE CUT, WE NEED A GIANT ONE".

B3. The war with Iran drove gas prices up after it began in February. They peaked in May and have been falling since September, and in November that drop pulled wholesale prices, what businesses get for what they sell, down 0.1%. But other prices kept climbing as fast as they did in October, so the relief at the pump is hiding inflation that has not eased. Wholesale prices give an early look at where store prices are headed.

- attribution: name 'the Associated Press' and an attribution verb
  claim war-start: The war with Iran began on February 28, 2026.
  claim war-gas: The Iran war drove up gas and diesel prices, and with them energy prices and broader measures of inflation; costs for crude oil and fuel have since fallen from their highs.
  claim gas-path: Gasoline was $2.94 a gallon the week before the war, hit $4.50 in May, was $4.48 on September 21, and was $4.15 on November 2, the day before the election.
  claim gas-now: Regular gasoline averaged $3.39 a gallon on December 14.
  claim ppi-fell: Wholesale prices, the producer price index for final demand, fell 0.1 percent in November, seasonally adjusted.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim goods-services: Goods prices fell 1.4 percent while services rose 0.5 percent.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.
  claim ppi-12mo: Over the 12 months to November, wholesale prices rose 5.7 percent, unadjusted.
  claim ppi-oct-revised: October's 12-month rise was first published as 6.5 percent and now stands at 6.3 percent after revision, the same as September.
  claim ap-pipeline: AP says wholesale prices can offer an early look at where consumer inflation might be headed.

B6. Gas got cheaper even though the war goes on, mainly because refineries are running at the highest rate for any November on record and Americans buy less gasoline in winter. But attacks and constrained shipping through the Strait of Hormuz helped push oil back up in early December. And gas stations have been widening their margins, the gap between what they charge and what they pay for fuel, as they did when crude oil plunged in 2014, when they were slow to pass the lower prices on to drivers.

- tokens: Americans
  - Americans: warsh-presser-dec-2026: among the most regressive and unfair burdens for our fellow Americans.
  - Americans: reuters-fed-officials-2026-12-11: Are there red flags in the economy about what hikes in particular could mean for ordinary Americans?
  - Americans: benzinga-farm-bill-2026-12-15: Farm Bill, saying, "Trump and the GOP drove up food costs and slashed SNAP benefits for millions of Americans."
- attribution: name 'Reuters' and an attribution verb
  claim war-start: The war with Iran began on February 28, 2026.
  claim oil-why: Reuters reports that oil prices fell in November, their first monthly drop since June, as Middle East producers kept exporting crude despite the war.
  claim eia-gas-why: Pump prices are falling this quarter mainly because refineries are running hard, at 96 percent in November, the highest for any November on record, and because demand for gasoline is lower in winter.
  claim energy-drop: Energy prices at the wholesale level fell 6.8 percent, and crude oil 13.0 percent.
  claim eia-oil-fragile: Oil's fall in early November came partly from October exports refilling depleted stocks; the Energy Information Administration estimates that shut-ins rose in November; and attacks on oil infrastructure and constrained flows through the Strait of Hormuz helped push Brent back above its November average in the first week of December.
  claim oil-demand: The Energy Information Administration expects world oil use to fall 2.3 million barrels a day this year, mostly from China and the war-hit Middle East.
  claim fuel-margins: Over 40 percent of the rise in services prices came from margins for fuel and lubricant retailing, which rose 27.4 percent; BLS measures a retail margin as the selling price minus what it would cost to replace the same item.
  claim trade-margins-up: Margins on goods sold to final buyers by wholesalers and retailers rose 0.8 percent in November.
  claim trade-margin-def: A trade margin in the wholesale index is the gap between what a seller charges and what it pays to replace the item, not its profit.
  claim gas-margins-history: When crude oil plunged in late 2014, gas stations' margins spiked because stations were slow to pass the lower prices on to drivers.

B8. Governor Lisa Cook says "two or three more hikes are in order."

- attribution: name "Fed officials' projections of appropriate policy" and an attribution verb
  claim cook-more: Governor Lisa Cook says "two or three more hikes are in order."
  claim projections-path: Officials' median judgment of the right rate is 4.6 percent at the end of 2027 and 4.1 percent at the end of 2028; these are year-end judgments, not a forecast of when rates first fall.
  claim dots-2027: Seventeen of 18 officials judge the right rate at the end of 2027 to be higher than today's; one puts it half a point lower.

9 blocks checked; 4 likely to fail bind; 0.412s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "The Fed's increase reaches people through what they owe. Most credit cards have the prime rate built into their variable" (status, claim mortgage-tenyear): Warsh's statement that the 10-year Treasury yield is the benchmark for 30-year mortgages is presented as the page's own fact ('they follow the 10-year Treasury yield'), with Warsh credited only for the yield having barely moved.
- "The war with Iran drove gas prices up after it began in February. They peaked in May and have been falling since Septemb" (beyond, claim gas-path): The claim gives $4.50 in May and $4.48 on September 21 but never says May was the peak, so the reader is told gas topped out in May on no record.
- "The White House says inflation is on target. Most Fed officials disagree: they judge that rates should be higher at the " (beyond, claim dots-2027): The officials' projections only put the 2027 rate above today's; nothing in the claim says they disagree with the White House that inflation is on target.
- "Gas got cheaper even though the war goes on, mainly because refineries are running at the highest rate for any November " (scope, claim fuel-margins): The claim is one month's 27.4 percent rise in fuel-retail margins in November, but 'have been widening' tells the reader it is a trend running over time.

## For the author to judge

- "The war with Iran drove gas prices up after it began in February. They peaked in May and have been falling since Septemb" (status, claim ap-pipeline): AP only said wholesale prices can offer an early look at where consumer inflation might be headed, but the page states flatly that they give an early look at where store prices are headed.

## Previously flagged

- "Governor Christopher Waller says a cut late next year will depend on the data: easing tariff effects, lower oil prices o": flagged in r27: Barkin's second condition was AI putting more people out of work than expected and spending pulling back; the page drops the spending pullback, so the reader would think job losses alone would turn the Fed's attention to jobs.; now resolved

NOT BOUND
