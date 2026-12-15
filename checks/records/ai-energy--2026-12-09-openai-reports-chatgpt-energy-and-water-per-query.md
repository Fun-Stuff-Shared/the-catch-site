# OpenAI reports per-query electricity, water and emissions for ChatGPT and Codex: the record

Every fact line ends with its source: the record id and the record's words in square brackets, or `[lead: URL]` for something found but not admitted, with the reason.

## The explanations

Question 1: what does OpenAI's "typical query" figure count?

- A. It is the footprint of a typical query, measured from real traffic (OpenAI's post and blog). If true: the headline figures cover what it takes to answer a query, and the median describes most use. If true, we should not find: large parts of the footprint left out, or a median that the report itself doubts.
- B. It is a narrow, inference-only snapshot: one month, about a quarter of the fleet, with training, API traffic, hardware and buildings left out, and the mean far above the median (the reading coverage and critics carry: Wired, Gamazaychikov). If true: the report lists these exclusions and gives the mean. If true, we should not find: training or hardware in the headline figures.
- C. It is a deliberately expansive, upward-leaning estimate: idle machines, cooling and spare capacity are charged to queries, regional water averages bias it up, emissions are location-based (OpenAI's report, defending its method). If true: the method states these choices. If true, we should not find: marginal-only counting or market-based emissions.
- D. The median water figure, and the chart built on it, may not measure cooling water at all (the report's own footnote). If true: the report says so, and the mean sits far above the median. If true, we should not find: a median drawn from an evaporatively cooled site.
- E. It is an unverified company self-report (critics; the plain alternative for any company disclosure). If true: no outside party checked the data. If true, we should not find: an independent audit of the results.

| Evidence | A | B | C | D | E |
|---|---|---|---|---|---|
| Training is left out of the headline numbers [openai-blog-2026-12-09: "The headline numbers don’t include training"] | I: the headline omits training | C | C | | |
| Pretraining for one flagship model works out to 2.43 Wh per query so far, not added in [openai-report-2026-12-09: "For this pretraining run, we estimate that as of October 7th, 2026, the amortized per-query energy use is 2.43 Wh."] | I: a cost about seven times the median energy is outside the figure | C | C | | |
| No hardware or construction [openai-report-2026-12-09: "We do not consider any lifecycle or embodied energy, water, or emissions from construction, server manufacturing, or end user devices."] | I | C | C | | |
| API traffic excluded [openai-report-2026-12-09: "API traffic accounts for less than 10% of total token volume"] | | C | C | | |
| One month, a quarter of the fleet [openai-report-2026-12-09: "Our energy and water dataset covers over 27% of our inference fleet capacity and includes data from three of our major CSPs."] | | C | C | | |
| Mean energy 2.9 Wh against a 0.33 Wh median [openai-report-2026-12-09: "The mean query uses 2.9 Wh, of which 2.5 Wh is IT energy."] | | C | C | C | |
| The report's footnote on the median [openai-report-2026-12-09: "We suspect that the median query by onsite water use, consuming 0.002 mL, may be served by a non-evaporatively cooled data center that is also reporting domestic water withdrawals. Without the ability to confirm this, however, we treat it as true consumption."] | I: the report doubts what its own median measures | C | | C | |
| Mean onsite water 0.97 mL [openai-report-2026-12-09: "The 90th-percentile query by water consumption uses 1.0 mL and the mean query consumes 0.97 mL."] | | C | C | C | |
| The chart is built on the median [openai-chart-2026-12-09: "Onsite median: 0.002 mL/query"] | | | | C | |
| Idle and spare capacity charged to queries [openai-report-2026-12-09: "This is intentionally an expansive estimate, as it assigns each request a share of resources that were not actively serving it."] | C | | C | | |
| Regional water averages bias it up [openai-report-2026-12-09: "where we use regional WUE averages, we expect this to bias our estimates upward"] | C | | C | | |
| Location-based emissions [openai-report-2026-12-09: "These reflect hourly average, location-based emissions."] | C | | C | | |
| The outside review saw no data [openai-report-2026-12-09: "His review focused on the methodology and did not include access to the underlying data or code, or independent verification of the results."] | | | | | C |
| No total footprint [openai-blog-2026-12-09: "This study doesn’t show our total footprint, or how any particular data center affects a community’s water supply or grid."] | | C | | | C |

Survives: B, C, D and E, and A in a bounded form (review r1): the figures are an operational per-query footprint, allocated from measured site totals to sampled queries [openai-report-2026-12-09: "allocating the engine’s hourly GPU energy in proportion to active tokens"], for ChatGPT and Codex only; API traffic is a scope choice, not something left out of each query [openai-report-2026-12-09: "Excluding API traffic does not affect the reported per-query results for ChatGPT and Codex"]. They do not compete: the figure is narrow in what it covers (B), generous inside that boundary (C), its headline water number is one the authors themselves doubt (D), and no outsider has checked the data (E). Ruled out: A as a full footprint, as stated in the post ("used to answer a typical ChatGPT or Codex query"), by OpenAI's own list of what the headline leaves out and by footnote 3. The result turns on two rows: footnote 3 and the exclusion list, both read in the report itself (pages 5 and 10). It would change if the footnote were withdrawn or the median shown to come from an evaporatively cooled site.

Question 2: how does OpenAI's figure compare with other per-query figures, and who checked each?

- A. It agrees with the other industry figures (OpenAI's conclusion).
- B. The figures differ because each counts different things (OpenAI's blog says the same of the older estimates).
- C. Independent estimates run higher than company figures.
- D. No company self-report was checked by an outsider with access to the data.

| Evidence | A | B | C | D |
|---|---|---|---|---|
| OpenAI: "Our results align well with other comparable industry estimates." and "Our results are not directly comparable to those for two reasons" [openai-report-2026-12-09: "Our results are not directly comparable to those for two reasons"] | C, for the median | C | | |
| Google: median Gemini Apps text prompt, May 2025, market-based emissions, onsite water only, no training [google-paper-2025-08: "We consider MB GHG emissions for all metrics presented in this"] | C, for the median | C | | |
| Google: [google-blog-2025-08-21: "The data and claims have not been verified by an independent third-party."] | | | | C |
| Mistral: 45 mL and 1.14 g per 400-token response, including server manufacturing [mistral-lca-2025-07-22: "They also include “upstream emissions” – impacts from manufacturing servers for instance, and not just energy use."] | I: 45 mL is far above OpenAI's figures, because it counts more | C | | |
| Mistral: reviewed by outsiders [mistral-lca-2025-07-22: "To ensure robustness, this study was also peer-reviewed by Resilio and Hubblo, two consultancies specializing in environmental audits in the digital industry."] | | | | I: Mistral's was reviewed by two outside consultancies |
| Altman 2025: 0.34 Wh "average", no method [altman-gentle-singularity-2025-06-10: "the average query uses about 0.34 watt-hours, about what an oven would use in a little over one second"] | I: OpenAI's own average is now 2.9 Wh | C | | C |
| Microsoft researchers, modeled, peer-reviewed in Joule: 0.31 Wh median [microsoft-joule-2026: "For frontier-scale models (>200B parameters) on H100 nodes, we estimate a median energy of 0.31 Wh/query"] | C, for the median | C | I: an outside-published model lands near the company medians | |
| Epoch AI's modeled 0.3 Wh [epoch-2025-02-07: "We find that typical ChatGPT queries using GPT-4o likely consume roughly 0.3 watt-hours"] | C | C | I | |
| Jegham et al. modeled 0.42 Wh for a short GPT-4o prompt [jegham-2025: "Our framework estimates 0.42 Wh (±0.13 Wh) for a short GPT-4o prompt"] | C | C | C, slightly | |
| Li et al. modeled 16.9 mL per GPT-3 request, onsite plus power-plant water [li-thirsty-2025: "U.S. Average   1.170     0.550      3.142      0.708      4.731      5.439      2.200     14.704    16.904        29.6"] | | C | C | |

Survives: B. A does not survive as agreement: OpenAI itself says its figures are "not directly comparable" with Google's, and the energy medians are only numerically close; Altman's "average" against OpenAI's own 2.9 Wh mean and Mistral's 45 mL rule it out as a general claim. C is ruled out as a general claim: Epoch's and Microsoft's models sit near the company medians; only the older Li et al. water figure, which counts power-plant water, is far higher. D is unproven for Mistral (review r2): an outside audit is on record, but no public passage says the auditors saw the underlying data. The audit [carbone4-mistral-2025-07-24: "We also thank Resilio and Hubblo for their independent audit of the study."], though Arcep says the published release cannot be verified [arcep-genai-2026-05: "Only a single news release was made available on the Mistral website, which makes it impossible to verify the information provided, and particularly the key parameters of the modelling."]; it holds for OpenAI, Google and Altman. The result turns on the "what it counts" columns read in each source.

## The story

On Dec. 9, OpenAI published a report putting a typical ChatGPT or Codex query in July 2026 at 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center.
Those are medians, from data centers covering just over a quarter of its inference capacity in one month, they cover ChatGPT and Codex only, and they leave out training and the making of chips and buildings.
OpenAI says it wrote the report because public estimates ranged from a bottle of water per email to five drops per prompt.
The chart it posted is built on that 0.002 milliliter median, which its own report says may come from a site not using water for cooling, while the average query used 0.97 milliliters and 2.9 watt-hours.
OpenAI says it will report actual water use at data centers it builds and owns.

## The plan

Headline: OpenAI says a typical ChatGPT query uses a sesame seed of water. The average uses nearly 500 times more

What a stranger needs first:
- What a median is, against an average: in What happened, as OpenAI's own words ("the median, or typical query (half used less, half used more)") [openai-blog-2026-12-09: "the median, or typical query (half used less, half used more)"]
- Onsite water against power-plant water: as a clause in the table header and the Catch [openai-blog-2026-12-09: "These comparisons are by volume and don’t include water used to generate electricity."]
- Earlier estimates ran from a bottle per email to five drops per prompt: a clause in What happened [openai-blog-2026-12-09: "Early on, some estimates suggested that generating a single 100-word email used the equivalent of a bottle of water"]
- OpenAI declined to give figures in May 2025: one clause in What happened [mittr-2025-05-20: "OpenAI declined to provide figures or make anyone available for an interview"]

What happened (sentence 1, 2):
1. What did OpenAI publish? A report and blog post on electricity, water and emissions per ChatGPT and Codex query, July 2026 [openai-report-2026-12-09: "median electricity use was 0.33 watt-hours per query, and median onsite water consumption was 0.002 milliliters per query"]
2. What does "typical" mean? The median: half of queries used less [openai-blog-2026-12-09: "the median, or typical query (half used less, half used more)"]
3. What is the sample? 0.1% of queries, from three cloud providers covering just over a quarter of inference capacity [openai-report-2026-12-09: "data center records from three cloud providers covering more than a quarter of OpenAI’s inference capacity"]
4. Why now? The spread of earlier estimates, OpenAI says [openai-blog-2026-12-09: "The short answer is that different studies measure different things."]

The two numbers (sentence 4, the median/mean pair): a small table, median against mean, for electricity, onsite water, power-plant water, emissions [openai-report-2026-12-09 Table 1 passages]. One line on why they differ: power users [openai-report-2026-12-09: "ChatGPT and Codex per-query means are heavily skewed by power users"]. One line: total use scales with the average [openai-report-2026-12-09: "Computing average energy used per query is simple: one could take the energy used by a data center over a month and divide by the number of queries served by that data center."]

What each figure counts (the comparison table): rows OpenAI 2026, Altman 2025, Google 2025, Mistral 2025, Microsoft researchers (Joule) 2026, Epoch AI 2025, Li et al.; columns figure, what it counts, what it leaves out, who checked it. Each cell from the records cited in Question 2.

The Catch (sentence 4): the chart and the "sesame seed" rest on the median; footnote 3 verbatim; the mean is 485 times the median for onsite water and almost nine times for electricity; OpenAI's blog itself gives the 90th-percentile bottle figure (500 queries) next to 250,000; pretraining for one model is 2.43 Wh per query served so far, reported separately and not to be added. OpenAI's defense in its words (expansive boundary, upward bias). The outside review in Bistline's scope line.

What happens next (sentence 5): OpenAI says it will report water use at sites it owns [openai-blog-2026-12-09: "Because we’ve rented capacity rather than built our own, we don’t have that data."]; Wired reports no plan for regular query-level updates [wired-2026-12-09: "OpenAI says that while it doesn’t plan to regularly release updated query-level water data, it is planning on making water metrics public at the data centers it is building."]

Coverage card: Wired's "2.5 billion prompts to ChatGPT a month" against OpenAI's confirmed daily count [verge-2025-07-21: "OpenAI’s ChatGPT sees more than 2.5 billion requests daily, with 330 million from users based in the US, according to data obtained by Axios."]

Background held:
- Efficiency, March to July 2026 [openai-blog-2026-12-09: "From March to July, average electricity per query fell 27% and average water at the data center fell 49%, even though the average query used more tokens."]
- Hydropower accounting: power-plant water without hydro [openai-report-2026-12-09: "When we assign no water consumption to hydropower, the median falls to 0.55 mL, the 90th percentile to 4.9 mL, and the mean to 5.7 mL."]
- Market-based emissions 89% lower at Google sites [openai-report-2026-12-09: "For our Google sites, we find that market-based emissions are 89% lower than our location-based estimates."]
- Providers named [openai-report-2026-12-09: "We are grateful to Google Cloud, Azure, and CoreWeave"]
- Regional water averages used for 76% [openai-report-2026-12-09: "Weighted by compute capacity, 24% of our data has a monthly, site-specific WUE figure and 76% of our data uses cloud-region averages."]
- Mollick's reaction [mollick-post-2026-12-09: "Surprisingly, the median query of 0.33 Wh is exactly where LLMs were two years ago"]
- Masley's reaction to the post [masley-post-2026-12-09: "They're clearly omitting offsite water use"]
- Ren and Gamazaychikov in Wired [wired-2026-12-09: "says that the new statistics provided by the company correlate roughly with calculations he made in a 2023 paper"]
- Google's narrower "existing approach" (0.10 Wh) shows how boundary choice moves the number; held, not used.
- The UN Human Rights Council complaint by ClientEarth and Leitmotiv (Dec. 1–3) [lead: https://www.clientearth.org/latest/press-office/leading-ai-company-openai-faces-legal-action-over-climate-impact/ not admitted: about OpenAI's climate plan, not the per-query figures; no source ties the report to it]

## The event

On Dec. 9, 2026, at 21:01 UTC, OpenAI posted that it had studied ChatGPT's power and water use [openai-post-2026-12-09: "We’ve gotten a lot of questions about how much power and water ChatGPT uses to answer your questions."], with a 16-image chart titled "How much water does ChatGPT use?" [openai-chart-2026-12-09: "How much water does ChatGPT use?"]. The same day it published the blog post and the technical report by Steven Chun, Robert Donnelly, Ali Mohammad and Renaud Gaubert [openai-report-2026-12-09: "In July 2026, median electricity use was 0.33 watt-hours per query"].

## The people it happens to

ChatGPT and Codex users, whose queries the report measures; the communities near data centers, whose question the report says it does not answer [openai-blog-2026-12-09: "This study doesn’t show our total footprint, or how any particular data center affects a community’s water supply or grid."]

## How it came to this

| Date | What happened | Source |
|---|---|---|
| 2025-02-07 | Epoch AI estimates a typical GPT-4o query at about 0.3 Wh | [epoch-2025-02-07: "We find that typical ChatGPT queries using GPT-4o likely consume roughly 0.3 watt-hours"] |
| 2025-05-20 | MIT Technology Review: OpenAI and Google decline to give inference energy figures | [mittr-2025-05-20: "OpenAI declined to provide figures or make anyone available for an interview"] |
| 2025-06-10 | Altman's essay gives an average of 0.34 Wh and about 0.000085 gallons of water | [altman-gentle-singularity-2025-06-10: "the average query uses about 0.34 watt-hours, about what an oven would use in a little over one second"] [altman-post-2025-06-10: "wrote a new post, the gentle singularity."] |
| 2025-07-22 | Mistral publishes its life-cycle analysis: 1.14 g and 45 mL per 400-token Le Chat response | [mistral-lca-2025-07-22: "the marginal impacts of inference, more precisely the use of our AI assistant Le Chat for a 400-token response - excluding users’ terminals:"] |
| 2025-08-21 | Google publishes 0.24 Wh, 0.03 g and 0.26 mL for the median Gemini Apps text prompt | [google-blog-2025-08-21: "we estimate the median Gemini Apps text prompt uses 0.24 watt-hours (Wh) of energy, emits 0.03 grams of carbon dioxide equivalent (gCO2e), and consumes 0.26 milliliters (or about five drops) of water"] |
| 2026-04-22 | Microsoft researchers publish a modeled 0.31 Wh median in Joule | [microsoft-joule-2026: "For frontier-scale models (>200B parameters) on H100 nodes, we estimate a median energy of 0.31 Wh/query"] |
| 2026-12-09 | OpenAI publishes its report | [openai-report-2026-12-09: "median electricity use was 0.33 watt-hours per query, and median onsite water consumption was 0.002 milliliters per query"] |

## Why: the stated reasons

OpenAI: the spread of earlier estimates [openai-blog-2026-12-09: "The short answer is that different studies measure different things."]; it claims a first [openai-blog-2026-12-09: "We believe this is the first industry study to report both the water consumed at data centers and the water consumed to generate the electricity used to answer AI queries."]

## The sides

OpenAI's case for its method: a broad boundary [openai-report-2026-12-09: "This is intentionally an expansive estimate, as it assigns each request a share of resources that were not actively serving it."], upward bias where it used regional averages [openai-report-2026-12-09: "where we use regional WUE averages, we expect this to bias our estimates upward"], location-based emissions [openai-report-2026-12-09: "These reflect hourly average, location-based emissions."], and the median as the best guide for most users [openai-report-2026-12-09: "we expect the median values to be most representative of most users"].

The other reading, from outside: the heavy end is what the build-out is for [wired-2026-12-09: "the AI data center build-out is meant to support a world where that’s the predominant type of use"]; per-query gains may be offset by more use [wired-2026-12-09: "But the efficiency gains of a single query, Ren says, may be offset by more resources being used by AI overall"].

Both agree: the median and the mean are far apart, and power users drive the mean [openai-report-2026-12-09: "ChatGPT and Codex per-query means are heavily skewed by power users"].

## The numbers

| Figure | What it counts | As of | Source |
|---|---|---|---|
| 0.33 Wh median, 2.9 Wh mean | electricity per ChatGPT or Codex query, servers, cooling, idle capacity | July 2026 | [openai-report-2026-12-09: "The mean query uses 2.9 Wh, of which 2.5 Wh is IT energy."] |
| 0.002 mL median, 0.97 mL mean | water consumed at the data center per query | July 2026 | [openai-report-2026-12-09: "The 90th-percentile query by water consumption uses 1.0 mL and the mean query consumes 0.97 mL."] |
| 0.91 mL median, 11 mL mean | water consumed at power plants, U.S. sites only | July 2026 | [openai-report-2026-12-09: "The median query by indirect water consumption uses 0.91 mL of indirect water; the 90th-percentile query uses 11 mL of indirect water; and the mean uses 11 mL."] |
| 0.15 g median, 1.5 g mean | CO2e, location-based, U.S. sites only | July 2026 | [openai-report-2026-12-09: "Median emissions are 0.15 g CO2 e; the 90th-percentile query emits 1.5 g CO2 e; and the mean query emits 1.5 g CO2 e."] |
| 2.43 Wh | pretraining energy of one flagship model divided by queries it has served so far | Oct. 7, 2026 | [openai-report-2026-12-09: "For this pretraining run, we estimate that as of October 7th, 2026, the amortized per-query energy use is 2.43 Wh."] |
| 485 times | mean onsite water over median: 0.97 / 0.002 (our arithmetic) | July 2026 | inputs above |
| almost 9 times | mean electricity over median: 2.9 / 0.33 = 8.8 (our arithmetic) | July 2026 | inputs above |
| 250,000 vs 500 | queries per half-liter bottle, at the median and at the 90th percentile, onsite only | July 2026 | [openai-blog-2026-12-09: "A half-liter bottle of water: about 250,000 median queries, or 500 at the 90th percentile."] |
| 0.24 Wh, 0.26 mL, 0.03 g | Google, median Gemini Apps text prompt, market-based emissions, onsite water | May 2025 | [google-blog-2025-08-21: "A point-in-time analysis quantified the energy consumed per median Gemini App text-generation prompt, considering data from May 2025."] |
| 1.14 g, 45 mL | Mistral, one 400-token Le Chat response, life cycle including server manufacturing | 2025 | [mistral-lca-2025-07-22: "45 mL of water,"] |
| 0.34 Wh, 0.000085 gal (about 0.32 mL; our conversion) | Altman's "average query", no method given | June 2025 | [altman-gentle-singularity-2025-06-10: "It also uses about 0.000085 gallons of water; roughly one fifteenth of a teaspoon."] |
| 2.5 billion | ChatGPT prompts per day | July 2025 | [verge-2025-07-21: "OpenAI’s ChatGPT sees more than 2.5 billion requests daily, with 330 million from users based in the US, according to data obtained by Axios."] |

## What coverage says that the records do not

- Wired: "OpenAI said in July last year that users send 2.5 billion prompts to ChatGPT a month" [wired-2026-12-09: "OpenAI said in July last year that users send 2.5 billion prompts to ChatGPT a month"]. OpenAI confirmed 2.5 billion a day [verge-2025-07-21: "OpenAI spokesperson Rob Friedlander confirmed to The Verge that the numbers reported by Axios are correct."]. OpenAI's own paper gives the daily count [openai-usage-paper-2025-09-15: "who were collectively sending more than 2.5 billion messages per day, or about 29,000 messages per second"]. The difference: a month against a day.
- Masley says the post is "clearly omitting offsite water use" [masley-post-2026-12-09: "They're clearly omitting offsite water use"]. The chart does leave it out, and the blog says so [openai-blog-2026-12-09: "These comparisons are by volume and don’t include water used to generate electricity."]; the report and blog give it separately. Not a coverage error.

## What is next

OpenAI says it will publish actual water use at data centers it owns and operates [openai-blog-2026-12-09: "Because we’ve rented capacity rather than built our own, we don’t have that data."]; Wired reports no plan for regular query-level updates [wired-2026-12-09: "OpenAI says that while it doesn’t plan to regularly release updated query-level water data, it is planning on making water metrics public at the data centers it is building."].

## Reactions

- Ethan Mollick [mollick-post-2026-12-09: "Surprisingly, the median query of 0.33 Wh is exactly where LLMs were two years ago"]
- Andy Masley [masley-post-2026-12-09: "which pushes the cost up from a fifth of a teaspoon to an entire teaspoon"]
- Shaolei Ren and Boris Gamazaychikov, in Wired [wired-2026-12-09: "says that the new statistics provided by the company correlate roughly with calculations he made in a 2023 paper"]

## Unknowns

- Total daily use: the report gives none [openai-blog-2026-12-09: "This study doesn’t show our total footprint, or how any particular data center affects a community’s water supply or grid."]. Searched the report and blog for "total", "per day", "billion": only the "hypothetical one billion queries".
- Which site served the median water query: the report does not say; footnote 3 is all it gives.
- Whether Hugging Face's AI Energy Score rates any OpenAI model: its page describes GPU energy on H100s; not checked against the leaderboard, not used.

## Leads not admitted

- Record review r2 (Dec. 9): (1) headline attributes the pooled ChatGPT-and-Codex median to ChatGPT: kept on the orchestrator's decision, since the chart carrying the median is OpenAI's own, titled "How much water does ChatGPT use?"; (2) 76% of water data is regional averages: added to the page in the method paragraph; (3) power users do not explain the water gap alone: the page attributes the power-user reason to OpenAI and also gives OpenAI's cooling-mix reason; (4) why-now politics and the Nov. 5 pledge: the pledge is on the page, the politics stay off as above; (5) Mistral's auditors' data access is unproven: matrix updated; the page says audited, not verified, and carries Arcep's line. Review stopped after r2: no finding changes the five sentences.

- Record review r1: H.R. 9825 (federal data-center water and energy reporting bill), https://www.govinfo.gov/content/pkg/BILLS-119hr9825ih/xhtml/BILLS-119hr9825ih.html, and California's Sept. 21, 2026 data-center laws, https://www.gov.ca.gov/2026/09/21/governor-newsom-signs-most-comprehensive-data-center-laws-in-the-nation-providing-communities-more-control-on-water-electricity-and-land-use/. Not admitted: policy context for data-center disclosure, not per-query figures; no source ties the report to them, and the page is kept short. The Nov. 5 compact, which bears on What happens next, is admitted (openai-compact-2026-11-05).
- Record review r1: Washington Post, Nov. 5, 2026, on OpenAI's pledges after the midterm backlash. Not admitted, same reason.

- ClientEarth and Leitmotiv UN complaint, Dec. 1–3, 2026: https://www.clientearth.org/latest/press-office/leading-ai-company-openai-faces-legal-action-over-climate-impact/ (not this story: about OpenAI's climate plan; nothing ties the report to it).
- Hugging Face AI Energy Score page, captured (capture-oneoff-20261209T212457Z): measures open models' GPU energy on a standard test, not ChatGPT queries; not a per-query ChatGPT figure.
- Washington Post, Sept. 18, 2024, bottle of water per email: capture returned 738 bytes (paywall); the claim is carried by OpenAI's blog and Li et al.
- Ars Technica on Mistral, July 25, 2025: duplicate of Mistral's own page.
- Hugging Face AI Energy Score v2 (Luccioni, Dec. 4, 2025), "reasoning models use, on average, 30 times more energy": https://huggingface.co/blog/sasha/ai-energy-score-v2 (not admitted; not a ChatGPT per-query figure).

## Since publication day (checked Dec. 14)

- OpenAI's report PDF is byte-identical to the Dec. 9 capture (sha256 70a02b31...); no correction found.
- The Verge, Dec. 12 (verge-2026-12-12): OpenAI spokesperson Aaron McLear on the pretraining figure, "That figure falls as the model answers more queries, so we recommend against adding it to the headline figures" [verge-2026-12-12: "OpenAI spokesperson Aaron McLear says in an email to The Verge"]. Admitted for the training item.
- Other coverage Dec. 10 to 14 (Quartz, TechXplore, Dataconomy, Benzinga) repeats the report's figures; nothing new at source.

## Rewrite, Dec. 14: the broader story

Three sentences for the top:
1. By their own figures, a typical question to ChatGPT or Google's Gemini uses about a quarter to a third of a watt-hour of electricity and well under a milliliter of water at the data center.
2. Those small numbers are medians that leave out training, the chips and any total; OpenAI's own average question uses about nine times the electricity and nearly 500 times the water of its median.
3. Training one recent OpenAI model has cost about seven times a typical question's energy for every question it had answered by October, and the older splits on record, Google's for 2019 to 2021 and Meta's for 2022, put training at a fifth to two-fifths of their AI energy or capacity.

Training share, at source: google-ml-energy-2022-02-15 and patterson-2022 (Google, one week each April 2019 to 2021, ML energy split three-fifths inference, two-fifths training); meta-wu-2022 (Meta, rough power capacity 10:20:70, experimentation, training, inference). The IEA's Energy and AI report (captured, capture-oneoff-20261214T222812Z) gives no training share; not admitted. No current split from OpenAI or Google: OpenAI's report says it does not do a systematic analysis of training energy; Google's 2025 paper leaves training out.
