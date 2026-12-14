# Editor read, round 1: ai-energy--2026-12-09-openai-reports-chatgpt-energy-and-water-per-query

- must fix: 4
- page: sha256:ec3687de20aa32ef09631116e629c2aba930350e0737ca39ab04775f4fc362c1
- closed: sha256:172e93b7c0b24c81f8e524f8eefae0396e3cdf0178f388de6152749f82d81779
- read: 2026-12-14T22:05:09+00:00
- model: opus
- story type: claim

## Retell

1. OpenAI put out a report on December 9 estimating the electricity, water and emissions behind a ChatGPT or Codex query, and it calls the typical query one that uses 0.33 watt-hours and 0.002 milliliters of water, about a sesame seed.
2. That typical query is the median, and a footnote in OpenAI's own report suspects it ran at a data center that barely uses water for cooling, so the sesame seed may be mostly kitchen and bathroom water.
3. The average query used 0.97 milliliters of water and 2.9 watt-hours, roughly 485 and 9 times the median, and the average is what any total would be built from.
4. The figures come from a 0.1 percent sample at sites covering about a quarter of OpenAI's capacity, and they leave out training: a pretraining figure of 2.43 watt-hours per query is given separately, and OpenAI says not to add it.
5. No one outside OpenAI checked the numbers against the data, other companies' figures count different things, and OpenAI says it has no data on any one data center's local water or grid impact.

About: OpenAI's headline sesame-seed water figure is a median that its own report doubts, while the average query uses hundreds of times more.

## Answers

### 1. Relevance, sentence by sentence

Most sentences serve the question of how much a query really uses and whether the sesame seed is typical. A few are there only because they are true: Mistral's training totals, the Google-site clean-energy discount, and the Wired unit error, which feeds a total the page never builds.

> Mistral reported its training separately, in water as well as emissions: 281,000 cubic meters of water and 20.4 kilotonnes of CO2-equivalent for its Mistral Large 2 model, as of January 2025.
> at its Google-run sites, counting those purchases would cut them by 89 percent

### 2. The stranger's reading

Three spots invite a wrong reading: the heading says the report 'doubts' a figure it still counts; '34 percent month over month' can be read two ways; and the blog post 'does give the spread', which a reader may take as undercutting the claim that the chart hides it.

> The chart is built on a median water figure the report doubts
> Without the ability to confirm this, however, we treat it as true consumption.
> the report says it has fallen 34 percent month over month since the model's release

### 3. What a stranger needs to know first

The page gives OpenAI's earlier refusal and Altman's 2025 figure, and the spread of public estimates. A stranger is never told why per-query water draws attention at all (communities near data centers, the build-out), so the stakes come only at the very end.

> In May 2025, OpenAI declined to give MIT Technology Review figures on the energy its models use to answer queries
> OpenAI says it wrote the new report because public estimates ranged from a bottle of water per email to five drops per prompt, and those studies measured different things.

### 4. What the reader walks away with

What happened gives only the median and its exclusions. The headline's point, that the average is about 500 times higher, is missing from it, so a reader leaving after What happened can't say what the catch is. The Catch section lands its point on the average being what totals are built from, but then trails into power-plant water and percentiles.

> The average is also the number totals are built from: total energy divided by the number of queries.
> In July 2026 that query used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says.

### 5. The plain top

The first sentence states the news plainly: the report and what it measures. What happened runs four paragraphs and argues no side, but it leaves out the average the headline leads on (reported under Q4).

> OpenAI published a report on December 9 estimating how much electricity, water and greenhouse gas it takes to answer a question in ChatGPT or its coding tool, Codex.
> is the median, the one in the middle: half of queries used less, half used more.

### 6. Every name identified

OpenAI, Altman and the median are identified. The three cloud providers are never named, yet 'Google-run sites' appears later. Watershed and the National Community Compact are not explained.

> traced to data centers run by three cloud providers that cover just over a quarter of OpenAI's capacity for answering queries
> John Bistline, head of science at Watershed, reviewed drafts of the method.

### 7. Model prose

Mostly direct. The Verge spokesperson quote restates a recommendation already quoted from the report.

> That figure falls as the model answers more queries, so we recommend against adding it to the headline figures.

### 8. Primary over outlet

The core facts come from the primary report and footnote. Two claims rest on OpenAI's word alone: why median and average differ, and that the method overcounts. The no-regular-updates point rests on Wired.

