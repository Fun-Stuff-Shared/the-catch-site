# Editor read, round 1: ai-energy--2026-12-09-openai-reports-chatgpt-energy-and-water-per-query

- must fix: 7
- page: sha256:ca26993e1e089ede17db02855a1e02381b1b5027370312854b1e5920750fb586
- closed: sha256:112c9bdb7fe051fbb769fc2cbc3af3265755c9e8408157cdc1b24595e895b2ba
- read: 2026-12-14T22:35:10+00:00
- model: opus
- story type: claim

## Retell

1. On December 9, OpenAI published its first report on how much electricity and water it takes to answer a question in ChatGPT and its coding tool Codex.
2. The headline numbers are tiny, 0.33 watt-hours and 0.002 milliliters of water, but they describe the median question, and the average question used almost nine times the electricity and about 485 times the water.
3. OpenAI promoted the small 'typical' figures on X with a chart showing 250,000 questions per bottle of water, and its own footnote says the 0.002 mL figure may not be cooling water at all.
4. Training is counted separately and is not small: pretraining one recent flagship model came to 2.43 watt-hours per question it has answered, and OpenAI says not to add that to the per-question figures. Google and Mistral also report it separately, and none of the companies' numbers was checked by anyone with access to the underlying data.
5. Outside estimates roughly match the median electricity figure, a Wired story got ChatGPT's question volume wrong by a factor of 30, and OpenAI says it will publish water use only for data centers it owns in the future.

About: The small per-question water and energy numbers that OpenAI and Google publicize are medians that leave out heavy users and training, so they understate what an average question and the whole service use.

## Answers

### 1. Relevance, sentence by sentence

Most sentences serve the headline. A few are there only because they are true: the historical training splits from Google and Meta, the Mistral training-emissions equivalence, and the detail about the 34% monthly decline.

> Google researchers found that from 2019 to 2021 about two-fifths of Google's machine-learning energy went to training
> the emissions from training its Large 2 model equal those of about 18 billion of its replies

### 2. The stranger's reading

Three sentences invite a wrong reading: the definition of how totals are built, the heading claiming no one checked the data even though Mistral was audited, and Altman's earlier 'average' figure, which sits next to the new average without being reconciled.

> Totals are built from the average, not the median: total energy divided by the number of questions.
> Checked by no one with the data

### 3. What a stranger needs to know first

The page supplies the history of OpenAI's disclosures (declining MIT Technology Review in 2025, Altman's 0.34 Wh) and why OpenAI says it wrote the report. Two things a stranger needs early are missing: why a median differs so much from an average here (heavy users), which only comes in the second section, and that the report also counts water at power plants.

> OpenAI says it wrote the report because public estimates ranged from a bottle of water per email to five drops per prompt
> OpenAI says power users pull the average up and that the median best represents most users.

### 4. What the reader walks away with

What happened ends on OpenAI's history, not on the point that the figures are medians that leave out training. Most later sections land their point: the median/average gap, the footnote, training being a different kind of number, and the coverage error. 'What outside estimates found' ends on OpenAI's 'align well / not directly comparable', which states both sides without saying which holds.

> The report says "we recommend against explicitly combining it with inference energy and water usage."
> OpenAI's report says its results "align well" with other industry estimates and also that they are "not directly comparable."

### 5. The plain top

The first sentence reports that the report was published, but not the news the headline claims. What happened is three paragraphs and argues no side. However, it gives only the median and never says it leaves out training or that the average is far higher.

> OpenAI published a report on December 9 estimating how much electricity and water it takes to answer a question in ChatGPT or its coding tool, Codex.

### 6. Every name identified

OpenAI, Codex, Altman, Mistral and Google are identified. Watershed is not explained, and neither are Epoch AI, Resilio and Hubblo, Carbone 4, ADEME, or France's regulator (the table names them but the prose doesn't). No change in a government position is involved.

> John Bistline, head of science at Watershed, reviewed drafts of OpenAI's method
> With Carbone 4 and ADEME; audited by Resilio and Hubblo

### 7. Model prose

There is little filler. One sentence narrates what is missing instead of stating it.

> The report does not say how many of its sampled questions ran at that data center.

### 8. Primary over outlet

Facts generally come from primary records. The one exception is the closing claim about future updates, which rests only on Wired, and Wired's reliability is questioned on the same page.

> Wired reports the company does not plan regular updates of the per-question water figures.

### 9. The Catch

