# Bind check

2 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. Wholesale prices, what businesses get for the goods and services they sell, fell 0.1% in November as gasoline got cheaper. They can give an early look at where consumer prices might be headed. On December 9 the Fed raised its key rate a quarter point, to 4 to 4¼ percent, saying inflation remains elevated. Over the past year wholesale prices are up 5.7%, down from a revised 6.3% in October. Most Fed officials judge that rates should be higher at the end of next year than they are now, and the Fed makes its next rate decision in late January.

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

B2. AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms in November; slightly more voters called government corruption crucial to their vote than the cost of living. Chuck Schumer, the Senate Democratic leader, names tariff cuts as quick relief and restoring tax credits for solar and wind power as a way to lower electric bills. Sen. Bill Cassidy, a Louisiana Republican, says voters who feel the economy is not working for them are right. In CNBC's December survey, 73 percent of registered voters disapproved of Trump's handling of inflation and the cost of living.

- tokens: Senate Democratic
  - Senate Democratic: hill-farm-bill-2026-12-14: Senate Democratic Leader Chuck Schumer (N.Y.) last week urged his colleagues to support the measure.
  claim ap-voter-prices: AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms; about two-thirds of voters said his policies had made the economy worse, and slightly more voters called government corruption crucial to their vote than the cost of living.
  claim democrats-push: Schumer names tariff cuts as quick price relief and restoring solar and wind tax credits as a way to lower electric bills.
  claim cassidy-prices: Republican Sen. Bill Cassidy says Americans' sense that the economy is not working for them is correct, but rejects Vance's populist fix.
  claim poll-inflation: 73 percent of registered voters in CNBC's December survey disapprove of Trump's handling of inflation and the cost of living; 24 percent approve.

2 blocks checked; 2 likely to fail bind; 0.713s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms in November; " (beyond): Calls Schumer "the Senate Democratic leader", a title that none of the cited claims holds. (again; flagged in r7: The lead sentence says as fact that prices cost Republicans the election, but the claim is only AP's poll analysis that inflation weighed on Republicans, not that it caused their loss.)

## For the author to judge

- none

## Previously flagged

- "Wholesale prices, what businesses get for the goods and services they sell, fell 0.1% in November as gasoline got cheape": flagged in r7: "Project rates to be higher" reads as a forecast of where rates will go, but the claim is officials' judgment of the right policy rate, which the page itself later says is not a forecast.; now resolved
- "AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms in November; ": flagged in r7: The lead sentence says as fact that prices cost Republicans the election, but the claim is only AP's poll analysis that inflation weighed on Republicans, not that it caused their loss.; still flagged

NOT BOUND
