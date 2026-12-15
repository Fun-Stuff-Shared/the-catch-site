# Bind check

6 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. Gas pulled wholesale prices down, but other prices kept rising, and Fed officials still signal more increases

- attribution: name "Fed officials' projections of appropriate policy" and an attribution verb
- attribution: name 'Lisa Cook, Fed governor, as Reuters reports' and an attribution verb
  claim ppi-fell: Wholesale prices, the producer price index for final demand, fell 0.1 percent in November, seasonally adjusted.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.
  claim dots-2027: Seventeen of 18 officials judge the right rate at the end of 2027 to be higher than today's; one puts it half a point lower.
  claim cook-more: Governor Lisa Cook says "two or three more hikes are in order."

B6. Goods prices fell while services rose. Gasoline prices at the producer level fell 15.6% in November, which accounts for more than 80 percent of the fall in goods prices. Underlying prices, which leave out food, energy and the markups stores and wholesalers earn, rose 0.4%, the same pace as in October, and are up 4.9% over the past year. Over the year all wholesale prices are up 5.7%, down from a revised 6.3% in October. Wholesale prices can give an early look at where consumer prices might be headed.

- attribution: name 'the Associated Press' and an attribution verb
  claim goods-services: Goods prices fell 1.4 percent while services rose 0.5 percent.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.
  claim ppi-12mo: Over the 12 months to November, wholesale prices rose 5.7 percent, unadjusted.
  claim ppi-oct-revised: October's 12-month rise was first published as 6.5 percent and now stands at 6.3 percent after revision, the same as September.
  claim ap-pipeline: AP says wholesale prices can offer an early look at where consumer inflation might be headed.

6 blocks checked; 2 likely to fail bind; 0.006s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "Wholesale prices, what businesses get for the goods and services they sell, dipped 0.1% in November as gasoline got chea" (scope, claim core-ppi): The 0.4 percent rise covers only prices outside food, energy and trade services, but 'most other things' reads as nearly everything besides gasoline rising at that pace.
- "Drivers are paying less for gas than in the fall, but wholesale prices for most other things are still climbing. Borrowi" (scope, claim core-ppi): 'Wholesale prices for most other things are still climbing' widens a 0.4 percent rise in prices outside food, energy and trade services into most wholesale prices.
- "Drivers are paying less, but borrowers with credit cards and home-equity lines are paying more after the Fed's December " (scope, claim prime-rate): The claim says only most credit cards have a variable rate tied to prime, but the block says borrowers with credit cards are paying more, so a reader would think every cardholder's rate went up.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