The Catch (medians shown as 'typical', with a footnote saying the water figure may not be cooling water) is the right misreading to target, and OpenAI's defense (power users pull the average up) is on the page. Missing: Altman's 2025 'average' versus the new average (reported under Q2), and the reason Google's median water is about 130 times OpenAI's.

> The word "median" appears only in the chart's footer.
> OpenAI says power users pull the average up and that the median best represents most users.

### 10. Said once

The median/average figures appear in prose and again in the small table directly below. The outside estimates appear in prose and again in the large table. The dek and the first section also both give the ~485x/~500x ratio.

> OpenAI's average question used 2.9 watt-hours, almost nine times the median. At the data center it used 0.97 milliliters of water, about 485 times the median.
> Epoch AI estimated in February 2025 that a typical GPT-4o question used about 0.3 watt-hours, close to OpenAI's new median.

### 11. Shape means a visual

The median-versus-average gap (a number against a baseline) is best shown as a chart, and the current table doesn't show the 485x scale. The training-versus-inference comparison (2.43 Wh against 0.33 and 2.9) is told only in prose and would make a simple bar.

> about seven times the median question and a little below the average

### 12. Transitions

Most transitions work. The Coverage section is about question counts and totals, but the page has said OpenAI gives no total and never multiplies one, so it arrives without a reason.

> Any total built from these per-question figures depends on how many questions ChatGPT gets

### 13. Headline

The headline mostly stands alone. It puts Gemini on an equal footing, though the story is about OpenAI's report, and it doesn't say that the medians are far below the average.

> ChatGPT and Gemini's per-question water and energy figures are medians that leave out training

### 14. Broken text

Nothing reads broken. Table cells are filled and the headings have content. The pull-quote attribution line is a label but works.

> OpenAI's technical report · December 9, 2026 · Footnote 3, Inference Water and Energy Use

### 15. Past stories

None of the site's past stories covers AI energy use. The page names no event from the list, so no links are missing.

> AI energy [link: /events/ai-energy/] · Dec. 9, 2026 · Updated Dec. 14, 2026

### 16. Freshness

I found no new developments after December 12 beyond follow-up coverage. That coverage (Dataconomy, Dec. 14; AlphaSignal; Particle) gives two report figures the page leaves out: OpenAI's power-plant water for U.S. sites (median about 0.91 mL, average about 11 mL, just under 12 mL in total per average U.S. question) and the March-to-July decline (average electricity down 27%, data-center water down 49%). These come from secondary write-ups and should be checked against the report.

> https://dataconomy.com/2026/12/14/openai-reports-chatgpt-energy-and-water-use-fell-sharply/
> https://alphasignal.ai/news/openai-reveals-how-much-water-and-power-chatgpt-really-burns
> https://particle.news/story/openai-discloses-perquery-energy-water-and-emissions-for-chatgpt

### 17. Source independence

The page checks the claim against records OpenAI did not produce (Epoch AI, Microsoft/Joule, Jegham, UC Riverside), all of which are models without OpenAI's data. It quotes OpenAI's own framing (the X chart, 'typical' query, power users) before answering it. No one independent has verified the figures, and the page says so.

> Researchers outside the companies have modeled a question's energy from assumptions about chips and replies, without the companies' data.
> OpenAI announced the report on X as a study of a "typical" query

### 18. Motive

OpenAI's stated motive is attributed to it, with the context it cites (estimates ranging from a bottle per email to five drops per prompt). Its reason for having no community-level data (it rents its data centers) is also attributed.

> OpenAI says it wrote the report because public estimates ranged from a bottle of water per email to five drops per prompt, and those studies measured different things.
> OpenAI says that because it rents its data centers, it has no data on how any one of them affects a community's water or grid.

## Must fix

Each is a lead. Check it against the page and the record before changing anything, then
replace `open` with `fixed` or `declined: <the reason>`. Publishing waits on these.

### E1 (question 2, sentence, impact 4)

This reads backward. It sounds as if a total is calculated by dividing, when the average is total energy divided by questions, so a total is the average times the number of questions. A reader can't tell why this matters or what the correct way to multiply is.

> Totals are built from the average, not the median: total energy divided by the number of questions.

Disposition: fixed

### E2 (question 2, sentence, impact 4)

Altman's 'average' of 0.34 Wh is almost exactly the new median and about a ninth of the new average of 2.9 Wh. The page never says so, so a reader may think the new report confirms Altman. In fact it suggests his 'average' was a median or out of date. This is a likely misreading the page leaves standing.

