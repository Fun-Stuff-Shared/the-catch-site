# Bind check

9 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. Wholesale prices, what businesses get for the goods and services they sell, fell 0.1% in November as gasoline got cheaper. They can give an early look at where consumer prices might be headed. On December 9 the Fed raised its key rate a quarter point, to 4 to 4¼ percent, saying inflation remains elevated. Over the past year wholesale prices are up 5.7%, down from a revised 6.3% in October. Most Fed officials project rates to be higher at the end of next year than they are now, and the Fed makes its next rate decision in late January.

- attribution: name 'the Associated Press' and an attribution verb
- attribution: name "Fed officials' projections of appropriate policy" and an attribution verb
  claim ppi-fell: Wholesale prices, the producer price index for final demand, fell 0.1 percent in November, seasonally adjusted.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim ap-pipeline: AP says wholesale prices can offer an early look at where consumer inflation might be headed.
  claim fed-hike: On December 9 the Fed raised its rate a quarter point to 4 to 4¼ percent, 12 to 0, saying inflation remains elevated.
  claim ppi-12mo: Over the 12 months to November, wholesale prices rose 5.7 percent, unadjusted.
  claim ppi-oct-revised: October's 12-month rise was first published as 6.5 percent and now stands at 6.3 percent after revision, the same as September.
  claim dots-2027: Seventeen of 18 officials judge the right rate at the end of 2027 to be higher than today's; one puts it half a point lower.
  claim next-fomc: The Fed's next rate decision is at its January 26-27 meeting.

B4. Prices of computers and electronic components climbed, which AP ties to tech companies building data centers for AI. Part of the rise in services prices came from gas stations' margins, the gap between what a station charges and what it pays for fuel. Those store markups are left out of the 0.4% rise. Stations have done this before: a Labor Department study of 2014, when crude oil also plunged, found they were slow then to pass the lower prices on to drivers.

- attribution: name 'the Associated Press' and an attribution verb
  claim ap-ai-demand: AI investment is pushing up prices of computers and computer equipment (up 6.3 percent) and electronic components and accessories (up 12.3 percent) as tech companies build data centers, AP reports.
  claim fuel-margins: Over 40 percent of the rise in services prices came from margins for fuel and lubricant retailing, which rose 27.4 percent; BLS measures a retail margin as the selling price minus what it would cost to replace the same item.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.
  claim trade-margin-def: A trade margin in the wholesale index is the gap between what a seller charges and what it pays to replace the item, not its profit.
  claim gas-margins-history: When crude oil plunged in late 2014, gas stations' margins spiked because stations were slow to pass the lower prices on to drivers, a BLS study found.

B5. The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, the Labor Department reported, and the White House says inflation has run 1.9% over the past six months. The Fed's 2 percent goal is measured over a year, and on its preferred measure, the PCE price index, prices rose 3.8% in the year to October, still faster than the goal. In November's wholesale report, goods got cheaper mostly because of gasoline, while prices outside food, energy and store markups kept rising at October's pace.

- tokens: Labor Department
  - Labor Department: ap-ppi-2026-12-15: The Labor Department reported Tuesday that its producer price index – which measures inflation before it reaches consumers – dropped 0.1% from October on a 6.8% plunge in energy prices.
  - Labor Department: reuters-ppi-2026-12-15: ce Index for final demand fell 0.1% last month after a downwardly revised 0.1% gain in October, the Labor Department's Bureau of Labor Statistics said on Tuesday.
  - Labor Department: ap-democrats-affordability-2026-12-11: The Labor Department announced Thursday that the consumer price index rose 3.7% in November from a year ago, slower than the previous month but still higher than when Trump took office.
- attribution: name 'the Associated Press' and an attribution verb
  claim trump-disappointed: The day after the increase Trump said he was disappointed and that the Fed had hurt the country.
  claim cpi-nov: Consumer prices fell 0.1 percent in November after seasonal adjustment and are up 3.7 percent over the year; outside food and energy, up 2.9 percent.
  claim wh-case: The White House says consumer prices fell in November for the first time since June and that inflation has run at 1.9 percent over the past six months.
  claim fed-target-yoy: The Fed's 2 percent target is measured over a year.
  claim pce-october: The Fed's preferred measure, the PCE price index, was up 3.8 percent over the year to October, and 3.3 percent outside food and energy, as Warsh cited.
  claim goods-services: Goods prices fell 1.4 percent while services rose 0.5 percent.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.

B6. Prices also cost Republicans at the polls. AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms in November; slightly more voters called government corruption crucial to their vote than the cost of living. Chuck Schumer, the Senate Democratic leader, names tariff cuts as quick relief and restoring tax credits for solar and wind power as a way to lower electric bills. Sen. Bill Cassidy, a Louisiana Republican, says voters who feel the economy is not working for them are right. In CNBC's December survey, 73 percent of registered voters disapproved of Trump's handling of inflation and the cost of living.

- tokens: Senate Democratic
  - Senate Democratic: hill-farm-bill-2026-12-14: Senate Democratic Leader Chuck Schumer (N.Y.) last week urged his colleagues to support the measure.
  claim ap-voter-prices: AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms; about two-thirds of voters said his policies had made the economy worse, and slightly more voters called government corruption crucial to their vote than the cost of living.
  claim democrats-push: Schumer names tariff cuts as quick price relief and restoring solar and wind tax credits as a way to lower electric bills.
  claim cassidy-prices: Republican Sen. Bill Cassidy says Americans' sense that the economy is not working for them is correct, but rejects Vance's populist fix.
  claim poll-inflation: 73 percent of registered voters in CNBC's December survey disapprove of Trump's handling of inflation and the cost of living; 24 percent approve.

9 blocks checked; 4 likely to fail bind; 0.608s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "Wholesale prices, what businesses get for the goods and services they sell, fell 0.1% in November as gasoline got cheape" (status, claim dots-2027): "Project rates to be higher" reads as a forecast of where rates will go, but the claim is officials' judgment of the right policy rate, which the page itself later says is not a forecast.
- "Prices also cost Republicans at the polls. AP's voter poll found that Trump's failure to tame inflation weighed on Repub" (status, claim ap-voter-prices): The lead sentence says as fact that prices cost Republicans the election, but the claim is only AP's poll analysis that inflation weighed on Republicans, not that it caused their loss.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
