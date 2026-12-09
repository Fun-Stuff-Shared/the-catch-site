### C58 — [allocation]

**Claim:** “OpenAI's per-query figures split each site's measured monthly energy among the sampled queries, mostly in proportion to the tokens each used; they are an allocation, not a meter on each query.”

**Record:** `openai-report-2026-12-09` says:

> “Our measurement boundary is simple: we allocate all IT energy measured at an inference site across the requests that site served.”

It further says the hourly calculation uses:

> “all active tokens reported by engine e in hour h across all traffic”

and:

> “This scaling has an important property: it allocates all monthly site IT energy to requests.”

The energy is allocated across **all requests served**, using all traffic as the denominator. OpenAI then analyzes a 0.1% sample of queries. The claim instead says the monthly energy was split among only the sampled queries. A reader would wrongly believe the 0.1% sample itself absorbed the sites’ entire measured energy, rather than each sampled query receiving its modeled share of an allocation across all traffic.

CHECKED: 60 claims
CLAIMS DO NOT HOLD
