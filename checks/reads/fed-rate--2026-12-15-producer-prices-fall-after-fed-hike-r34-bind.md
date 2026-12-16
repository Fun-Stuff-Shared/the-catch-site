# Bind check

5 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. The war with Iran drove gas prices up after it began in February. They peaked in May and have been falling since September, and in November that drop pulled wholesale prices, what businesses get for what they sell, down 0.1%. But other prices kept climbing as fast as they did in October, so the relief at the pump is hiding inflation that has not eased. Wholesale prices can give an early look at where store prices are headed.

- attribution: name 'the Associated Press' and an attribution verb
  claim war-start: The war with Iran began on February 28, 2026.
  claim war-gas: The Iran war drove up gas and diesel prices, and with them energy prices and broader measures of inflation; costs for crude oil and fuel have since fallen from their highs.
  claim gas-path: Gasoline was $2.94 a gallon the week before the war, hit $4.50 on May 11, the highest weekly price this year, was $4.48 on September 21 and has fallen every week since, and was $4.15 on November 2, the day before the election.
  claim gas-now: Regular gasoline averaged $3.39 a gallon on December 14.
  claim ppi-fell: Wholesale prices, the producer price index for final demand, fell 0.1 percent in November, seasonally adjusted.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim goods-services: Goods prices fell 1.4 percent while services rose 0.5 percent.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.
  claim ppi-12mo: Over the 12 months to November, wholesale prices rose 5.7 percent, unadjusted.
  claim ppi-oct-revised: October's 12-month rise was first published as 6.5 percent and now stands at 6.3 percent after revision, the same as September.
  claim ap-pipeline: AP says wholesale prices can offer an early look at where consumer inflation might be headed.

B5. Gas got cheaper even though the war goes on, mainly because refineries are running at the highest rate for any November on record and Americans buy less gasoline in winter. But attacks and constrained shipping through the Strait of Hormuz helped push oil back up in early December. And gas stations' margins, the gap between what they charge and what they pay for fuel, jumped in November. When crude oil plunged in 2014, stations were slow to pass the lower prices on to drivers.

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

5 blocks checked; 2 likely to fail bind; 0.388s. Advisory only; no blocks recorded as bound.

## Must be fixed

- none

## For the author to judge

- "The war with Iran drove gas prices up after it began in February. They peaked in May and have been falling since Septemb" (status, claim ap-pipeline): AP's statement that wholesale prices can offer an early look at where consumer inflation might be headed is given as the page's own flat fact about store prices. (again; flagged in r33: The block says gas prices peaked in May, but the claim only gives May 11 at $4.50 as the highest weekly price this year and does not describe a peak followed by falling since September.; AP's statement that wholesale prices can offer an early look at consumer inflation is stated as the page's own flat fact about store prices.)

## Previously flagged

- "The war with Iran drove gas prices up after it began in February. They peaked in May and have been falling since Septemb": flagged in r33: The block says gas prices peaked in May, but the claim only gives May 11 at $4.50 as the highest weekly price this year and does not describe a peak followed by falling since September.; AP's statement that wholesale prices can offer an early look at consumer inflation is stated as the page's own flat fact about store prices.; still flagged
- "The White House says inflation is on target. The Fed, which raised rates on December 9, says it remains elevated, and mo": flagged in r33: The White House's claim is not distinguished clearly, but more importantly the block says Fed officials judge rates should be higher, which the claim supports; no issue beyond that.; now resolved
- "The Fed's increase reaches people through what they owe. Most credit cards have the prime rate built into their variable": flagged in r33: Warsh's statement that mortgages follow the 10-year Treasury yield is presented as the page's own fact, with Warsh credited only for the yield barely moving.; now resolved
- "Gas got cheaper even though the war goes on, mainly because refineries are running at the highest rate for any November ": flagged in r33: The text says gas station margins widened in November in a way that implies a broader trend, whereas the claim covers one month's rise in fuel retail margins.; now resolved

BOUND
