---
name: catch-record
description: >
  Stage one of a Catch story: take an accepted event or article, work out what happened
  and why, assemble every related primary record, coverage report, statement and
  development, admit each one as a pinned source with verified quotes, write the record
  brief, run the grok sweep for statements and posts, get the record reviewed for
  completeness and provenance by GPT high until it holds, and write the claim ledger the page
  will cite and check each claim against its records. Use when starting a Catch story,
  when asked to build, assemble, research or audit a story's evidence or record, or when a
  record review comes back with findings. No story prose is written in this stage.
license: CC BY-NC 4.0
metadata:
  author: the-catch
  version: "1.0"
---

# Catch record

You build the record a story will be written from. When you finish, someone who never saw
the event can read the brief and know what happened, to whom, how it came to this, why the
actors say they did it, what each side argues, what the numbers count, where the coverage
goes wrong, and what comes next, with every fact traceable to a saved source.

The record is the author's background, not the page's content. Gather wide: the earlier
fighting, the months of price swings, the leader who has gone back and forth. Knowing all of
it is what lets the page say "since the war with Iran began in February, U.S. diesel has risen
by more than half" in one clause, with confidence. Most of what you admit never appears on the page,
and that is the point of having it. What reaches the page is decided by the plan (step 8).

Work in the story's worktree. Paths below are relative to it. `<story>` is
`<subject>--<slug>`, e.g. `immigration-detention--2026-10-01-supreme-court-takes-up-bond-hearings`.
The core (sai-core v2) holds two views of the event, and both are leads, not the record: everything on the page is admitted and read at its source below.
- The pinned snapshot, `data/v2` in this worktree, is what the page builds from: `zsh skills/catch-orchestrate/scripts/candidates.sh <words>` finds a development in it, and the manifest's `v2_subjects` must name a subject the snapshot holds.
- `sai` reads the core as it is now, past the pin (`sai --help`): `sai brief <subject>` for sources that arrived since, `sai search-all "<words>"` for statements on other subjects that cover the same event, `sai statements <subject> --speaker <name>` for who said what, with publisher and URL, and `sai claim <subject> <claim id>` for where a claim came from and how many independent roots stand behind it. Open each source it names and admit what you use.

Outputs, all committed together at the end:
- `checks/records/<story>.md`: the brief, from `assets/record-brief.md`
- `checks/claims/<story>.json`: the claim ledger the page cites, with
  `checks/reads/<story>-claims-held.json`, `-claims-failed.json` and `-rulings.json`: the claims
  that held, those the check found fault with, and the lead's rulings
- `checks/manifests/<story>.json`: one record per admitted source
- `data/sources/<subject>/` and `data/sources/coverage/`: the pinned bytes and their text.
  Admit stores each file in object storage and writes a `<file>.sha256` pointer beside it in
  the same step; commit the pointers. The files themselves are gitignored, and
  `node scripts/sources-r2.mjs pull` (which every build runs) puts them back where missing
- `checks/records/<story>-grok.md`, `checks/records/<story>-review-r<N>.md` and
  `checks/records/<story>-claims-r<N>.md`

## The work

### 1. Read the event and name the explanations before searching

