# Bind check

15 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. Trump pressed Fed governors to cut, citing “no inflation” and outdated rates; the Fed raised 12-0

- quotes: no inflation
  claim headline-basis: Trump pressed the Fed's governors to cut rates, saying there is no inflation and sending a chart of foreign rates that were out of date; the Fed raised 12-0.
  claim msg-no-inflation: The message says: "There is no Inflation and, even if there is, we shouldn’t stifle our Growth."
  claim cpi-sep: Consumer prices rose 3.7 percent in the year to September; there is no October comparison because the Labor Department lists the October 2025 figure as unavailable due to the 2025 lapse in appropriations.
  claim chart-dated: The chart's rates for Japan (1.00%) and the euro area (2.50%) were both in force only from September 16 to September 23, 2026: Japan's rate was around 1.0 percent from June 17 until it rose on September 24, and the euro area's reached 2.50% on September 16.
  claim korea-rate: South Korea's central bank raised its base rate from 3.00% to 3.25% on November 26; Korean consumer prices (CPI) rose 2.7% in the year to November.
  claim fed-raised-12-0: On December 9 the Fed's rate committee raised its target range by a quarter point to 4 to 4-1/4 percent, by a 12-0 vote.
  claim email-sent-via-harp: On Saturday evening, December 5, Natalie Harp, an aide to President Trump, emailed members of the Fed's Board of Governors a message from Trump calling for lower interest rates, according to people familiar with it.

15 blocks checked; 1 likely to fail bind; 0.001s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "A cut now would save far less. The federal government owes $40.83 trillion, $33.05 trillion of it to the public. A point" (beyond, claim what-660-means): A reader would believe CBO itself expects the $660 billion figure, when CBO's estimate scaled to a full point reaches about $600 billion by 2036, which is close to the message's $660 billion.
- "None of the outlets that reported the email has published it. The Times reports that it matched the Tuesday post word fo" (beyond): The post is dated as Tuesday, but none of the cited claims gives the day of the post.
- "CNBC, December 8, 2026, reported that a White House official confirmed the email and the post were identical. Checks out" (beyond): The text gives a CNBC report date of December 8, 2026 and says the report 'checks out against the post's text', but the cited claim holds neither the date nor a check of the report against the post.
- "Consumer prices were up 3.7% from a year earlier, and four of the eight central banks on Trump's chart had raised their " (scope, claim cpi-sep): The block gives the 3.7% rise without its date, so a reader would take it as the current inflation rate rather than the figure for the year to September.
- "CNBC, December 8, 2026, reported that a White House official confirmed the email and the post were identical. Checks out" (beyond, claim email-matches-post): None of the cited claims holds the December 8, 2026 date the block gives for CNBC's report.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
