# Bind check

1 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. The report came six days after the Fed raised rates, saying inflation remains elevated.

- tokens: 6
  - 6: bls-ppi-2026-11: demand energy dropped 6.8 percent.
  - 6: bls-ppi-2026-11-tables: 6.0
  - 6: bls-ppi-2026-10: demand increased 6.5 percent for the 12 months ended in October, the largest 12-month rise
  claim fed-hike: On December 9 the Fed raised its rate a quarter point to 4 to 4¼ percent, 12 to 0, saying inflation remains elevated.
  claim ppi-fell: Wholesale prices, the producer price index for final demand, fell 0.1 percent in November, seasonally adjusted.

1 blocks checked; 1 likely to fail bind; 1.116s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "The report came six days after the Fed raised rates, saying inflation remains elevated." (beyond): "Six days after" implies the report was released on December 15, but neither claim gives the release date of the producer price report.
- "The report came six days after the Fed raised rates, saying inflation remains elevated." (actor, claim fed-hike): The phrase "saying inflation remains elevated" comes after the whole clause, so a reader can take the report as the one saying it, when the claim gives that statement to the Fed.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