> its chief executive, Sam Altman, put the average question at 0.34 watt-hours without describing a method.

Disposition: declined: What happened stays plain news; the next section says Altman's 0.34 is close to the new median, not the new average.

### E3 (question 3, gap, impact 4)

The table says OpenAI's figures include 'power-plant water for U.S. sites', but the prose never gives that number. A reader takes 0.002 mL, or 0.97 mL, as the whole water cost. They need OpenAI's own power-plant water figures, median and average, next to the data-center figures.

> In July 2026 that question used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says.

Disposition: fixed

### E4 (question 4, gap, impact 4)

What happened ends here, and the reader never learns from the top that the figures are medians far below the average and leave out training, which is what the headline promises. The point the story turns on only arrives in later sections.

> a month later, its chief executive, Sam Altman, put the average question at 0.34 watt-hours without describing a method.

Disposition: fixed

### E5 (question 16, gap, impact 4)

According to coverage, the report gives power-plant water of about 0.91 mL (median) and about 11 mL (average), for a total of about 12 mL per average U.S. question. That is the largest water number in the report and is not on the page. It changes the headline's water story. Verify it against the report and add it.

> https://alphasignal.ai/news/openai-reveals-how-much-water-and-power-chatgpt-really-burns

Disposition: fixed

### E6 (question 2, sentence, impact 3)

The heading 'Checked by no one with the data' contradicts this sentence. A reader can't tell whether the auditors saw Mistral's data. Either the heading is wrong for Mistral or the page needs to say what the audit covered.

> Mistral's study was audited by two consultancies, Resilio and Hubblo

Disposition: fixed

### E7 (question 5, gap, impact 3)

After defining the median, the top should give the average (2.9 Wh, 0.97 mL) and note that training is excluded, so the plain account matches the headline.

> Its "typical" question is the median, the one in the middle: half of questions used less, half used more.

Disposition: fixed

## Notes

Smaller points, most reader impact first. Fix the ones worth it; nothing waits on them.

