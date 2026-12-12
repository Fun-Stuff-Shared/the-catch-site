# Bind check

1 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. The drop he describes is real, and two separate counts put it near two million. What the record does not support is "as a direct result." Both counts compare how many children were on the rolls at two dates, so they show the net drop from every cause: a child whose parent gave up and a child whose family was properly removed count the same way, and a child who left and re-enrolled between the two dates does not count at all.

- quotes: as a direct result.
  claim wsj-count: In the 44 states that gave the Wall Street Journal data, plus Los Angeles County, the number of children up to age 17 enrolled in SNAP fell by more than 1.9 million, nearly 14%, from July 2025 to July 2026, to about 12.3 million.
  claim cbpp-2m-projection: CBPP's national figure of 2 million fewer children since July 2025 is a projection built on its count of 29 states: it assumes children were about 30% of the drop in states that do not report children.
  claim net-not-cut: Both counts compare the number of children on the rolls at two dates, so they measure a net drop: a child who left and re-enrolled between the dates is in both totals; neither counts children whose benefits were cut by a rule.
  claim mixed-leavers: The New York Times found parents who lost SNAP and re-enrolled after proving they were eligible, parents who gave up, and families properly disenrolled.

1 blocks checked; 1 likely to fail bind; 0.000s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "The drop he describes is real, and two separate counts put it near two million. What the record does not support is "as " (status, claim cbpp-2m-projection): CBPP's national 2 million figure is a projection that assumes children were about 30% of the drop in states that don't report, but the block calls it a count and says it puts the drop near two million as a separate measured count. (again; flagged in r34: Readers would take it that every child in the roughly two-million net drop lost food aid, but no claim says so: the counts compare enrollment of children at two dates, so a child who turned 18 and stayed on SNAP also counts in the drop.)
- "The drop he describes is real, and two separate counts put it near two million. What the record does not support is "as " (scope, claim wsj-count): Readers would take the Journal's figure as a national count near two million, but it covers only the 44 states that gave data plus Los Angeles County, from July 2025 to July 2026. (again; flagged in r34: Readers would take it that every child in the roughly two-million net drop lost food aid, but no claim says so: the counts compare enrollment of children at two dates, so a child who turned 18 and stayed on SNAP also counts in the drop.)

## For the author to judge

- none

## Previously flagged

- "The drop he describes is real, and two separate counts put it near two million. What the record does not support is "as ": flagged in r34: Readers would take it that every child in the roughly two-million net drop lost food aid, but no claim says so: the counts compare enrollment of children at two dates, so a child who turned 18 and stayed on SNAP also counts in the drop.; still flagged

NOT BOUND