> OpenAI says the two are far apart because power users pull the average up, and that the median best represents most users.
> Wired reports the company does not plan regular updates of the per-query water figures.

### 9. The Catch

Yes: the likeliest mistake is taking the sesame seed as what a ChatGPT query uses, and the page turns on that. OpenAI's strongest defense, that most users are typical and the spread is published, is on the page but not set against the charge. Missing: how many queries ran at near-zero-water sites, which decides whether the median is an artifact of one site.

> OpenAI says the two are far apart because power users pull the average up, and that the median best represents most users.
> If the footnote's suspicion is right, the sesame seed is kitchen and bathroom water at a site that barely uses water for cooling, counted anyway.

### 10. Said once

Training is told in What happened and again in its own section. The average figures appear in prose and in the table beside it. Altman's 0.34 shows up three times.

> The average query used 0.97 milliliters at the data center, about 485 times the median, and 2.9 watt-hours of electricity, almost nine times the median.
> of 0.34 watt-hours is close to the new median, not the new average.

### 11. Shape means a visual

The median-versus-average table and the comparison table carry their shapes. The 250,000 / 500 queries-per-bottle spread (median, 90th percentile, average) is a number against a baseline told only in prose. A three-point bar would show it at a glance.

> Next to the 250,000 median queries per half-liter bottle, it says 500 queries at the 90th percentile.

### 12. Transitions

The Coverage section comes in on query counts and totals that nothing before it asked for. The Mistral training sentence arrives inside an electricity comparison.

> Any total built from these per-query figures depends on how many queries ChatGPT gets, and one report of OpenAI's figures got that count wrong.

### 13. Headline

Yes. The headline stands alone: OpenAI's typical query, the sesame seed, and the average at nearly 500 times. It doesn't say 'typical' means median, but the dek does.

> OpenAI says a typical ChatGPT query uses a sesame seed of water. The average uses nearly 500 times more

### 14. Broken text

Nothing reads broken. One table cell gives a unit the reader can't compare with the rest.

> 0.34 Wh and 0.000085 gallons

### 15. Past stories

None of the published stories cover this event or its actors. The only site link is the AI energy topic.

> In May 2025, OpenAI declined to give MIT Technology Review figures on the energy its models use to answer queries

### 16. Freshness

Searches turned up only coverage of the same December 9 report, with no new filing or statement after December 12. Two items in that coverage, attributed to the report but which I haven't checked against it, are missing from the page: per-query water and energy fell between March and July 2026, and a hydropower-adjusted average of 5.7 mL.

> https://dataconomy.com/2026/12/14/openai-reports-chatgpt-energy-and-water-use-fell-sharply/
> https://www.foxbusiness.com/technology/openai-reveals-chatgpt-water-electricity-usage-new-report

### 17. Source independence

OpenAI's 'typical' framing is stated first, then answered from OpenAI's own footnote, a record OpenAI wrote but that cuts against its framing. No independent record checks the figures. The page says so, and the comparison table supplies outside estimates of different things.

> did not include access to the underlying data or code, or independent verification of the results.
> appears only in the chart's footer.

### 18. Motive

OpenAI's motive is attributed to it, and the earlier refusal and Altman's figure are on the page. The context OpenAI's critics invoke, local water and grid strain, comes only at the end.

> OpenAI says it wrote the new report because public estimates ranged from a bottle of water per email to five drops per prompt, and those studies measured different things.
> OpenAI says that because it rents its data centers, it has no data on how any one of them affects a community's water or grid.

## Must fix

Each is a lead. Check it against the page and the record before changing anything, then
replace `open` with `fixed` or `declined: <the reason>`. Publishing waits on these.

### E1 (question 4, gap, impact 4)

What happened never gives the average (0.97 mL, 2.9 Wh), which is the headline's second sentence. A reader who stops here has the sesame seed and not the catch.

> In July 2026 that query used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says.

Disposition: fixed

### E2 (question 2, sentence, impact 3)

A reader takes 'doubts' to mean OpenAI disowns the number. The footnote only suspects and then says 'we treat it as true consumption.' The heading should say 'suspects may be kitchen water' or something similar, so it matches the quote below it.

> The chart is built on a median water figure the report doubts

Disposition: fixed

### E3 (question 9, gap, impact 3)

