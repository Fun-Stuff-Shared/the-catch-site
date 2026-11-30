# US proposes tariffs on 14 economies over excess capacity: the record

Every fact line ends with its source: the record id and the record's words in square brackets (straight quotes, or curly quotes when the words hold straight ones; `admit.py check` verifies each one), or `[lead: URL]` for something found but not admitted, with the reason. A fact with neither is not in the record.

## The explanations

Question 1: what is the act's status, imposed or proposed?
- A. New tariffs were put on China and the others this week (the framing in PBS NewsHour's Nov. 27 segment and Al Jazeera's Nov. 27 headline). If true: a final action with an effective date, a Federal Register notice of action, CBP guidance. Should not find: an open comment period and hearings before any action.
- B. The determinations are final; the tariffs are only proposed (USTR's notices). If true: comments due, hearings scheduled, no effective date. Should not find: any effective date or HTS change.
- C. Proposed in form but settled in practice: the rates are "baked in" (Greer, to CNBC). If true: rates tied to signed deals, partners told in advance. Should not find: open questions in the notice on the rate itself.

| Evidence | A | B | C |
|---|---|---|---|
| Each notice is a "Notice of determination, request for comments, and notice of public hearing" [ustr-notice-china: "Notice of determination, request for comments, and notice of public hearing."] | I: a notice of action would say so | C | C |
| Comments due Jan. 5, 2027; hearings from Jan. 25, 2027 [ustr-notice-china: "January 5, 2027: Submit written comments by this date."] [ustr-notice-china: "January 25, 2027: The Section 301 Committee will convene public hearings"] | I: nothing takes effect before the hearing | C | C |
| The notice asks for comment on the rate itself [ustr-notice-china: "The Trade Representative invites comments on the proposed action and the tariff rate to be applied."] | I | C | I: the rate is an open question in the record |
| Greer: none would take effect for a couple of months [cnbc-2026-11-25-greer: "I don't think any of these would actually take effect earlier than a couple months from now"] | I | C | C |
| A senior official: the tariffs are "in the proposal phase", no timeline [cbs-2026-11-25-introduce: "a senior administration official said the tariffs are in the proposal phase and did not provide an implementation timeline"] | I | C | C |
| Greer: "a lot of this is baked in" [cnbc-2026-11-25-greer: "I think a lot of this is baked in"] | | C | C |
| Precedent: the forced-labor tariffs were proposed in June with comments due July 6 and hearings July 7 [ustr-forced-labor-proposal-2026-06-05: "July 6, 2026: Submit written comments by this date."], and took effect July 24 [ustr-forced-labor-action-2026-07-28: "on or after 12:01 a.m. eastern time on July 24, 2026"] | I | C | C |

Survives: B, and C as a reading of B (the rates track signed deals, but the notice still asks for comment on the rate). Ruled out: A, by the notice's own type and dates, and by the official's "proposal phase". The result turns on the notices' DATES section and would change only if a notice of action is published before the hearings; the Federal Register held none of the 14 as of Nov. 28 (its API lists only the separate Brazil notice for USTR since Nov. 20) [lead: https://www.federalregister.gov/api/v1/documents.json?conditions%5Bagencies%5D%5B%5D=trade-representative-office-of-united-states&conditions%5Bpublication_date%5D%5Bgte%5D=2026-11-20, a search result, not a record].

Question 2: are these higher tariffs, or the 2025 rates rebuilt on new legal ground after the Supreme Court's ruling?
- A. An escalation: higher tariffs on allies and China (WSJ's and AP's headlines; Wyden calls them "price-hiking"). If true: proposed rates above what each economy paid under the 2025 deals. Should not find: rates matching or below the deal rates.
- B. Restoration: the 2025 deal rates, rebuilt under Section 301 after the ruling (Goldman Sachs and Capital Economics in AP; Wyden: "reconstruct his illegal global tariffs"; Greer: "top up a few percentage points"; the WSJ's own sources before the release). If true: proposed rates at the deal rates, net of the forced-labor duties now paid. Should not find: rates above the deal rates.
- C. Mixed: restoration for economies with deals, a higher asking price for those without (Vietnam, India, Singapore). If true: rates that fall to the deal level only "were" a deal reached.

Each economy, in percent: before the ruling, now, proposed, and the alternative.

| Economy | Before Feb. 24 (2025 orders) | Now (forced-labor 301, since July 24) | Proposed "up to" | Net of | Alternative in the notice |
|---|---|---|---|---|---|
| China | 20 (10 + 10) | 12.5 | 20; Annex A 10; Annex B exempt | the forced-labor 301 duty | 40 if engagements fail |
| EU | 15 all-in | 10 all-in | 15 | MFN and existing 301 | 20 |
| Japan | 15 all-in | 12.5 all-in | 15 | MFN and existing 301 | 20 |
| Korea | 15 all-in | 12.5 all-in | 15 | MFN and existing 301 | 25 |
| Switzerland | 15 all-in | 12.5 all-in | 15 | MFN and existing 301 | 20 |
| Taiwan | 20 | 10 all-in | 15 | MFN and existing 301 | 25 |
| India | 25 | 10 | 25 | existing 301 | 17 with a trade agreement |
| Vietnam | 20 | 12.5 | 35 | existing 301 | 20 with a trade agreement |
| Singapore | 10 | 12.5 | 20 | existing 301 | 10 with an agreement |
| Indonesia | 19 | 10 | 18 | existing 301 | 25 |
| Malaysia | 19 | 10 | 18 | existing 301 | 25 |
| Thailand | 19 | 12.5 | 18 | existing 301 | 25 |
| Cambodia | 19 | 10 | 18 | existing 301 | 25 |
| Bangladesh | 20 | 10 | 18 | existing 301 | 20 |

Sources for the table: before the ruling, CBP's Feb. 10, 2026 overview for China, India and the four "replacement" rates [cbp-tariff-overview-2026-02-10: "20% total"] [cbp-tariff-overview-2026-02-10: "25% Russian Oil rate for India no longer in effect, 25% Reciprocal rate remains"] [cbp-tariff-overview-2026-02-10: "Higher of either the MFN (Column 1) rate or 15% (MFN + Reciprocal rate)"], and Annex I of Executive Order 14326 for the rest [eo-14326-annex-2025-07-31: "Vietnam"]; Singapore is not in Annex I, so it paid the 10 percent for the rest of countries [cbp-tariff-overview-2026-02-10: "10% for rest of countries"]. Now: [ustr-forced-labor-action-2026-07-28: "For goods of all other investigated economies, the Trade Representative shall impose a tariff rate of 12.5 percent."] [ustr-forced-labor-action-2026-07-28: "For a product of Japan, Korea, or Switzerland, where such product's MFN tariff is less than 12.5 percent"]. Proposed and alternative: each economy's notice (ustr-notice-*).

| Evidence | A | B | C |
|---|---|---|---|
| Against today, every proposed rate is higher (table, columns 2 and 3) | C | C | C |
| China's 20 is the Kuala Lumpur rate [ustr-notice-china: "This proposal accounts for the commitments and 20 percent tariff rate announced as part of the Kuala Lumpur Joint Arrangement"], the same 20 paid before the ruling [cbp-tariff-overview-2026-02-10: "20% total"] | I: no rise over the deal | C | C |
| EU, Japan, Korea, Switzerland: 15 proposed, 15 all-in before the ruling | I | C | C |
| India 25 = 25 before; Taiwan 15 < 20; Indonesia, Malaysia, Thailand, Cambodia 18 < 19; Bangladesh 18 < 20 | I | C | C |
| Vietnam 35 > 20 before, falling to 20 only with an agreement [ustr-notice-vietnam: "or the commitments and a tariff rate of 20 percent, were Vietnam to reach an Agreement on Reciprocal Trade with the United States"] | C | I: above the deal rate | C |
| Singapore 20 > 10 before, 10 with an agreement [ustr-notice-singapore: "adjusting the tariff rate applied to each good to 10 percent"] | C | I | C |
| Goldman: returns most tariffs to where they were before the ruling; overall rate 7.8% to 9.2% [ap-2026-11-25-plans: "Goldman Sachs calculates that the proposal would return most tariffs on the affected countries to where they were before the Supreme Court ruling in February."] | I | C | C |
| Greer: "top up a few percentage points", except China, "so it will go up some" [cnbc-2026-11-25-greer: "When it all nets out, it really will just top up a few percentage points."] | I | C | C |

Survives: C, with B for 12 of 14 economies. A is ruled out against the 2025 baseline for 12 economies (at or below the deal rate) and survives only against today's lower forced-labor rates, which every row exceeds. B is ruled out for Vietnam and Singapore, whose proposed rates exceed what they paid before the ruling unless they sign agreements. The result turns on the "before" column. Two rows could be wrong: Taiwan and Bangladesh signed agreements on Feb. 12 and Feb. 9, 2026 [ustr-notice-taiwan: "Taiwan"] whose rates may have been applied in the days before the ruling, which would lower their "before" figure; and the Annex I page is the July 2025 text, amended later for some economies. If either is wrong, those rows still sit at or below the deal rate, so the result holds.

AP's "total rate of 45%" for some Chinese goods [ap-2026-11-25-plans: "For some Chinese goods, the new 20% tariff will be stacked on top of other import taxes for a total rate of 45%."] is the official's own account: 20 on top of the first-term technology-transfer tariffs of about 25 [cnbc-2026-11-25-greer: "the 20% rate will come on top of the so-called forced technology transfer-related tariffs of roughly 25%"]. "Net of" in the China notice nets only the forced-labor duty [ustr-notice-china: "net of the rate of duty applied to the good under the Section 301 investigation related to China’s failure to impose and effectively enforce a prohibition on the importation of goods produced with forced labor"], so the first-term duties stay. The 45 is not wrong for goods on the 25 percent lists. Whether those goods also paid 20 + 25 = 45 before the ruling is not in any admitted record (CBP's overview lists the 20 percent emergency rate but not how it combined with the first-term duties), so the page says only that the 45 counts the first-term tariffs.

Question 3: why now?
- A. USTR's reason: the practices create excess capacity, and talks at the G7, G20 and WTO have not fixed it (Greer). If true: the record of findings; nothing forcing the date.
- B. To rebuild, under a law the courts have not struck down, the tariffs (and revenue) the ruling took away (AP's own framing; Wyden; Natixis's Garcia-Herrero; NUS's Chen Bo; CNBC's chronology). If true: the investigation opened soon after the ruling; rates match the struck-down ones. Should not find: an investigation predating the ruling.
- C. Leverage on China before the truce ends Jan. 10 and the G20 in December (Garcia-Herrero; Elms of the Hinrich Foundation). If true: a 40 percent fallback tied to talks; timing just before the summit.
- D. A statutory clock. Section 304 sets a deadline for the determination; this one was due by March 11, 2027 (pending the statute's text). If true: a decision near the deadline. Should not find: a determination months early.
- E. The WSJ's line that unveiling it this week "could help divert attention" from the Nvidia/Huang controversy is that paper's own reading, not an explanation any record supports; held as one attributed clause, not scored [wsj-2026-11-24-prepares: "Unveiling the USTR investigation this week could help divert attention from the continuing controversy surrounding Nvidia Chief Executive Jensen Huang"].

| Evidence | A | B | C | D |
|---|---|---|---|---|
| Greer's stated reason [ustr-release-2026-11-25: "President Trump is proposing to take action to bring about the elimination of these unfair acts, policies, and practices"] | C | | | |
| Ruling Feb. 20 [scotus-learning-resources-2026-02-20: "Held: IEEPA does not authorize the President to impose tariffs."]; 10 percent stopgap for 150 days from Feb. 24 [proclamation-11012-section-122: "I impose, for a period of 150 days, a temporary import surcharge of 10 percent ad valorem"]; investigation opened March 11 [ustr-initiation-notice-2026-03-17: "March 11, 2026: The U."]; forced-labor duties from July 24 | | C | | |
| Rates match the 2025 deal rates for 12 of 14 (Q2) | | C | | |
| China: 40 percent "should the Trade Representative find that ongoing engagements with China inadequately address" the issues [ustr-notice-china: "should the Trade Representative find that ongoing engagements with China inadequately address the issues raised in this investigation"]; truce terms to Nov. 10, 2026 in the order [eo-14358-china-2025-11-04: "maintain the suspension of heightened reciprocal tariffs on imports of the PRC until 12:01 a.m. eastern standard time on November 10, 2026"] | | | C | |
| Determination on Nov. 25, three and a half months before a March 11, 2027 deadline | | | | I: not forced by the clock |

Survives: A (the stated reason, attributed), B and C, which do not exclude each other: B explains the instrument and the rates, C the China fallback and the timing, A is the legal finding the statute requires. D is ruled out as the reason for the date (the deadline was months away), pending the statute's text. The page states A as USTR's reason, B as the reading of economists and critics with the dated chain as its evidence, and does not assert a motive.

## The story

The U.S. trade representative, Jamieson Greer, on Nov. 25 found that 14 economies, among them China, the European Union, Japan and India, keep factories running beyond demand, and proposed tariffs of up to 15 to 35 percent on their goods.
Nothing has taken effect: the rates are proposals, open for comment until Jan. 5, with hearings from Jan. 25.
For 12 of the 14, the proposed rate equals or falls below what they paid under the 2025 tariffs the Supreme Court struck down in February, rebuilt now under a trade law the ruling left standing.
Coverage called them new tariffs already imposed, and gave Vietnam and India the lower rates they get only if they sign deals; Vietnam's proposal is 35 percent and India's 25.
The final rates come after the hearings; when the same office used this law for forced-labor tariffs this year, it made its findings June 2, published its proposal June 5, and the tariffs took effect July 24.

## The plan

Headline: US proposes tariffs that would restore most 2025 rates on China, EU and 12 others (working; "new" and "higher" stay out because 12 of 14 return to the 2025 rate, and nothing is imposed)

What happened (sentence 1, 2):
1. What did the US do? USTR found 14 economies' practices "unreasonable" and burdensome to US commerce [ustr-release-2026-11-25: "the acts, policies, and practices of 14 economies relating to structural excess capacity and production in manufacturing sectors are unreasonable and burden or restrict U.S. commerce"], and proposed tariffs.
2. Which economies? The 14 named [ustr-release-2026-11-25: "The 14 economies covered by today’s determinations are China, the European Union, Singapore, Switzerland, Indonesia, Malaysia, Cambodia, Thailand, Korea, Vietnam, Taiwan, Bangladesh, Japan, and India."]; no finding yet on Mexico and Norway.
3. How much? Up to 15 for the EU, Japan, Korea, Switzerland, Taiwan; 18 for five Asian exporters; 20 for China and Singapore; 25 India; 35 Vietnam (each notice).
4. In effect? No: comments by Jan. 5, hearings from Jan. 25 [ustr-notice-china: "January 25, 2027: The Section 301 Committee will convene public hearings"].

The rates, country by country (sentence 3): opens on "is this a tariff increase?"
1. What do these goods pay now? 10 or 12.5 percent under the forced-labor tariffs since July 24 [ustr-forced-labor-action-2026-07-28].
2. What did they pay before February? The 2025 deal rates (CBP overview, Annex I).
3. What does "up to 15 percent, net of" mean? The new duty fills the gap up to the stated total; it does not stack on the forced-labor duty [ustr-notice-eu: "a tariff rate of 15 percent, net of MFN rates and existing Section 301 tariffs"].
4. The table: before, now, proposed, alternative.
5. Who goes higher than before? Vietnam and Singapore, unless they sign agreements.
6. China: 20 net of the forced-labor duty, on top of the first-term duties of about 25; 45 total for those goods, the same as before the ruling; 40 if talks fail; Annex B exempt (the "30-for-30" list).

Why now (sentence 3, second half): opens on "why under this law, and why now?"
1. The ruling and the stopgap: Feb. 20, 150 days of 10 percent from Feb. 24, then the forced-labor tariffs.
2. This investigation opened March 11, three weeks after the ruling.
3. USTR's stated reason, in Greer's words.
4. What critics and economists say it is: Wyden ("reconstruct"), Goldman ("return most tariffs"), Capital Economics.

The sides (in the rates section or its own, short): China ("false proposition"), the EU ("strongly reject the premise"), Japan (regret), India and Malaysia (no excess capacity), Wyden; the USW for.

The Catch (sentence 4): opens on "what did coverage get wrong?"
1. Told as done: PBS NewsHour [pbs-2026-11-27-brooks-capehart: "And this week he brought back tariffs on China, the E.U., Brazil, Taiwan, and others."]; Al Jazeera's "slapped" headline [aljazeera-2026-11-27-slapped: "Trump embraced Xi, then slapped new tariffs on China"]; versus the notice's type and dates.
2. Deal rates given as the proposal: France 24 [france24-2026-11-26-unacceptable: "Vietnam also faces a 20-percent tariff; Cambodia and Indonesia 18 percent; and India 17 percent, according to the USTR's office."]; Al Jazeera on Vietnam [aljazeera-2026-11-25-which: "That keeps China above Vietnam, which also faces a proposed rate of 20 percent."]; versus the Vietnam and India notices (35 and 25; 20 and 17 only "were" a deal reached). AP's Nov. 26 story had Vietnam right [ap-2026-11-26-anger: "Vietnam, facing tariffs of up to 35%, said it’s working with the U.S. on a trade deal."].
3. "Higher": against what? Higher than today, back to 2025 for 12 of 14.

What happens next (sentence 5):
1. Comments Jan. 5, hearings Jan. 25, then a final notice.
2. Precedent: forced-labor proposal June, hearings July 7, effective July 24.
3. Mexico and Norway still open; China truce talks and the G20.

Review r1 (RECORD INCOMPLETE) judged: (1) alternatives above the 2025 rate: verified, already in the table; the 12-of-14 claim now says it compares the proposed rate, not the alternative. (3) MFN comparability: verified; the forced-labor claim and page now say the EU, Taiwan, Japan, Korea and Switzerland rates count the MFN duty and are zero where MFN is already that high. (4) 'beyond demand' paraphrase: fixed, USTR's term quoted. (5) Singapore's 'or other negotiations': verified in the notice, added. Held without change to the five sentences: (2) the EU's 15 percent ceiling dispute, (5) Gan Kim Yong's Nov. 26-27 remarks, (6) Vietnam's Nov. 21 resolution, (7) the Court of International Trade challenge to the forced-labor tariffs (WSJ notes it), (8) EO 14257 and the 2018 China actions, (9) the September truce extension and Nov. 10 USTR extensions, (10) Wyden's and the USW's full statements. Unverified leads among these are listed below.

Background held: Brazil's separate Section 301 modification (Nov. 25 release, publishing Nov. 30); Greer's WSJ letter; the He Lifeng call readout; the 1,070 comments and 140 witnesses; Section 232 exemptions in each notice; Annex A and B product lists; the forced-labor lawsuit; the midterm results.

## The event

On Nov. 24, 2026, the Wall Street Journal reported that the US was preparing to raise tariffs on China and others [wsj-2026-11-24-prepares: "The U.S. is preparing to raise tariffs on China and dozens of other countries"]. On Nov. 25, USTR Jamieson Greer issued determinations in 14 Section 301 investigations and proposed tariffs on each [ustr-release-2026-11-25: "Today, United States Trade Representative Jamieson Greer determined under Section 301 of the Trade Act of 1974"]. The signed notices request comments by Jan. 5, 2027 and schedule hearings from Jan. 25, 2027 [ustr-notice-china: "January 5, 2027: Submit written comments by this date."]. He made no determination on Mexico or Norway [ustr-release-2026-11-25: "The Trade Representative has not made determinations with respect to Mexico or Norway at this time."].

## The people it happens to

US importers of goods from the 14 economies, who would pay the duty, and the governments and exporters of those economies. The notices do not count importers or import value; AP, without a source, puts them at about three-fifths of US imports [ap-2026-11-25-plans: "could cover roughly three-fifths of U.S. imports"].

## How it came to this

| Date | What happened | Source |
|---|---|---|
| 2025-07-31 | Executive Order 14326 sets reciprocal rates by country (Vietnam 20, Indonesia, Malaysia, Thailand, Cambodia 19, India 25, Taiwan 20) | eo-14326-annex-2025-07-31 |
| 2025-10-30 | Kuala Lumpur arrangement with China; order of Nov. 4 keeps China at 20 | eo-14358-china-2025-11-04 |
| 2026-02-20 | Supreme Court: IEEPA does not authorize tariffs | scotus-learning-resources-2026-02-20 |
| 2026-02-20 | Proclamation 11012: 10 percent surcharge for 150 days from Feb. 24 | proclamation-11012-section-122 |
| 2026-03-11 | USTR opens 16 excess-capacity investigations | ustr-release-2026-03-11, ustr-initiation-notice-2026-03-17 |
| 2026-06-05 | Forced-labor determinations and proposals published | ustr-forced-labor-proposal-2026-06-05 |
| 2026-07-24 | Forced-labor tariffs of 10 and 12.5 percent take effect | ustr-forced-labor-action-2026-07-28 |
| 2026-11-24 | WSJ reports the plan | wsj-2026-11-24-prepares |
| 2026-11-25 | USTR's 14 determinations and proposals | ustr-release-2026-11-25 |

## Why: the stated reasons

Greer, Nov. 25: trading partners "have adopted industrial strategies built on targeting manufacturing, wage and labor suppression, financial and other support, non-market economy inputs, and other market distorting practices that tilt the trade balance in their favor while eroding America’s manufacturing base" [ustr-release-2026-11-25: "many of our trading partners have adopted industrial strategies built on targeting manufacturing, wage and labor suppression, financial and other support, non-market economy inputs, and other market distorting practices that tilt the trade balance in their favor while eroding America’s manufacturing base"]. Greer, March 11 [ustr-release-2026-03-11: "The United States will no longer sacrifice its industrial base to other countries that may be exporting their problems with excess capacity and production to us."].

## The sides

China: [nbc-2026-11-25-wave: "“So-called ‘overcapacity’ is a false proposition,” the spokesperson added."]; [ap-2026-11-25-plans: "“A tariff war or a trade war serves no party’s interests,” spokesperson Guo Jiakun said."]; reserves "necessary measures" [guardian-2026-11-26-necessary: "Beijing has said it reserves the right to take “necessary measures”"].
EU: [nbc-2026-11-25-wave: "strongly reject the premise that Europe is a source of structural overcapacity"].
Japan: [france24-2026-11-26-unacceptable: "It is regrettable that a proposed measure targeting Japan has been announced in spite of this,\" the country's top government spokesman Minoru Kihara said."].
Wyden: [ap-2026-11-25-plans: "“This is another blatant attempt by Donald Trump to reconstruct his illegal global tariffs,” Wyden added."].
Both sides agree that excess capacity exists somewhere; the EU says it shares the concern but is a victim of it, and China rejects the premise.

## The numbers

| Figure | What it counts | As of | Source |
|---|---|---|---|
| 14 of 16 | economies with determinations, of those investigated | Nov. 25 | ustr-release-2026-11-25 |
| 15 to 35 | proposed "up to" rates across the 14, net of existing 301 duties | Nov. 25 | notices |
| 7.8% to 9.2% | Goldman's estimate of the overall US tariff rate if implemented | Nov. 25 | ap-2026-11-25-plans |
| 45% | some Chinese goods: 20 plus first-term duties of about 25 | Nov. 25 | ap-2026-11-25-plans, cnbc-2026-11-25-greer |

## What coverage says that the records do not

- PBS NewsHour, Nov. 27: "this week he brought back tariffs" (pbs-2026-11-27-brooks-capehart); the notices propose them for comment, hearings Jan. 25.
- Al Jazeera, Nov. 27 headline, "slapped new tariffs on China" (aljazeera-2026-11-27-slapped); same.
- France 24, Nov. 26: Vietnam 20, India 17 (france24-2026-11-26-unacceptable); the notices propose 35 and 25, with 20 and 17 only if agreements are reached.
- Al Jazeera, Nov. 25: Vietnam "a proposed rate of 20 percent" (aljazeera-2026-11-25-which); the notice proposes up to 35.

## What is next

Comments and requests to appear by Jan. 5, 2027; hearings from Jan. 25, 2027 at the ITC [ustr-notice-china: "January 25, 2027: The Section 301 Committee will convene public hearings"]. Greer: not before "a couple months from now" [cnbc-2026-11-25-greer: "I don't think any of these would actually take effect earlier than a couple months from now"]. Mexico and Norway remain open.

## Reactions

See The sides. Further: the small-business group We Pay the Tariffs [ap-2026-11-25-plans: "small businesses can’t afford to absorb tariffs on top of tariffs either"]; AEI's Derek Scissors [ap-2026-11-25-plans: "Wednesday’s proposal “barely raises existing tariffs on China and will make no difference to the country’s trade behavior.”"].

## Unknowns

- The final rates and the date they take effect: not set; searched the notices' DATES sections and the Federal Register API (none of the 14 published as of Nov. 28).
- Whether the Taiwan (Feb. 12) and Bangladesh (Feb. 9) agreement rates were applied before the ruling: not in the CBP overview of Feb. 10.

## Leads not admitted

- NYT, Nov. 25, https://www.nytimes.com/2026/11/25/business/trump-tariffs-trade.html: 403, also via archive.
- Reuters, Nov. 25, https://www.reuters.com/world/china/us-proposes-new-tariffs-14-trading-partners-fight-excess-factory-capacity-2026-11-25/: from grok; not captured; AP and CNBC carry the same official's account.
- Wyden's statement, https://www.finance.senate.gov/ranking-members-news/wyden-statement-on-trumps-latest-tariffs/: from grok; AP quotes it.
- USW statement, https://usw.org/press-release/usw-welcomes-ustr-efforts-to-address-overcapacity/: from grok; not yet captured.
- X post treating the step as taken, https://x.com/CalvinMaga/status/2126583367722483712: not an outlet; not admitted.
- Benzinga on the WSJ diversion line: the WSJ text itself is admitted.

- Singapore DPM Gan Kim Yong, Nov. 26 and 27, https://www.meti.gov.sg/newsroom/: from review r1; not captured.
- Vietnam MOIT on the Nov. 21 resolution, https://moit.gov.vn/: from review r1; not captured.
- CIT forced-labor cases docket, https://dockets.justia.com/docket/circuit-courts/cit/1%3A2026cv03555: from review r1; not captured.
