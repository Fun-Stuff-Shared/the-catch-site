# Bind check

5 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B2. Fed officials disagree on whether the pressure fades. John Williams, president of the New York Fed, says the causes are tariffs, Middle East energy and demand from AI, and expects inflation just above the Fed's 2 percent goal next year. Austan Goolsbee, president of the Chicago Fed, worries that inflation that began with a shock to supply is turning into inflation driven by demand.

- attribution: name 'the Associated Press' and an attribution verb
  claim williams-causes: New York Fed president John Williams blames tariffs, Middle East energy and AI demand, says tariff effects have largely abated, and expects inflation just above 2 percent next year.
  claim fed-target-yoy: The Fed's 2 percent target is measured over a year.
  claim goolsbee-shift: Goolsbee said: "I'm ... concerned that what's happening is we're seeing the transformation of supply-shock inflation into demand-driven inflation."

B3. Three days before the Fed's increase, President Trump wrote:

- tokens: 3
  - 3: bls-ppi-2026-11: services also moved higher, 0.3 percent and 0.9 percent, respectively.
  - 3: bls-ppi-2026-11-tables: 3.0
  - 3: bls-ppi-2026-10: The Producer Price Index for final demand rose 0.3 percent in October, seasonally adjusted, the
  claim trump-no-inflation: Trump wrote on December 6: "THERE IS NO REAL INFLATION, THERE IS DEFLATION." and "WE DON’T NEED A LITTLE RATE CUT, WE NEED A GIANT ONE".
  claim fed-hike: On December 9 the Fed raised its rate a quarter point to 4 to 4¼ percent, 12 to 0, saying inflation remains elevated.

B5. The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White House adds that inflation has run 1.9% over the past six months. The Fed's 2 percent goal is measured over a year, and on its preferred measure prices rose 3.8% in the year to October, still faster than the goal. November's wholesale drop came from gasoline, while other prices rose for a second month.

- attribution: name 'the Associated Press' and an attribution verb
  claim trump-disappointed: The day after the increase Trump said he was disappointed and that the Fed had hurt the country.
  claim cpi-nov: Consumer prices fell 0.1 percent in November after seasonal adjustment and are up 3.7 percent over the year; outside food and energy, up 2.9 percent.
  claim wh-case: The White House says consumer prices fell in November for the first time since June and that inflation has run at 1.9 percent over the past six months.
  claim fed-target-yoy: The Fed's 2 percent target is measured over a year.
  claim pce-october: The Fed's preferred measure, the PCE price index, was up 3.8 percent over the year to October, and 3.3 percent outside food and energy, as Warsh cited.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.

5 blocks checked; 3 likely to fail bind; 0.991s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White " (scope, claim gasoline-drop): "November's wholesale drop came from gasoline" reads as if gasoline caused all of the drop, but the claim says gasoline accounts for over 80 percent of the drop in goods prices.
- "The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White " (beyond, claim core-ppi): "Rose for a second month" tells the reader the rise began in October, but the claim only says November's 0.4 percent rise matched October's and says nothing about earlier months.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