Start from what you were handed (a candidate row, an article, the human's word) and read the
saved bodies of the coverage, not the headlines (`capture path <url>` prints where a held page's
text is). Write the brief's first section: the act, the day, who acted, the parties. Then list
the primary records the event rests on. For a court event that is the order, the question or
ruling, both sides' filings, the opinions below, the statute or rule in dispute. For a policy it
is the order, memo or rule itself, the law it cites, the agency's own statement. For a vote, the
bill text and the roll call. Coverage tells you these exist; it is never a substitute for them.

Name the story's type and write it into the manifest as `story_type`: `court` (a ruling, an
argument or an emergency order), `data` (a jobs report, a Fed decision, prices, tariffs),
`claim` (checking what someone said), `investigation` (our own measurement), `expose` (a
public figure's pattern), or `other`. When `recipes/` covers it, write `recipe` too:
`court-ruling` for every court case, with `recipe_stage` `ruling`, `argument` or `order`;
`fomc`; `jobs-report`; `coverage-only`. Read the recipe now. Its primary sources join the list
above (for an argument, the transcript is the record of what each justice asked), and its
required sections for the stage are sections the plan must carry (step 8): for an argument,
the argument itself, where the bench leaned, what each outcome changes, and the coverage
graded. The editor read asks the questions of this type (`catch-story` section 5).

Then write the brief's "The explanations" section. Name the question the story turns on:
what the act is (new barrels, or ones already pledged?), why it happened (did the pressure
produce it?), what a number means. Most stories have one or two. A story with none (an
arrest, a scheduled report) says so in the section.

Under each question list every serious answer, usually three to six, each in its strongest
form, as the camp that holds it would put it: the actors' own account, their opponents',
the one the coverage carries, and the plain alternatives nobody is pushing (it was already
scheduled, it counts something else, the timing is a coincidence). An answer you think is
wrong goes on the list. The first plausible answer is the one you would otherwise test
alone, and the evidence that fits it usually fits the others too.

Under each answer write what you should find if it is true and what you should not. That
is the search list for the steps below: the dated record that shows whether the meeting was
called before the pressure, the table that shows whether the barrels were already pledged.
Look for what would rule an answer out, not for what fits it. Run the grok sweep (step 6)
now, not after the search: it is a second model, and it returns the explanations in
circulation and who holds each, so the list is not one model's. Send the questions and
answers to the orchestrator and keep working while it reads them; a camp either of them
adds goes on the list. The method, and a worked example, are in `references/ach.md`.

### 2. Get the primary records and read them in full

`capture search "<terms>" --since <date>` checks what is already held by URL, title and
publisher; add `--body` to match the pages' text too. `capture path <url>` prints where a held
page's text, markdown and raw files are. `capture news --reason "<why>" <url>` fetches the rest;
`--via-archive` when the site refuses. PDFs go through Mistral OCR automatically. A page's text
file leaves out its tables, and its markdown file keeps them; admitting the page adds the tables
to its saved text one row a line, so quote a row as the markdown has it (`| Collins | ME | Nay
|`).

When a site refuses capture, `references/blocked-sources.md` lists what to use instead, by host.
"Computer Use not allowed" is one tool's refusal, not the site's: try the next route in that
file before giving a source up. A hearing, a speech or a video goes through undertone into its
own database, as that file shows.

A finished `capture news` run also goes to the core on its own, through the Mac outbox; `capture status` shows whether it arrived. `capture news` takes about a minute a URL, and a batch killed by a shell timeout writes no `article_receipts.jsonl`, so nothing from it can be admitted: run long batches in the background, not under a timeout. For FEC filings use the bulk files and raw filings; `DEMO_KEY` on the API hits its rate limit mid-run.

Read each primary record end to end. Opinions and petitions name the records they rest on:
the earlier ruling, the memo, the regulation, the prior case, the person's history. Follow
every one that a reader would need, in three directions:
- back: what led here, to the earliest act both sides argue from;
- forward: what is pending, scheduled, or filed since;
- sideways: parallel cases, other courts, other states, the same policy elsewhere.

Write each fact into the brief as you read it, with the passage it rests on.

### 3. Find out why

The reader will ask why the actors did this and why now. Look for the actors' own stated
reasons: the order's purpose section, the memo's rationale, the press release, the
spokesperson's quote, the official's post. Look for the context the actors themselves invoke:
the law named in their statement, the event they cite, the money that arrived. Record each
reason attributed to whoever gave it. Order of events is a fact; that one caused the other is an
explanation, and it goes in the matrix like any other. The record can rule it out (the meeting
was called before the pressure began, the outcome added nothing the pressure asked for). A cause
that survives while the others are ruled out is what the record shows, and the story states it
as The Catch's finding (step 8). One that is still disputed on the evidence stays with whoever
holds it.

Then ask what followed: what this event set off, and what is being argued about it now. Those
answers go in the ledger too. Most will show only in Just the facts.

### 4. Get each side in its own words

The sides are the camps you named in step 1. For each, admit its own filing or statement
and replace your statement of its answer with its case in its strongest terms, in its own
words. A side represented only by its opponent's summary of it is a gap; fill it from that
side's own document. Note what both sides agree on, because that tells the
reader what the fight is actually about.

### 5. Check the coverage against the records

Capture the coverage of the event across outlets. For each number, record what it counts
and as of when; two figures that look like they conflict usually count different things.
For each claim that a primary record contradicts or qualifies, admit both the outlet's
sentence and the record's passage. These are the catch's candidates. When an outlet
carries an answer the matrix rules out (step 8), that is the catch, and the sentence-level
errors are the coverage check's; otherwise the catch is the one error a reader most needs
corrected.

### 6. Run the grok sweep

```bash
zsh skills/catch-record/scripts/grok_sweep.sh <story> "<the event in two or three dated sentences>"
```

It searches the web and X for statements, posts, developments, counts, stated reasons and
widely shared claims. Everything it returns is a lead, not evidence. Verify each one you
use at its source: an X post with `bird --plain read <url>` (or
`https://api.fxtwitter.com/<user>/status/<id>`), a page with `capture news`. Grok gets post
ids and exact wording wrong; a quote it gives is admitted only as it appears on the source.
A lead you cannot reach goes to the human as a link list and into "Leads not admitted".

### 7. Admit

Write specs (the format is in `scripts/admit.py`'s usage) and admit:

```bash
python3 -I skills/catch-record/scripts/admit.py admit <story> <specs.json>
```

Every spec in the file is validated before anything is written, so a bad spec admits
nothing; fix it and run the file again. Give each spec the article's full url: a partial
url that matches more than one article in the run is refused. A source capture cannot
fetch is admitted from local files: a post read with `bird` or fxtwitter (save the text),
an image attached to a post (save the image and OCR it with the mistral-ocr skill; the
image is pinned and the OCR is its text). The spec's date is the date printed on the
source, checked against it, not remembered.

Each record gets a byte-exact quote and the passages for every fact the brief takes from
it. Use the primary record's id in the brief wherever one exists; coverage is admitted for
what the outlet said, not for what happened.

### 8. Finish the brief and check it

Fill every section of the brief. Every fact line ends with
`[record-id: "words from the record"]` (curly quotes around the words when they hold
straight ones), or `[lead: URL]` with why it is not admitted.

Then score the explanations. Each question gets a matrix: its answers across the top, and
down the side each piece of evidence that bears on them, with its citation. Mark each cell
C (consistent), I (inconsistent) or leave it blank (no bearing). Every I names the passage
that rules that answer out. A row that fits every answer cannot tell them apart: move it to
"Background held", however strong it looks. Then read each answer down its column. What
survives is the answers with no I standing, however few C's they have; a long list of fits
proves nothing, and one solid contradiction does. An answer with no evidence for it is
unproven, not ruled out. It stays alive until a record rules it out, or until a search
where its evidence would have to be comes back empty, and the section says which. Recheck
the one or two rows that decide the result against the primary record itself, not an
outlet's report of it, and write what would change the result if one of them were wrong.

The spine is what survives. An answer the record rules out is what The Catch corrects, when
someone put it forward. When two survive, the plan's section on the sides says so, and what
would settle it goes to What happens next. When the result rests on a row that could be wrong,
the plan says which, and that is where the story's one qualifier goes.

Then close the sources and write the top of the brief: the story in three plain sentences a
stranger could repeat, and the plan it will be told from (the template shows its shape). One
sentence each for what happened, why, and where it stands, each short enough to say aloud. They
tell the event, not the catch, and they may rest on a finding. No caveats and no "the record
does not show"; a qualification belongs in the plan or the section it qualifies. When nobody can
say why, the second sentence says what is known about the reason. These three sentences are the
story's angle: the review tests the record against them, you judge every later finding by them,
and the headline is written from them.

The plan settles, before anyone writes, which layers the page has and what each tells. The
layers are catch-story's menu, not a form: a story has the ones it has something to tell in.
What happened tells all three sentences briefly; below it, the story in order and Why now go
deeper into the first two, and What happens next into the third. What is in dispute is not one
of the sentences: the plan gives it to The sides and The Catch. Under each layer, write its
chain: the question its heading answers, then each question the reader has next ("what pledge?",
"why is 100 left if 325 of 400 went out?"), each answered from the record in the fewest words
that hold, with its source.

The layers disclose the story the way a good skill file does: the top tells the reader what
they need to know, and each section below goes one level deeper into one part of it,
starting where the top left off rather than telling it again. What happened is the event in
plain words, what it means for the people it touches, and where it stands. It names a
dispute at most; it never argues one. When the headline carries the catch, What happened
states the fact once ("the barrels are not new; they are what is left of March's release");
whose claim that corrects, and how, is The Catch's to tell. A question the top raises is
answered by the section about that thing. A question raised inside a section is answered in
that section, or the section says nobody knows yet. A fact no layer's question asks for
stays in the record, one click from the page, however true it is.

Before the layers, the plan lists what a stranger needs to know first for the three sentences to
make sense: the earlier attempts, the history of the fight, why the actors are doing this, what
shifted and when, and for a position that changed hands, who held power each time ("the federal
government" that backed a ban in 1994 and calls one unconstitutional now is two
administrations). These come from the background you gathered; each one names where it goes on
the page, as a clause where the name or term first appears or in the section about how it came
to this, never as a history paragraph in What happened. This is how background reaches the page:
the test is whether a stranger needs it to follow the story, not whether it changes the three
sentences. When the manifest names a recipe, the plan also carries the sections the recipe
requires for the story's stage.

Two plans that failed on the fuel story. One listed answers under each sentence with nothing
deciding what came next, and the page read as a dump. The next ran one chain from the
headline, which carried the catch, and answered every question where it came up, so the
White House claim, the pressure, the two asks and the ban talk all landed in What happened,
eleven paragraphs before the first section below it.

Then write the claim ledger, `checks/claims/<story>.json` (`scripts/claims.py` prints its
shape). The page cites claims, not records, so the ledger holds every fact the page may state:
each answer in the plan, each row the result turns on, the catch, every figure. A claim says its
fact in plain words, with the record's own status and scope in those words: "France signalled it
could release 2 million more barrels", not "France offered 2 million barrels"; "Watson did not
apologize at their October 5 meeting", not "the U.S. has not apologized". Its `status` is one of
fact, said, plans, may, expected, alleged, finding, with `by` for said and alleged. A `finding`
is a conclusion The Catch draws itself: an answer the matrix left standing, or what two records
show when set side by side. It cites no passage; `rests_on` names the claims it is drawn from,
and it holds only when they do. Write one wherever the record supports the conclusion and nobody
has said it for you: "The rain that fell does not account for the flood". The page states it in
its own voice. A view a serious party still disputes on the evidence is theirs, and keeps
`said`. Its `load` names what rests on it: `spine` for a row the matrix's result turns on,
`catch`, `figure`, and `person` for what a named person or party did or did not do. A claim with
a load is checked strictly; one without is background, checked for what a reader takes away. A
label nobody disputes (a well-known group's description, a country's capital) needs no new
source hunted down for it. Give a claim a `short` form when a table cell or timeline label will
state it.

Then:

```bash
python3 -I skills/catch-record/scripts/admit.py check <story>
python3 -I skills/catch-record/scripts/claims.py check <story>
```

Run `python3 -I skills/catch-record/scripts/claims.py arith <story>` to report arithmetic mismatches before the claim check; `claims.sh` runs it automatically. It does not hold claims or replace the claim check.

The first verifies every pin, hash and quote, and finds every brief citation in its
record's text; the second checks the ledger's shape and finds every claim's passages in
their records. Fix every failure.

To find a claim's passage, `claims.py add <story> --find "<words>"` lists the passages in the
admitted records that hold the words, with their record ids; given `--id`, `--says`, `--status`
(and `--by`, `--scope`, `--short`, `--load` as the claim needs) it writes the chosen passage
into the ledger byte-exact from the saved text, or adds it as more evidence to an existing
claim. Commit the brief, manifest, ledger, source pointers and grok output by path with a
`record: <story>` message; for many files, list them in one and pass `git commit
--pathspec-from-file=<list>`.

### 9. Review until the record holds

```bash
zsh skills/catch-record/scripts/review.sh <story> <N>      # N = 1, 2, ...
```

GPT-6 Sol (high), in ChatGPT Web, reads the brief pasted into the message, searches the
web, and answers one question, is this the full story: what is missing, what is missing
from the lineage of why this is happening, and what has weak provenance, ending
`RECORD COMPLETE` or `RECORD INCOMPLETE`. An answer without that verdict and its count of
sections read is retried, up to three times.
Show the human each round's verdict.

Then judge every finding as the author. A reviewer asked what is missing always finds
something, so the record grows without end unless you decide what the story needs:
1. Verify it at its source. Reviewers are right about what is missing more often than
   about the exact fact; a finding's number, date or wording is checked like any lead.
2. Decide what it does. A finding that names an answer the matrix lacks, or a camp's case stated
   weaker than its own filings state it, reopens the matrix: score it, and rewrite the three
   sentences if what survives changed. Context that explains why the event is happening belongs
   in the record: admit it. It reaches the plan when it changes the three sentences, answers a
   question a reader of them would otherwise be left with, or is something a stranger needs to
   know first (step 8), and then in the fewest words that hold. A finding that deepens a section
   without changing what a reader takes from it stays in the record, under "Background held". A
   finding that is not this story, or is wrong, is declined with the reason under "Leads not
   admitted".
3. Check, commit, and run the next round.

Stop when a round returns `RECORD COMPLETE`, or when no verified finding in a round changes the
three sentences or the plan. Hand any finding you cannot decide to the human with your
recommendation.

### 10. Check the claims

When the record holds, check the ledger against the records:

```bash
zsh skills/catch-record/scripts/claims.sh <story> <N>      # N = 1, 2, ...
```

GPT-6 Sol (high) reads each claim that has not held as it reads now, with its passages and the
full text of its records attached, and checks its words, status and scope: strictly for a claim
with a load, for what a reader takes away for the rest. For a finding it asks whether the claims
it rests on support the conclusion with nothing added, and whether any record contradicts it. It
ends by listing every claim as held or not held; an answer that leaves one out is asked again.
The held ones are recorded, and the next round reads only what changed or failed.

Judge each finding against the record's words, as with the review. One that is right is fixed in
the ledger to say what the record says, or the claim is dropped. One that is wrong is declined:
send the lead the claim, the finding and the passage that answers it, and the lead rules on it
(`claims.py rule`). A claim gets two rounds, however it is
reworded between them. One that failed both waits: drop it, get the lead's ruling on the words as
they are, or reword it to what the record says, which gets that wording one more check. This is the
only check of the page's facts against the records: stage two checks the page against the claims. A claim added or
changed later, in either stage, is checked the same way before the page that cites it publishes;
only that claim is sent.

### 11. Report

Tell the human, in plain words: the event in two sentences, what the record now holds
(primary records, coverage, statements), each review round's verdict, the claim check's
verdict, the unknowns, and the links you could not reach for them to verify. Give the commit.

## Principles

- The record is background; the plan decides the page. A fact earns a place on the page by answering a question its layer's reader has, not by being admitted.

- An unknown is a claim too. Before the brief, a reader report or the human is told "the records don't say", search every admitted record's text for it (in each source language). Okinawa's page said nothing tied the suspect to the room beyond a camera match, while an admitted record quoted police saying the camera showed him leaving with her belongings.

- A primary record beats any report of it. Admit the ruling, not the article about the ruling.
- Current state is not history. That a document says something now does not tell you when it changed or why; dated records do.
- A number without what it counts and as of when is not a fact yet.
- What an actor says moved them is their claim; attribute it. What the record shows moved events
  is a finding, once the other explanations are ruled out; state it.
- The search is not done at the first plausible answer. Ask whether it is a downstream effect of something earlier, and look.
- When the main actor publishes nothing (police that release no statement, an agency that posts no document), the record reaches it only through outlets. Cite the outlets that attribute to it, say so in the brief, and name where you looked for the actor's own record.
- A reassuring "nothing else happened" gets a search that could disprove it: the docket, the agency's newsroom, the official's feed, dated after the newest source.

## Gotchas

- The review and the claim check go through `scripts/ask.sh`, which drives the running Codex Web GPT launcher (the `chatgpt-web-ask` skill). Exit 3 means the launcher is not running and exit 4 that it is signed out: tell the human, never start or restart it. Asks run one at a time across all sessions, because the launcher holds five ChatGPT tabs shared with Codex bridge tasks; a waiting ask is not stuck. Every ask is a saved chat in the human's ChatGPT history, so never send a test prompt. A failed ask says whether ChatGPT got the message: `submitted False` means it never did, so run the script once more; a second failure goes to the human with the run id it prints.

- `capture` reports a failed OCR (quota, 429) as `empty_or_unextractable_body`. When a PDF comes back empty, OCR it directly with the mistral-ocr skill to see the real error. The Mistral key is read from `MISTRAL_API_KEY`, then `~/.sai/keys/mistral_api_key.env`.
- In a press-conference or interview transcript, the reporter's question and the official's answer sit side by side. A passage cited for what an official said must come from the answer; reread the speaker label above it.
- An attribution (who passed a resolution, who said a line, which body ruled) is checked against the record's own words, not a summary of it, before it goes in the ledger; the claim check catches the rest.
- Court PDFs break words across lines with a hyphen. Set `"dehyphenate": true` on the spec so passages match.
- Quotes are byte-exact; passages match across whitespace. Curly quotes and apostrophes in the source must be curly in the quote.
- The site prints no em dashes. When a source sentence has one, quote the clause on either side, not the whole sentence.
- Supreme Court records: the docket page (`supremecourt.gov/docket/docketfiles/html/public/<no>.html`), the question presented (`supremecourt.gov/qp/<no>qp.pdf`), the order list for the day.
- In zsh, `$var:x` is a modifier (write `${var}:x`), `echo =====` is an expansion error, and a
  URL with `?` or `&` needs quotes.
- grok `-p` is one turn; give it the whole event in the prompt.
- `bird` answers "Tweet not found" for some posts that exist; `https://api.fxtwitter.com/<user>/status/<id>` reads them.
