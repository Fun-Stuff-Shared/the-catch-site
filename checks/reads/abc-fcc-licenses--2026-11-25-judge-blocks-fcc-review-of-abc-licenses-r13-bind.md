# Bind check

9 changed blocks read.

## Pre-bind lint

Likely to fail bind (advisory, not errors):

B2. On April 23, in a skit on his show, Kimmel pretended to address the first lady and said, "Mrs. Trump, you have a glow like an expectant widow." Two days later, on April 25, a gunman opened fire at the White House Correspondents' Association Dinner; the Justice Department charged a man with trying to assassinate the president. At 1:26 p.m. Eastern on April 27, Trump posted on Truth Social that a day after the joke "a lunatic tried entering the ballroom of the White House Correspondents Dinner," called the joke a "despicable call to violence," and demanded that Kimmel be fired. The FCC's order came the next day.

- quotes: a lunatic tried entering the ballroom of the White House Correspondents Dinner,
  claim kimmel-skit-apr23: On April 23, 2026, in a skit on his show, Kimmel pretended to address the First Lady and said: Mrs. Trump, you have a glow like an expectant widow.
  claim whcd-shooting: On April 25, 2026, there was a shooting at the White House Correspondents' Association Dinner; the Justice Department charged a man with attempting to assassinate the President.
  claim trump-post-kimmel: In a Truth Social post at 1:26 p.m. Eastern on April 27, 2026, Trump wrote that a day after Kimmel's joke a lunatic tried entering the ballroom of the White House Correspondents Dinner, called the joke a despicable call to violence, and said Kimmel should be immediately fired by Disney and ABC.
  claim kimmel-day-before: The day before the order, President Trump posted that Jimmy Kimmel should be fired over a skit in which Kimmel told the First Lady she had a glow like an expectant widow.

B3. The order itself cites the FCC's investigation of Disney's ABC stations for possible violations, including the FCC's ban on unlawful discrimination, and says Disney had only "purported" to answer two sets of written questions from the FCC. Calling the licenses in early, the order says, would also let the FCC check more broadly whether the stations are meeting their duty to serve the public. Carr opened that investigation into Disney and ABC's diversity practices in March 2025. He says the review was "driven by an investigation into DEI conduct," not speech, and that there was no pressure from outside the agency. In a May 29 letter to Rep. Yvette Clarke, he said the FCC had formally notified Disney that its answers were "deficient, nonresponsive, and disingenuous."

- quotes: driven by an investigation into DEI conduct,
  claim order-stated-reason: The order said the FCC had been investigating ABC's stations for possible violations, including its prohibition on unlawful discrimination, that Disney had purported to answer two letters of inquiry, and that early renewal would also let the FCC check the stations' public interest obligations more broadly.
  claim dei-probe-opened: Carr opened the investigation of Disney's DEI practices in March 2025.
  claim carr-dei-not-speech: Carr has said the action was driven by an investigation into DEI conduct, not speech, and that there was no pressure from outside the FCC.
  claim carr-deficient: In a May 29 letter to Rep. Yvette Clarke, Carr said the FCC formally notified Disney that its answers were deficient, nonresponsive and disingenuous, and that the FCC has not singled out any one company.

B4. Six weeks before the order, in March, Carr told Reuters that "you can do early renewals," noting the FCC's investigations of several broadcasters, ABC among them. In court, the FCC argued that Disney's lack of cooperation triggered the review, and that early renewal was the best tool because it combines broad public input with the possibility of a hearing. It also argued that the stations keep broadcasting while the review runs.

- quotes: you can do early renewals,
  claim carr-march-early-renewals: Six weeks before the order, Carr told Reuters the FCC could do early renewals, noting its investigations of broadcasters including ABC.
  claim fcc-lack-of-cooperation: In court, the FCC argued Disney's lack of cooperation with the discrimination inquiry triggered the early renewal, and that the stations keep operating while it runs.
  claim fcc-best-tool: The FCC told the court early renewal was the best tool because it combines broad public input with the possibility of a hearing.

