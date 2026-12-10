# Bind check

9 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B2. Neither bill says anything about the war with Iran. Major U.S. combat ran 38 days from February 28 to a ceasefire on April 7; the Navy's blockade of Iran's ports, begun April 13, was paused during talks with Iran over the summer and resumed in July. Because a funding bill needs 60 votes in the Senate, Republicans need Democrats to pass one, and Senate Democrats are using that to negotiate with the White House over language to cut money for the war. On Tuesday Sen. Tammy Duckworth of Illinois, who leads the talks, said, "I think we’re very close." On Wednesday, Secretary of State Marco Rubio said he did not think the White House would support "language that's unacceptable" limiting the president's power to defend the country. Funding runs out at the end of Friday, December 11; if no bill is law by then, all 12 annual spending bills lapse as Saturday begins. Democrats in both chambers appear open to a stopgap without the Iran language.

- quotes: I think we're very close.
  claim war-phases: Major U.S. combat against Iran ran 38 days, from February 28 to a ceasefire on April 7; the Navy's blockade of Iran's ports began April 13, was paused during talks with Iran over the summer and resumed in July.
  claim sixty-votes: A funding bill needs 60 votes in the Senate, so Republicans need at least seven Democrats.
  claim no-iran-in-either-bill: Neither stopgap text released on December 8 contains Iran war language; the language is still being negotiated with the White House.
  claim duckworth-very-close: Duckworth, who is leading the Democrats' negotiations with the White House, said on December 8 that they were very close to final Iran language, after the White House sent back edits.
  claim rubio-unacceptable: The Daily Signal reported that Secretary of State Marco Rubio said on December 9 that a funding bill restricting offensive strikes on Iran would be "unacceptable"; in his words, he did not think the White House would support "language that's unacceptable" limiting the president's authority and obligation to defend the country, and "oftentimes, the way you defend against threat is to preempt it."
  claim deadline: The stopgap in force funds all 12 annual spending bills through December 11, 2026; without a new law a funding gap begins as Saturday, December 12, begins.
  claim no-fy27-enacted: No fiscal 2027 appropriations act has been enacted since the stopgap of September 2; the list of public laws runs to P.L. 119-155 of December 3 with none.
  claim dems-open-stopgap: Democrats in both chambers appear open to funding the government temporarily whatever happens in the Iran talks; Duckworth said the Iran language is not what would shut the government down.

9 blocks checked; 1 likely to fail bind; 0.001s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "As shutdown nears, Rubio calls Iran strike limits unacceptable while Democrats narrow theirs" (status, claim rubio-unacceptable): The headline reads as Rubio rejecting the Iran limit as Democrats now describe it, but he only said the White House would not support "unacceptable" language limiting the president's defense authority, and did not address the described version. (again; flagged in r3: The headline says Rubio rejects the Iran limit as Democrats now describe it, but he only said the White House would not support "unacceptable" language limiting the president's authority to defend the country, and the story itself says he did not say whether the described version meets his objection.)
- "A funding bill needs 60 votes in the Senate, so Republicans need at least seven Democrats. Senate Democratic leader Chuc" (scope, claim stopgap-defense-money): The text says the stopgaps include funding "at annual rates" but readers could still take $8.1B and $8.4B as amounts added by the bills, which only run to March; borderline, since the phrase "annual rates" is present. (again; flagged in r3: No claim says Democrats won their majority in the November midterms.; Readers would think the stopgaps add $8.1 billion and $8.4 billion outright, when those figures are annual rates and the bills run only to March.)
- "A funding bill needs 60 votes in the Senate, so Republicans need at least seven Democrats. Senate Democratic leader Chuc" (beyond, claim dems-control-march): The text says Democrats had 'sweeping midterm victories' and would control both chambers by March as reported by AP; this is faithful, but 'Their offer is to back money to restock munitions' and the Schumer quote placement imply Schumer's words relate to a stopgap that ends in March, which no claim ties together. (again; flagged in r3: No claim says Democrats won their majority in the November midterms.; Readers would think the stopgaps add $8.1 billion and $8.4 billion outright, when those figures are annual rates and the bills run only to March.)
- "Checks out. Right for the annual spending bills: all 12 would lapse." (beyond, claim abc-total): "Checks out" asserts ABC's total-shutdown description is accurate, but the claim records only that ABC said it; it holds no verdict that the description is correct.
- "Work paid with money that has not lapsed would go on." (beyond): The sentence is a fact-bearing line; it is supported only in part, since the claim says work paid with money that has not lapsed 'can' continue, not that it 'would' go on in this specific case.
- "Neither bill says anything about the war with Iran. Major U.S. combat ran 38 days from February 28 to a ceasefire on Apr" (beyond): Readers would believe Democrats are negotiating language to cut money for the war, but the cited claims describe language that restricts offensive strikes, not language that cuts funding.
- "Neither bill says anything about the war with Iran. Major U.S. combat ran 38 days from February 28 to a ceasefire on Apr" (beyond, claim duckworth-very-close): The block puts "I think we’re very close" in quotation marks as Duckworth's exact words, but the claim only paraphrases her as saying they were very close.

## For the author to judge

- "called it a "total shutdown, impacting every federal agency," attributing the phrase to Speaker Mike Johnson on December" (actor, claim abc-total): The block presents the quoted phrase as ABC's own and attributes it to Johnson on December 8, but the claim says ABC used it on December 7 and only on December 8 attributed the description to Johnson, so the dates and who said it first are blurred. (again; flagged in r3: The quoted phrase "total shutdown, impacting every federal agency" is given as ABC's and Johnson's words, but the claim records only that ABC called it a total shutdown and attributed the phrase to Johnson.)

## Previously flagged

- "As shutdown nears, Rubio calls Iran strike limits unacceptable while Democrats narrow theirs": flagged in r3: The headline says Rubio rejects the Iran limit as Democrats now describe it, but he only said the White House would not support "unacceptable" language limiting the president's authority to defend the country, and the story itself says he did not say whether the described version meets his objection.; still flagged
- "The objection is not new. In June, Congress passed a resolution directing the president to remove U.S. forces from hosti": flagged in r3: The quote "the way you defend against threat is to preempt it" drops "oftentimes", turning Rubio's "often" into an absolute.; now resolved
- "Oftentimes, the way you defend against threat is to preempt it, whether it's in Iran, in the Middle East, or anywhere in": flagged in r3: The pull quote gives Rubio's exact words, including "whether it's in Iran, in the Middle East, or anywhere in the world" and "nor do I think any White House or any presidency", but the cited claim holds only a paraphrase.; now resolved
- "A funding bill needs 60 votes in the Senate, so Republicans need at least seven Democrats. Senate Democratic leader Chuc": flagged in r3: No claim says Democrats won their majority in the November midterms.; Readers would think the stopgaps add $8.1 billion and $8.4 billion outright, when those figures are annual rates and the bills run only to March.; still flagged
- "called it a "total shutdown, impacting every federal agency," attributing the phrase to Speaker Mike Johnson on December": flagged in r3: The quoted phrase "total shutdown, impacting every federal agency" is given as ABC's and Johnson's words, but the claim records only that ABC called it a total shutdown and attributed the phrase to Johnson.; still flagged

NOT BOUND
