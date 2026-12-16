# Bind check

1 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White House adds that inflation has run 1.9% over the past six months. The Fed's 2 percent goal is measured over a year, and on its preferred measure prices rose 3.8% in the year to October, still faster than the goal. Most of November's wholesale drop came from gasoline, while other prices kept rising at October's pace.

- attribution: name 'the Associated Press' and an attribution verb
  claim trump-disappointed: The day after the increase Trump said he was disappointed and that the Fed had hurt the country.
  claim cpi-nov: Consumer prices fell 0.1 percent in November after seasonal adjustment and are up 3.7 percent over the year; outside food and energy, up 2.9 percent.
  claim wh-case: The White House says consumer prices fell in November for the first time since June and that inflation has run at 1.9 percent over the past six months.
  claim fed-target-yoy: The Fed's 2 percent target is measured over a year.
  claim pce-october: The Fed's preferred measure, the PCE price index, was up 3.8 percent over the year to October, and 3.3 percent outside food and energy, as Warsh cited.
  claim gasoline-drop: Gasoline prices at the producer level fell 15.6 percent in November, and gasoline accounts for over 80 percent of the drop in goods prices.
  claim core-ppi: Prices outside food, energy and trade services (the markups stores and wholesalers earn) rose 0.4 percent in November, the same as in October, and 4.9 percent over the year.

1 blocks checked; 1 likely to fail bind; 0.005s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White " (scope, claim core-ppi): "Other prices kept rising at October's pace" reads as all prices besides gasoline, but the claim covers only prices outside food, energy and trade services. (again; flagged in r4: "November's wholesale drop came from gasoline" reads as if gasoline caused all of the drop, but the claim says gasoline accounts for over 80 percent of the drop in goods prices.; "Rose for a second month" tells the reader the rise began in October, but the claim only says November's 0.4 percent rise matched October's and says nothing about earlier months.)
- "The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White " (scope, claim gasoline-drop): A reader would think gasoline caused most of the overall wholesale price drop in November, but the claim says it accounts for over 80 percent of the drop in goods prices only. (again; flagged in r4: "November's wholesale drop came from gasoline" reads as if gasoline caused all of the drop, but the claim says gasoline accounts for over 80 percent of the drop in goods prices.; "Rose for a second month" tells the reader the rise began in October, but the claim only says November's 0.4 percent rise matched October's and says nothing about earlier months.)

## For the author to judge

- none

## Previously flagged

- "The day after the increase he said it had hurt the country. Consumer prices fell 0.1 percent in November, and the White ": flagged in r4: "November's wholesale drop came from gasoline" reads as if gasoline caused all of the drop, but the claim says gasoline accounts for over 80 percent of the drop in goods prices.; "Rose for a second month" tells the reader the rise began in October, but the claim only says November's 0.4 percent rise matched October's and says nothing about earlier months.; still flagged

NOT BOUND