B5. ABC and Disney sued on Aug. 18, saying the FCC was using the review and its investigations to punish them for content the administration dislikes. The White House had asked the networks to air live Trump's July 16 prime-time address on what he called election interference, in which he said "fraud like this should mean a revocation of their licenses." In a sworn statement, ABC says it chose not to broadcast the address on its network. It streamed the speech online, which it says it ordinarily would not do, because the administration wanted it carried live and might act against ABC if it was not. ABC says no candidate for office has appeared on The View since the FCC opened its inquiry into the show in February.

- quotes: fraud like this should mean a revocation of their licenses.
  claim sued-august: ABC and Disney sued on August 18, 2026, alleging the FCC launched pretextual investigations and threatened the stations' licenses through early renewal to punish them for content the administration dislikes.
  claim address-election-interference: In July 2026, the White House asked the broadcast networks to show Trump's prime-time address on election interference live.
  claim trump-july-revocation: During his July 2026 address, Trump said ABC and NBC had refused to cover the speech and that fraud like this should mean a revocation of their licenses.
  claim abc-livestream: ABC says that on July 16, when the President gave an address on election interference, it chose not to broadcast it on the ABC network; because the administration wanted the speech broadcast live and might take adverse action if it was not, ABC livestreamed it on ABC News LIVE, which it ordinarily would not have done.
  claim view-no-candidates: ABC says no candidate for public office has appeared on The View since the FCC's February 2026 inquiry.
  claim view-inquiry: In February 2026, the FCC's Media Bureau opened an inquiry into ABC's talk show The View.

9 blocks checked; 4 likely to fail bind; 0.003s. Advisory only; no blocks recorded as bound.

## Must be fixed

- "On April 28, the FCC ordered ABC to file renewal applications for all eight of its stations within 30 days. None of the " (actor, claim half-century): The block attributes the half-century finding to "the judge", which fits, but it omits that it rests on ABC's exhibit, so a reader may take it as the court's independent finding.
- "The order itself cites the FCC's investigation of Disney's ABC stations for possible violations, including the FCC's ban" (beyond, claim carr-deficient): The block says the FCC had formally notified Disney, but it leaves out Carr's added statement that the FCC has not singled out any one company. This omission is minor and does not change what a reader believes.
- "The order itself cites the FCC's investigation of Disney's ABC stations for possible violations, including the FCC's ban" (scope, claim order-stated-reason): The block says the order cites an investigation of 'Disney's ABC stations', and the claim says 'ABC's stations'. This change is trivial.
- "ABC and Disney sued on Aug. 18, saying the FCC was using the review and its investigations to punish them for content th" (status, claim abc-livestream): The block says ABC streamed the speech online 'because the administration wanted it carried live and might act against ABC'. This is ABC's sworn account of its own motive, and the block's 'In a sworn statement, ABC says' attribution is not clearly carried through to the streaming clause.
- "ABC and Disney sued on Aug. 18, saying the FCC was using the review and its investigations to punish them for content th" (beyond, claim trump-july-revocation): The block says the White House asked the networks to air the address live. The block's sentence on the address and the quotation reads as a general fact, but the claim also has Trump saying ABC and NBC refused to cover it, which the block omits. This omission does not change what a reader believes.
- "She also found that the FCC first explained in writing what was wrong with Disney's answers on May 15, more than two wee" (actor, claim talarico-youtube): The block places the Talarico interview as one of the changes the judge pointed to, but the Talarico identification (then the Democratic Senate nominee in Texas) is sourced only to NPR, not to the judge, who noted only a Senate candidate's appearance.
- "The FCC must tell the court by Dec. 2 how it is complying, the same day ABC must post a $1 bond, and both sides must pro" (beyond, claim bond-nominal): The block says the FCC had not shown the order would cost it money, but the claim says the FCC had not explained how it would suffer any material monetary injury. This is the same point and does not change what a reader believes.

## For the author to judge

- none

## Previously flagged

- none

NOT BOUND