The reader needs to know what share of queries ran at such non-evaporative sites, or that the report doesn't say. Without it they can't tell whether the median describes most users or is a quirk of one site.

> If the footnote's suspicion is right, the sesame seed is kitchen and bathroom water at a site that barely uses water for cooling, counted anyway.

Disposition: fixed

### E4 (question 9, sentence, impact 3)

This reads as a rebuttal of the earlier point that 'median' appears only in the chart's footer, but the page never squares the two. Say plainly that the post discloses the spread while the chart and X post lead with the median.

> On the data center's water alone, OpenAI's blog post does give the spread.

Disposition: fixed

## Notes

Smaller points, most reader impact first. Fix the ones worth it; nothing waits on them.

- N1 (question 3, impact 3): The reader needs one line on why AI water use is contested, namely local water and grid strain from data centers. Without it they don't know why a sesame seed versus 1 mL matters. That concern only shows up in What happens next. ("OpenAI says it wrote the new report because public estimates ranged from a bottle of water per email to five drops per prompt, and those studies measured different things.")
- N2 (question 1, impact 2): A model-lifetime training total in cubic meters can't be compared with anything else on the page and doesn't bear on whether the sesame seed is typical. Cut it or move it into the table. ("Mistral reported its training separately, in water as well as emissions: 281,000 cubic meters of water and 20.4 kilotonnes of CO2-equivalent for its Mistral Large 2 model, as of January 2025.")
- N3 (question 1, impact 2): It's a side detail about one provider that the page never names among the three. The reader gets a number with no use. ("at its Google-run sites, counting those purchases would cut them by 89 percent")
- N4 (question 1, impact 2): The page never builds a total, so a correction to Wired's query count answers a question the reader didn't ask. Either use the 2.5 billion a day to show what the average implies, or move it down. ("Any total built from these per-query figures depends on how many queries ChatGPT gets, and one report of OpenAI's figures got that count wrong.")
- N5 (question 2, impact 2): It's unclear whether this is 34 percent each month or 34 percent in total since release. The two readings imply very different starting values. ("the report says it has fallen 34 percent month over month since the model's release")
- N6 (question 2, impact 2): The reader has to work out that 500 queries per bottle means about 1 mL each, roughly the average. Say it outright so the reader can see the 90th percentile sits near the average, not far above it. ("Next to the 250,000 median queries per half-liter bottle, it says 500 queries at the 90th percentile.")
- N7 (question 4, impact 2): The Catch section ends on a percentile detail instead of its point, that totals rest on the average and the average is about 500 times the seed. Move the 'totals are built from' line to close the section. ("On the data center's water alone, OpenAI's blog post does give the spread.")
- N8 (question 5, impact 2): A whole paragraph of the top goes to training, a side count that has its own section. It pushes the average out of What happened. ("They also leave out training. The report gives that separately, for one recent flagship model: 2.43 watt-hours of pretraining energy for each query the model has served so far.")
- N9 (question 6, impact 2): The providers go unnamed here, then 'Google-run sites' turns up later as if already known. Name them where they first appear, or say the report doesn't. ("traced to data centers run by three cloud providers that cover just over a quarter of OpenAI's capacity for answering queries")
- N10 (question 6, impact 2): The page doesn't say what Watershed is (a carbon-accounting firm?) or whether it has a tie to OpenAI. That matters for how much his review counts. ("John Bistline, head of science at Watershed, reviewed drafts of the method.")
- N11 (question 7, impact 2): It repeats the report's 'we recommend against explicitly combining it' in the same sentence. The second quote adds nothing. ("That figure falls as the model answers more queries, so we recommend against adding it to the headline figures.")
- N12 (question 8, impact 2): The section heading says 'Generous', but the only support is OpenAI's own expectation, with no outside check. Attribute the framing to OpenAI in the heading too. ("each query carries a share of idle and spare machines, and the report expects its regional water averages, used for 76 percent of the capacity it covers in place of site measurements, to push the figures up.")
- N13 (question 10, impact 2): The 2.43 Wh is repeated in the Training section. State it once. ("They also leave out training. The report gives that separately, for one recent flagship model: 2.43 watt-hours of pretraining energy for each query the model has served so far.")
- N14 (question 11, impact 2): The queries-per-bottle at the median, 90th percentile and average have a natural visual. In prose the reader has to do the division. ("Next to the 250,000 median queries per half-liter bottle, it says 500 queries at the 90th percentile.")
- N15 (question 14, impact 2): Every other row is in milliliters. Gallons leave the reader unable to compare Altman's water figure (about 0.32 mL) with the median or average. ("0.34 Wh and 0.000085 gallons")
- N16 (question 16, impact 2): Coverage from December 14 reports that the report shows mean energy down 27% and mean onsite water down 49% from March to July 2026. If the report says so, the reader should know the July figures are a falling snapshot. ("https://dataconomy.com/2026/12/14/openai-reports-chatgpt-energy-and-water-use-fell-sharply/")
- N17 (question 17, impact 2): The page never states plainly that no outside party has measured or audited OpenAI's figures, only that one reviewer saw the method. Put that verdict in one line near the top. ("Google says no third party verified its figures")
- N18 (question 6, impact 1): The compact isn't explained. The reader doesn't know what document this is. ("a pledge it made in its National Community Compact on November 5")
- N19 (question 8, impact 1): This rests on an outlet's word. Say whether the report or OpenAI confirms it. ("Wired reports the company does not plan regular updates of the per-query water figures.")
- N20 (question 10, impact 1): It repeats the 0.91 and 11 mL already in the table directly above. ("The water power plants use to make the electricity is a separate count, which the report says should not be added to the data center's because the two may draw on different watersheds")
- N21 (question 12, impact 1): The Mistral training sentence that follows breaks off from this electricity comparison with no bridge. ("On electricity, OpenAI's median of 0.33 watt-hours sits among the other medians and models, which run from 0.24 to 0.42; its average of 2.9 is several times all of them.")
- N22 (question 16, impact 1): Coverage cites a report figure of 5.7 mL for the average with hydropower counted as using no water, a range the page's 11 mL leaves out. Check it against the report. ("https://www.foxbusiness.com/technology/openai-reveals-chatgpt-water-electricity-usage-new-report")

