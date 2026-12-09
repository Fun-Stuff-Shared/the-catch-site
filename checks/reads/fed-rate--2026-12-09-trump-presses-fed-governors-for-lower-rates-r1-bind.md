# Bind check

66 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B1. Trump pressed Fed governors to cut, citing “no inflation” and outdated rates; the Fed raised 12-0

- quotes: no inflation
  claim headline-basis: Trump pressed the Fed's governors to cut rates, saying there is no inflation and sending a chart of foreign rates that were out of date; the Fed raised 12-0.
  claim msg-no-inflation: The message says: "There is no Inflation and, even if there is, we shouldn’t stifle our Growth."
  claim cpi-sep: Consumer prices rose 3.7 percent in the year to September; there is no October comparison because October 2025 prices were not collected during the 2025 shutdown.
  claim chart-dated: The chart's rates for Japan (1.00%) and the euro area (2.50%) were both in force only from September 16 to September 23, 2026: Japan's rate was around 1.0 percent from June 17 until it rose on September 24, and the euro area's reached 2.50% on September 16.
  claim korea-rate: South Korea's central bank raised its base rate from 3.00% to 3.25% on November 26; Korean consumer prices (CPI) rose 2.7% in the year to November.
  claim fed-raised-12-0: On December 9 the Fed's rate committee raised its target range by a quarter point to 4 to 4-1/4 percent, by a 12-0 vote.
  claim email-sent-via-harp: On Saturday evening, December 5, Natalie Harp, an aide to President Trump, emailed members of the Fed's Board of Governors a message from Trump calling for lower interest rates, according to people familiar with it.

B11. "There is no Inflation"

- quotes: There is no Inflation
  claims: none

B13. "U.S. HAS THE HIGHEST INTEREST RATE"

- quotes: U.S. HAS THE HIGHEST INTEREST RATE
  claims: none

B29. "Every point of Interest costs 660 Billion Dollars"

- quotes: Every point of Interest costs 660 Billion Dollars
  claims: none

B32. "We should have a GDP of 20, and even 25%"

- quotes: We should have a GDP of 20, and even 25%
  claims: none

B47. wrote that "the Fed lowered its benchmark rate several times in 2022 and 2023," with inflation topping 9 percent.

- quotes: the Fed lowered its benchmark rate several times in 2022 and 2023,
  claim cbs-wrong-2022: CBS reported that the Fed "lowered its benchmark rate several times in 2022 and 2023"; the Fed's own table shows only increases in those years.

66 blocks checked; 6 likely to fail bind; 0.001s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "On Saturday evening, December 5, Natalie Harp, an aide who often sends messages on President Trump's behalf, emailed mem" (beyond): Readers would believe the seven governors are permanent voters on the rate-setting committee, which none of the cited claims says.
- "On Wednesday the committee raised its rate by a quarter point, to a range of 4 to 4¼ percent, by a vote of 12 to 0. It s" (beyond, claim rate-path): Readers would believe the September increase was a 12-0 vote, but no cited claim gives that vote.
- "United States 3.75% → 3.75–4.00% (4.00–4.25% from Dec. 10) CPI 3.7% (Sept.)" (beyond, claim fed-raised-12-0): The 4.00–4.25% range is dated from Dec. 10, but the claim says only that the Fed raised on December 9.
- "wrote that "the Fed lowered its benchmark rate several times in 2022 and 2023," with inflation topping 9 percent." (beyond, claim cbs-wrong-2022): The claim that inflation topped 9 percent in those years is in no cited claim.
- "Wrong. The Fed raised its rate in 2022 and 2023, from near zero to 5.25 to 5.5 percent." (beyond, claim cbs-wrong-2022): The 'near zero' starting rate is not in any cited claim.
- "wrote that the White House confirmed Trump's message went "to the seven-member board."" (beyond, claim usatoday-seven): Readers would believe the White House confirmed the message went to the seven-member board, but the claim says only that USA Today wrote it.
- "On Wednesday the committee raised its rate by a quarter point, to a range of 4 to 4¼ percent, by a vote of 12 to 0. It s" (beyond): The block says the September increase was a 12-0 vote, and no cited claim gives that vote.
- "In October Trump said he set up the committee "because I think she's dishonest," and added: "she’s an automatic no vote," (beyond, claim october-hold-cook-dissent): The block calls both October dissenters governors, but the claim names Cook and Hammack and doesn't say Hammack is a governor.
- "wrote that "the Fed lowered its benchmark rate several times in 2022 and 2023," with inflation topping 9 percent." (beyond): The block says inflation was above 9 percent, and no cited claim gives that figure.
- "Wrong. The Fed raised its rate in 2022 and 2023, from near zero to 5.25 to 5.5 percent." (beyond): The block says the rate rose from near zero to 5.25 to 5.5 percent, and the only claim it cites holds neither number.

## For the author to judge

- "On Saturday evening, December 5, Natalie Harp, an aide who often sends messages on President Trump's behalf, emailed mem" (status, claim email-included-chart): One CNBC source's statement that the email included the chart is stated as established fact.

## Previously flagged

- none

NOT BOUND