- N1 (question 9, impact 3): Google's median water figure for the data center alone is about 130 times OpenAI's 0.002 mL. The page never addresses this, though it would support the footnote's suggestion that 0.002 mL is an artifact. ("Its water figure, 0.26 milliliters, counts only water at the data center, and its figures cover text prompts only and leave out training.")
- N2 (question 1, impact 2): These are old company-wide splits from different years and different measures. They support 'training is not small' only loosely, and Meta's fifth plus 70 percent leaves 10 percent unexplained, which a reader will stop on. Move it down a level or cut it to one clause. ("Google researchers found that from 2019 to 2021 about two-fifths of Google's machine-learning energy went to training and three-fifths to answering, and Meta researchers wrote in 2022 that about a fifth of Meta's AI power capacity was for training and 70 percent for answering.")
- N3 (question 1, impact 2): A number nobody asked for. Without Mistral's total reply count it cannot be compared with OpenAI's 2.43 Wh per question. ("Mistral reports training the same way, separately: the emissions from training its Large 2 model equal those of about 18 billion of its replies.")
- N4 (question 2, impact 2): Given in the top with no counterweight, OpenAI's own image becomes the reader's takeaway before the page has said it is a median. ("about the size of a sesame seed, OpenAI says")
- N5 (question 4, impact 2): The section ends on two quotes that contradict each other, with no conclusion. The reader needs to be told that outside models match the median electricity figure, not the average. ("OpenAI's report says its results "align well" with other industry estimates and also that they are "not directly comparable."")
- N6 (question 6, impact 2): A reader doesn't know what Watershed is or whether it is independent of OpenAI. ("John Bistline, head of science at Watershed, reviewed drafts of OpenAI's method")
- N7 (question 8, impact 2): The page has just shown Wired making an error, and now relies on Wired alone for OpenAI's plans. It should either cite OpenAI's own statement or say OpenAI has not said. ("Wired reports the company does not plan regular updates of the per-question water figures.")
- N8 (question 10, impact 2): This table only repeats the paragraph above it. Either drop it or add the power-plant water row so it tells the reader something new. ("OpenAI's typical question and its average question, July 2026")
- N9 (question 11, impact 2): Three numbers on one scale (median, training per question, average) are given in prose only. A small bar chart would show them at a glance. ("Its pretraining, the stage that takes most of the energy, came to 2.43 watt-hours for each question the model had answered by October 7")
- N10 (question 12, impact 2): The reader hasn't been shown why a total matters or what an error of 30 times would do to one. The section needs a link back to the 'Totals are built from the average' point. ("Any total built from these per-question figures depends on how many questions ChatGPT gets, and one report of OpenAI's figures got that count wrong.")
- N11 (question 13, impact 2): The event (OpenAI's new report) is not in the headline, and Gemini is named even though the news is OpenAI's December 9 report. A stranger doesn't learn what happened. ("ChatGPT and Gemini's per-question water and energy figures are medians that leave out training")
- N12 (question 13, impact 2): 'in its chart' is unclear. It means the median shown in OpenAI's X chart, which the reader hasn't met yet. ("OpenAI's December 9 report puts its average question at nearly 500 times the water of the typical one in its chart.")
- N13 (question 16, impact 2): Dec. 14 coverage leads with the March-to-July drop (electricity per question down 27%, water down 49%). The page doesn't mention it, and it bears on how fast the per-question figures go stale. ("https://dataconomy.com/2026/12/14/openai-reports-chatgpt-energy-and-water-use-fell-sharply/")
- N14 (question 1, impact 1): This is background on OpenAI's past reluctance, and it sits in the top where space should go to the medians-and-training point. ("In May 2025 it had declined to give MIT Technology Review any figures")
- N15 (question 6, impact 1): Carbone 4 and ADEME appear only in the table and are not explained. ("With Carbone 4 and ADEME; audited by Resilio and Hubblo; France's regulator says it cannot be verified")
- N16 (question 6, impact 1): '0.03 g' has no label saying what it measures (grams of CO2-equivalent). ("0.24 Wh, 0.26 mL, 0.03 g (median)")
- N17 (question 7, impact 1): This repeats that training is left out, which the section heading and its first paragraphs already established. ("OpenAI's report says it does not analyze training energy systematically, and Google's 2025 paper leaves training to future work.")
- N18 (question 10, impact 1): The comparison table below repeats these figures one for one. ("Microsoft researchers, in the journal Joule, modeled a median of 0.31 watt-hours for the largest models. A preprint led by Nidhal Jegham put a short GPT-4o prompt at 0.42 watt-hours.")

## Changes after this read

What the story view says now that it did not when it was read (- before, + now).

```
-OpenAI's December 9 report puts its average question at nearly 500 times the water of the typical one in its chart.
+OpenAI's December 9 report puts its average question at nearly 500 times the water of the typical one it posted on X.
-OpenAI published a report on December 9 estimating how much electricity and water it takes to answer a question in ChatGPT or its coding tool, Codex. Its "typical" question is the median, the one in the middle: half of questions used less, half used more. In July 2026 that question used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says.
-OpenAI says it wrote the report because public estimates ranged from a bottle of water per email to five drops per prompt, and those studies measured different things. In May 2025 it had declined to give MIT Technology Review any figures; a month later, its chief executive, Sam Altman, put the average question at 0.34 watt-hours without describing a method.
+OpenAI published a report on December 9 estimating how much electricity and water it takes to answer a question in ChatGPT or its coding tool, Codex. Its "typical" question is the median, the one in the middle: half of questions used less, half used more. In July 2026 that question used 0.33 watt-hours of electricity and 0.002 milliliters of water at the data center, about the size of a sesame seed, OpenAI says. The report also gives the average question, 2.9 watt-hours and 0.97 milliliters, and gives the energy used to train a model separately.
+OpenAI says it wrote the report because public estimates ranged from a bottle of water per email to five drops per prompt, and those studies measured different things. In May 2025 it had declined to give MIT Technology Review figures on the energy its models use to answer questions; a month later, its chief executive, Sam Altman, put the average question at 0.34 watt-hours without describing a method.
-OpenAI's average question used 2.9 watt-hours, almost nine times the median. At the data center it used 0.97 milliliters of water, about 485 times the median. OpenAI says power users pull the average up and that the median best represents most users.
+OpenAI's average question used almost nine times the median's electricity and about 485 times its water at the data center. OpenAI says power users pull the average up and that the median best represents most users. Altman's 2025 "average" of 0.34 watt-hours is close to the new median, not the new average.
-Google's median text prompt to its Gemini apps used 0.24 watt-hours in May 2025, a little less than OpenAI's median. Its water figure, 0.26 milliliters, counts only water at the data center, and its figures cover text prompts only and leave out training.
+Water at power plants (U.S. sites)
+0.91 mL
+11 mL
+OpenAI reports the water power plants use to make that electricity separately, for U.S. sites, and says the two counts should not be added because they may draw on different watersheds; the table gives both.
+Google put its median text prompt to its Gemini apps in May 2025 at 0.24 watt-hours. Its water figure, 0.26 milliliters, counts only water at the data center, and its figures cover text prompts only and leave out training.
-Totals are built from the average, not the median: total energy divided by the number of questions. OpenAI's report gives no total for ChatGPT and leaves out the energy used to make the chips and buildings.
+A total multiplies the average, not the median, by the number of questions, since the average is total energy divided by that number. OpenAI's report gives no total for ChatGPT and leaves out the energy used to make the chips and buildings.
-OpenAI gives training separately, for one recent flagship model. Its pretraining, the stage that takes most of the energy, came to 2.43 watt-hours for each question the model had answered by October 7: about seven times the median question and a little below the average.
+OpenAI gives training separately, for one recent flagship model. Its pretraining, the stage the report says takes most of the energy, came to 2.43 watt-hours for each question the model had answered by October 7: about seven times the median question and a little below the average.
-Mistral reports training the same way, separately: the emissions from training its Large 2 model equal those of about 18 billion of its replies. Across all of a company's AI work, the splits on record are older. Google researchers found that from 2019 to 2021 about two-fifths of Google's machine-learning energy went to training and three-fifths to answering, and Meta researchers wrote in 2022 that about a fifth of Meta's AI power capacity was for training and 70 percent for answering. OpenAI's report says it does not analyze training energy systematically, and Google's 2025 paper leaves training to future work.
-Checked by no one with the data
-John Bistline, head of science at Watershed, reviewed drafts of OpenAI's method; the report says his review "did not include access to the underlying data or code, or independent verification of the results." Google says no third party verified its figures. Mistral's study was audited by two consultancies, Resilio and Hubblo, though France's communications regulator says its published release cannot be verified.
+Mistral reports training the same way, separately: the emissions from training its Large 2 model equal those of about 18 billion of its replies. Across all of a company's AI work, the splits on record are older. Google researchers found that from 2019 to 2021 about two-fifths of Google's machine-learning energy went to training and three-fifths to answering, and Meta researchers wrote in 2022 that about a fifth of Meta's AI power capacity was for training and 70 percent for answering, with the remaining tenth for experiments. OpenAI's report says it does not analyze training energy systematically, and Google's figures leave training out.
+Who checked the figures
+John Bistline, head of science at Watershed, reviewed drafts of OpenAI's method; the report says his review "did not include access to the underlying data or code, or independent verification of the results." Google says no third party verified its figures. Carbone 4, which did Mistral's study, credits two consultancies, Resilio and Hubblo, with an independent audit, though France's communications regulator says Mistral's published release cannot be verified.
-Researchers outside the companies have modeled a question's energy from assumptions about chips and replies, without the companies' data. Epoch AI estimated in February 2025 that a typical GPT-4o question used about 0.3 watt-hours, close to OpenAI's new median. Microsoft researchers, in the journal Joule, modeled a median of 0.31 watt-hours for the largest models. A preprint led by Nidhal Jegham put a short GPT-4o prompt at 0.42 watt-hours. UC Riverside researchers estimated 16.9 milliliters of water per GPT-3 request, counting power plants as well as data centers and assuming 4 watt-hours a request.
-OpenAI's report says its results "align well" with other industry estimates and also that they are "not directly comparable."
+OpenAI's report says its results "align well" with other industry estimates and also that they are "not directly comparable." Other researchers have modeled a question's energy from assumptions about chips and replies. Epoch AI estimated in February 2025 that a typical GPT-4o question used about 0.3 watt-hours, close to OpenAI's new median. Microsoft researchers, in the journal Joule, modeled a median of 0.31 watt-hours for the largest models. A preprint led by Nidhal Jegham put a short GPT-4o prompt at 0.42 watt-hours. UC Riverside researchers estimated 16.9 milliliters of water per GPT-3 request, counting power plants as well as data centers and assuming 4 watt-hours a request. The three energy models land within a tenth of a watt-hour of OpenAI's median and far below its average.
-Google Aug. 2025
-0.24 Wh, 0.26 mL, 0.03 g (median)
+Google May 2025
+0.24 Wh, 0.26 mL, 0.03 g CO2-equivalent (median)
-Any total built from these per-question figures depends on how many questions ChatGPT gets, and one report of OpenAI's figures got that count wrong.
+Any total built from these figures depends on how many questions ChatGPT gets, and one report of OpenAI's figures got that count wrong.
```