## Changes after this read

What the story view says now that it did not when it was read (- before, + now).

```
-OpenAI published a report on December 9 estimating how much electricity, water and greenhouse gas it takes to answer a question in ChatGPT or its coding tool, Codex. Its "typical" query is the median, the one in the middle: half of queries used less, half used more. In July 2026 that query used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says.
-The figures come from a sample of 0.1 percent of July's queries, traced to data centers run by three cloud providers that cover just over a quarter of OpenAI's capacity for answering queries. They cover ChatGPT and Codex, not OpenAI's API, and leave out the energy used to make the chips and buildings, and the report gives no total for all of ChatGPT.
-They also leave out training. The report gives that separately, for one recent flagship model: 2.43 watt-hours of pretraining energy for each query the model has served so far.
+OpenAI published a report on December 9 estimating how much electricity, water and greenhouse gas it takes to answer a question in ChatGPT or its coding tool, Codex. Its "typical" query is the median, the one in the middle: half of queries used less, half used more. In July 2026 that query used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says. The report also gives the average query: 2.9 watt-hours and 0.97 milliliters.
+The figures come from a sample of 0.1 percent of July's queries, traced to data centers run by Google Cloud, Azure and CoreWeave that cover just over a quarter of OpenAI's capacity for answering queries; OpenAI does not own them. They cover ChatGPT and Codex, not OpenAI's API, and leave out the energy used to make the chips and buildings, and the report gives no total for all of ChatGPT. An outside expert reviewed drafts of the method without seeing the underlying data.
+They also leave out training. The report gives that separately, for one recent flagship model: 2.43 watt-hours of pretraining energy for each query the model had served by October 7.
-The chart is built on a median water figure the report doubts
-OpenAI announced the report on X as a study of a "typical" query. The chart it posted, "How much water does ChatGPT use?", converts everyday volumes into queries at 0.002 milliliters each, so a half-liter bottle of water equals 250,000 queries. The word "median" appears only in the chart's footer. The report itself questions that number in a footnote:
+The chart rests on a median the report suspects is not cooling water
+OpenAI announced the report on X as a study of a "typical" query. The chart it posted, "How much water does ChatGPT use?", converts everyday volumes into queries at 0.002 milliliters each, so a half-liter bottle of water equals 250,000 queries. The word "median" appears only in the chart's footer. The blog post gives the spread that the chart leaves out: 500 queries per bottle at the 90th percentile, about 1 milliliter each. The report says in a footnote why its median may not be cooling water at all:
-In the report's terms, a non-evaporatively cooled data center uses almost no water day to day, and its water measure is meant to count cooling water and leave out kitchens and bathrooms. If the footnote's suspicion is right, the sesame seed is kitchen and bathroom water at a site that barely uses water for cooling, counted anyway. The average query used 0.97 milliliters at the data center, about 485 times the median, and 2.9 watt-hours of electricity, almost nine times the median. Altman's 2025 "average" of 0.34 watt-hours is close to the new median, not the new average.
+In the report's terms, a non-evaporatively cooled data center uses almost no water day to day, and its water measure is meant to count cooling water and leave out kitchens and bathrooms. If the footnote's suspicion is right, the sesame seed is kitchen and bathroom water at a site that barely uses water for cooling, counted anyway. The report does not say how many of its sampled queries ran at that data center. The average query used about 485 times the median's water at the data center and almost nine times its electricity. Altman's 2025 "average" of 0.34 watt-hours is close to the new median, not the new average.
-OpenAI says the two are far apart because power users pull the average up, and that the median best represents most users. For water it gives a second reason: its data centers cool in different ways, some recirculating the same water and others evaporating it. The average is also the number totals are built from: total energy divided by the number of queries.
-The water power plants use to make the electricity is a separate count, which the report says should not be added to the data center's because the two may draw on different watersheds: 0.91 milliliters for the median query at U.S. sites, 11 for the average. On the data center's water alone, OpenAI's blog post does give the spread. Next to the 250,000 median queries per half-liter bottle, it says 500 queries at the 90th percentile.
+The water power plants use to make the electricity, in the table above, is a separate count, which the report says should not be added to the data center's because the two may draw on different watersheds. OpenAI says the median and the average are far apart because power users pull the average up, and that the median best represents most users. For water it gives a second reason: its data centers cool in different ways, some recirculating the same water and others evaporating it. The average is the number totals are built from: total energy divided by the number of queries.
-OpenAI measured the pretraining run, the first stage of training, on power meters in its data centers and divided the energy by every query the model has served in ChatGPT, Codex and the API. The result, 2.43 watt-hours as of October 7, is about seven times the 0.33 watt-hour median and a little below the 2.9 watt-hour average. It is a moving number: the report says it has fallen 34 percent month over month since the model's release and will keep falling while the model answers queries. It counts energy only, since the report says the model was trained in a closed-loop data center that used "functionally zero water," and it leaves out the later stages, post-training and fine-tuning, though the report says pretraining takes "the majority of energy required to produce a model." The report says "we recommend against explicitly combining it with inference energy and water usage," and an OpenAI spokesperson, Aaron McLear, told The Verge on December 12: "That figure falls as the model answers more queries, so we recommend against adding it to the headline figures."
+OpenAI measured the pretraining run, the first stage of training, on power meters in its data centers and divided the energy by every query the model has served in ChatGPT, Codex and the API. The result is about seven times the 0.33 watt-hour median and a little below the 2.9 watt-hour average. It is a moving number: the report says it "has declined 34% month over month since the model's release" and will keep falling while the model answers queries. It counts energy only, since the report says the model was trained in a closed-loop data center that used "functionally zero water," and it leaves out the later stages, post-training and fine-tuning, though the report says pretraining takes "the majority of energy required to produce a model." The report says "we recommend against explicitly combining it with inference energy and water usage." An OpenAI spokesperson, Aaron McLear, gave the reason in an email to The Verge, published December 12: "That figure falls as the model answers more queries, so we recommend against adding it to the headline figures."
-On electricity, OpenAI's median of 0.33 watt-hours sits among the other medians and models, which run from 0.24 to 0.42; its average of 2.9 is several times all of them. Mistral reported its training separately, in water as well as emissions: 281,000 cubic meters of water and 20.4 kilotonnes of CO2-equivalent for its Mistral Large 2 model, as of January 2025.
+On electricity, OpenAI's median of 0.33 watt-hours sits among the other medians and models, which run from 0.24 to 0.42; its average of 2.9 is several times all of them. Mistral also reports training separately from its per-reply figure, in water as well as emissions: 281,000 cubic meters of water and 20.4 kilotonnes of CO2-equivalent for its Mistral Large 2 model, as of January 2025.
-0.34 Wh and 0.000085 gallons (the "average query")
+0.34 Wh and 0.000085 gallons, about 0.32 mL (the "average query")
```
