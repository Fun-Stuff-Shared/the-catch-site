# Bind check

6 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. The Fed, which raised rates on December 9, says inflation remains elevated; President Trump says there is "no real inflation."

- quotes: no real inflation.
  claim fed-hike: On December 9 the Fed raised its rate a quarter point to 4 to 4¼ percent, 12 to 0, saying inflation remains elevated.
  claim trump-no-inflation: Trump wrote on December 6: "THERE IS NO REAL INFLATION, THERE IS DEFLATION." and "WE DON’T NEED A LITTLE RATE CUT, WE NEED A GIANT ONE".

B4. Most Fed officials judge that rates should be higher at the end of 2027 than they are now, while President Trump wants a "giant" rate cut. AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms in November. The Fed's next decision is January 26-27.

- quotes: giant
  claim dots-2027: Seventeen of 18 officials judge the right rate at the end of 2027 to be higher than today's; one puts it half a point lower.
  claim trump-no-inflation: Trump wrote on December 6: "THERE IS NO REAL INFLATION, THERE IS DEFLATION." and "WE DON’T NEED A LITTLE RATE CUT, WE NEED A GIANT ONE".
  claim ap-voter-prices: AP's voter poll found that Trump's failure to tame inflation weighed on Republicans, who lost the midterms; about two-thirds of voters said his policies had made the economy worse, and slightly more voters called government corruption crucial to their vote than the cost of living.
  claim next-fomc: The Fed's next rate decision is at its January 26-27 meeting.

B5. The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, the Labor Department reported, and the White House says inflation has run 1.9% over the past six months. The Fed's 2 percent goal is measured over a year, and on its preferred measure, the PCE price index, prices rose 3.8% in the year to October, still faster than the goal. In November's wholesale report, goods got cheaper mostly because of gasoline, while prices outside food, energy and store markups kept rising at October's pace.

- tokens: Labor Department
  - Labor Department: ap-ppi-2026-12-15: The Labor Department reported Tuesday that its producer price index – which measures inflation before it reaches consumers – dropped 0.1% from October on a 6.8% plunge in energy prices.
  - Labor Department: reuters-ppi-2026-12-15: ce Index for final demand fell 0.1% last month after a downwardly revised 0.1% gain in October, the Labor Department's Bureau of Labor Statistics said on Tuesday.
  - Labor Department: ap-democrats-affordability-2026-12-11: The Labor Department announced Thursday that the consumer price index rose 3.7% in November from a year ago, slower than the previous month but still higher than when Trump took office.
- attribution: name 'the Associated Press' and an attribution verb
  claim trump-disappointed: The day after the increase Trump said he was disappointed and that the Fed had hurt the country.
  claim cpi-nov: Consumer prices fell 0.1 percent in November after seasonal adjustment and are up 3.7 percent over the year; outside food and energy, up 2.9 percent.
  claim wh-case: The White House says inflation is on target: consumer prices fell in November for the first time since June, and inflation has run at 1.9 percent over the past six months.
  claim fed-target-yoy: The Fed's 2 percent target is measured over a year.
  claim pce-october: The Fed's preferred measure, the PCE price index, was up 3.8 percent over the year to October, and 3.3 percent outside food and energy, as Warsh cited.
  claim goods-services: Goods prices fell 1.4 percent while services rose 0.5 percent.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.

6 blocks checked; 3 likely to fail bind; 1.190s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, the Labor Depa" (beyond, claim cpi-nov): The block says the Labor Department reported the November consumer price figure, but no cited claim names who reported it.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
