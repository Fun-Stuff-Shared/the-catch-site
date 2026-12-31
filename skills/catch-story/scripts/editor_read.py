"""The editor read: a fresh model that did not write the page reads its headline, dek and first section
and retells them before it sees the rest, then reads the built story view top to bottom and answers
the editor's questions for the story's type, quoting the page for every answer. Each
problem it names is a finding the author checks against the page and the record, then marks
fixed or declined with a reason. The lead then reads the page too, and records its own retell of the
top. publish.sh refuses a story whose latest read, or lead's read, does not cover the page as it
reads now, or that has a finding still open.

Usage:
  editor_read.py run <story> <round>   read the built page (round 1 or 2) -> checks/reads/<story>-editor-r<round>.md
  editor_read.py close <story>         after marking every finding and rebuilding: record what changed since the read
  editor_read.py lead <story> "<what happened>" "<why>" "<where it stands>"
                                       the lead, after closing: its own retell of the top, written from the page
                                       before checking any fact; any later change to the page asks for it again
  editor_read.py check <story>         what publish.sh runs; exits 1 with the reason when the read does not cover the page"""
import datetime
import difflib
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "catch-record", "scripts")]
from fresh import stale
from quotes import fold as norm

MAX_ROUNDS = 2
MAX_MUST = 12
MODEL = os.environ.get("CATCH_EDITOR_MODEL", "opus")
CLAUDE = shutil.which("claude") or shutil.which("claude", path=os.path.expanduser("~/.local/bin")) or "claude"

CORE = [
    "Relevance, sentence by sentence. For each sentence of the story, what question does it answer for this headline? Report every sentence whose only reason to be there is that it is true: a side detail, a number nobody asked for, nuance from the research. Each is a finding (kind sentence) to cut or move one click down.",
    "The stranger's reading. Which sentences would a stranger misread, or read as implying something false? Quote each and say what a reader would wrongly conclude.",
    "What a stranger needs to know first. For this event to make sense, what does a stranger need to know before it: the earlier attempts, the history of the fight, why the actors are doing this, what shifted and when, and for a position that changed hands, who held power each time? Quote where the page says each. Each one missing, or arriving after the point where the reader needed it, is a gap.",
    "What the reader walks away with. After What happened, can a reader say what changed and why it matters to them? Does each section end on what it adds up to rather than on facts set side by side? Quote the sentence that lands each section's point, or name the section that has none.",
    "The plain top. Your retell of the top alone is above. Now that you have read the rest, what did the top leave you wrong about, guessing at, or unable to follow? Does its first sentence state the news? Is What happened about three paragraphs that argue no side and rebut no misreading?",
    "Every name identified. Is every person, institution, pledge, charge, case or number the top leans on identified where it first appears? When a government position changed, does the page say which administration took which side?",
    "Model prose. Which sentences only announce, restate, hedge, sum up or narrate the record (\"The Court has not ruled.\", \"X said\" on a fact nobody disputes, \"It is worth noting\")?",
    "Primary over outlet. Which facts are attributed to an outlet when the story is about what a primary record says? Which claims rest only on the word of the party they serve?",
    "The Catch. Is the Catch the one thing a reader would most likely get wrong, and is it what the story turns on? Is each camp's strongest argument on the page? Name any obvious alternative explanation that is missing.",
    "Said once. Which points are made twice: dek and top, prose and a table beside it, a section opener and What happened? Quote both places.",
    "Shape means a visual. Which section's answer has a shape (dates in order, two sides, parts of a whole, a number against a baseline) but is told only in prose? Which visual only repeats its paragraph?",
    "Transitions. Where does a paragraph arrive without the paragraph before it asking for it, so the reader cannot tell why it comes now?",
    "Headline. Is what you took the headline to mean, before reading anything else, what happened? Does it state the event, with no reference that only the body explains?",
    "Broken text. Anything that reads broken: stray numbers or marks, a heading with nothing under it, a table cell that says nothing, text cut off.",
    "Past stories. Which events the site already covered (see the list) does the page name without linking them?",
    "Freshness. Search the web for what has happened in this story since the newest source date: the docket, the agency, the officials. Name anything the page should carry, with its URL, in \"quotes\" (URLs are allowed here instead of page words). Report a development as a gap finding.",
]

TYPED = {
    "court": [
        "Format. Does the page carry the court recipe's sections (listed above): what the opinion or argument says with each side quoted, the outlet check, what happens next, the vote split or for an argument where the bench leaned, and the path the case took?",
        "What each outcome changes. Under each way the Court could rule, what changes and for whom: which laws fall or stand, in which places, for which people? Which way did the bench lean, in the justices' own words?",
        "Terms the case turns on. Is each legal term the case turns on (what counts as banned, what a statute covers, a standard of review) defined the way the law defines it, where it first appears?",
    ],
    "data": [
        "Format. Does the page carry its recipe's sections (listed above)?",
        "Numbers. Does every number say what it counts, as of when, and against what? Does any figure contradict another on the page?",
    ],
    "claim": [
        "Source independence. Is the claim checked against a record the claimant did not produce? Is the speaker's own claim quoted before the page answers it?",
        "Motive. Is the actor's stated motive attributed to them, and is the context they invoke (the war, the earlier fight) on the page?",
    ],
    "investigation": [
        "Rigor. Is each measurement compared against its baseline? Is each obvious confound controlled or named? Would the conclusion survive if the obvious confound were true?",
        "Findings first. Are the findings the story rests on stated at the top in plain words, with the method below?",
    ],
    "expose": [
        "Format and breadth. Do the headings carry the Catch items? Does each pattern hold across several kinds of source (votes, hearings, interviews, filings), not only the person's own words?",
    ],
}
STORY_TYPES = sorted(TYPED) + ["other"]


def paths(story):
    subject, slug = story.split("--", 1)
    return {"page": f"src/pages/events/{subject}/{slug}.astro", "html": f"dist/events/{subject}/{slug}/index.html",
            "manifest": f"checks/manifests/{story}.json", "route": f"/events/{subject}/{slug}/"}


def read(path):
    return Path(path).read_text(encoding="utf-8")


def story_text(html_path):
    return page_text(read(html_path))


def top_text(html_path):
    """The headline, the dek and the first section: what a reader has when they decide to go on."""
    html = read(html_path)
    sections = [m.start() for m in re.finditer(r"<h2\b", html)]
    return page_text(html[:sections[1]] if len(sections) > 1 else html)


def page_text(html):
    html = html.replace('<span class="kpi-label"', '<br><span class="kpi-label"')
    html = re.sub(r'<a\b[^>]*href="(/events/[^"#]+)"[^>]*>(.*?)</a>', lambda m: f"{m.group(2)} [link: {m.group(1)}]", html, flags=re.DOTALL)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
        f.write(html)
    try:
        out = subprocess.run([sys.executable, os.path.join(HERE, "page_text.py"), f.name], capture_output=True, text=True, check=True).stdout
    finally:
        os.unlink(f.name)
    return re.sub(r"(?<=\S) +([,.;:!?%)])", r"\1", out)


def digest(text):
    return "sha256:" + hashlib.sha256(text.encode()).hexdigest()


def questions_for(manifest):
    kind = manifest.get("story_type")
    if kind not in STORY_TYPES:
        sys.exit(f"manifest story_type must be one of {', '.join(STORY_TYPES)} (catch-record step 1), got {kind!r}")
    return CORE + TYPED.get(kind, [])


def recipe_text(manifest):
    name = manifest.get("recipe")
    if not name:
        return "No recipe."
    recipe = json.loads(read(f"recipes/{name}.json"))
    stage = manifest.get("recipe_stage")
    rows = [f"- {s['kicker']} ({s['id']}){'' if s.get('required') else ', optional'}: {s.get('note', '')}".rstrip(": ")
            for s in recipe["sections"] if not s.get("stages") or stage in s["stages"]]
    return f"Recipe: {recipe['name']}{f', stage: {stage}' if stage else ''}. Its sections:\n" + "\n".join(rows)


def covered(route):
    rows = []
    for name in sorted(os.listdir("checks/manifests")):
        try:
            m = json.loads(read(f"checks/manifests/{name}"))
        except (ValueError, OSError):
            continue
        if m.get("story") and m.get("story_title") and m["story"] != route:
            rows.append(f"- {m['story_title']} ({m['story']})")
    return "\n".join(rows) or "(none)"


def newest(manifest):
    dates = [r.get("published") or r.get("date") or "" for r in manifest.get("records", [])]
    dates = [d[:10] for d in dates if re.match(r"\d{4}-\d{2}-\d{2}", d or "")]
    return max(dates) if dates else "unknown"


def ask(prompt, *session):
    done = subprocess.run([CLAUDE, "-p", "--model", MODEL, *session],
                          input=prompt, capture_output=True, text=True, check=False)
    out = done.stdout
    try:
        return json.loads(out[out.index("{"): out.rindex("}") + 1])
    except ValueError:
        print(f"the reader gave no JSON (exit {done.returncode}): {(done.stderr or out)[-500:]}", file=sys.stderr)
        return None


def ask_top(top):
    """The reader's retell of the top, and the session it was made in. It has no tools, so the top is all it can see."""
    prompt = read(os.path.join(HERE, "..", "assets", "editor-top-prompt.txt")) + "\n---\n\n" + top
    for _ in range(2):
        reader = str(uuid.uuid4())
        reply = ask(prompt, "--session-id", reader, "--tools", "")
        if isinstance(reply, dict) and str(reply.get("event") or "").strip() and len(reply.get("retell") or []) == 3:
            return reply, reader
    sys.exit("the reader gave no retell of the top; nothing was recorded")


def top_lines(first):
    stuck = [f"- \"{s.get('quote', '')}\": {s.get('need', '')}" for s in first.get("stuck") or [] if isinstance(s, dict)]
    return [f"From the headline alone: {first['event']}", "", *(f"{i}. {s}" for i, s in enumerate(first["retell"], 1)),
            "", "Could not follow:", *(stuck or ["- nothing"])]


def problems(reply, page, count):
    if not isinstance(reply, dict):
        return ["the reply was not one JSON object"]
    errs, flat = [], norm(page)
    answers = {a.get("q"): a for a in reply.get("answers", []) if isinstance(a, dict)}
    for n in range(1, count + 1):
        a = answers.get(n)
        if not a:
            errs.append(f"question {n} has no answer"); continue
        web = n == 16
        quotes = [q for q in a.get("quotes") or [] if isinstance(q, str) and q.strip()]
        findings = [f for f in a.get("findings") or [] if isinstance(f, dict)]
        good = [q for q in quotes if web or (len(norm(q).split()) >= 3 and norm(q) in flat)]
        for q in quotes:
            if q not in good:
                errs.append(f"question {n}: quote not on the page, word for word: {q!r}")
        if not good and not findings:
            errs.append(f"question {n}: an answer with no finding must quote the page")
        for f in findings:
            if f.get("kind") not in ("sentence", "gap") or not (f.get("problem") or "").strip():
                errs.append(f"question {n}: each finding needs kind sentence or gap and a problem")
            elif f.get("tier") not in ("must", "note") or type(f.get("impact")) is not int or not 1 <= f["impact"] <= 5:
                errs.append(f"question {n}: each finding needs tier must or note and impact 1 to 5")
            elif f.get("kind") == "sentence" and (len(norm(f.get("quote") or "").split()) < 3 or norm(f.get("quote")) not in flat):
                errs.append(f"question {n}: a sentence finding must quote the page word for word: {f.get('quote')!r}")
    return errs


def render(story, rnd, reply, qs, page, manifest, first=None):
    out = [f"# Editor read, round {rnd}: {story}", "",
           f"- page: {digest(page)}", f"- read: {datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')}",
           f"- model: {MODEL}", f"- story type: {manifest.get('story_type')}" + (f", recipe {manifest['recipe']}" + (f" ({manifest['recipe_stage']})" if manifest.get("recipe_stage") else "") if manifest.get("recipe") else ""),
           ""]
    if first:
        out += ["## Retell of the top alone", "", *top_lines(first), ""]
    out += ["## Retell", ""]
    out += [f"{i}. {s}" for i, s in enumerate(reply.get("retell", []), 1)]
    out += ["", f"About: {reply.get('about', '')}", "", "## Answers", ""]
    answers = {a["q"]: a for a in reply["answers"]}
    findings = []
    for n, q in enumerate(qs, 1):
        a = answers[n]
        out += [f"### {n}. {q.split('.')[0]}", "", a.get("answer", "").strip(), ""]
        out += [f"> {x}" for x in a.get("quotes") or []]
        out += [""]
        for f in a.get("findings") or []:
            findings.append((n, f))
    order = {id(f): i for i, (_, f) in enumerate(findings)}
    rank = lambda x: (-x[1]["impact"], order[id(x[1])])
    ranked = sorted((x for x in findings if x[1]["tier"] == "must"), key=rank)
    must, over = ranked[:MAX_MUST], ranked[MAX_MUST:]
    notes = sorted([x for x in findings if x[1]["tier"] == "note"] + over, key=rank)
    out[2:2] = [f"- must fix: {len(must)}"]
    out += ["## Must fix", "",
            "Each is a lead. Check it against the page and the record before changing anything, then",
            "replace `open` with `fixed` or `declined: <the reason>`. Publishing waits on these.", ""]
    for i, (n, f) in enumerate(must, 1):
        out += [f"### E{i} (question {n}, {f['kind']}, impact {f['impact']})", "", f["problem"].strip(), ""]
        if f.get("quote"):
            out += [f"> {f['quote']}", ""]
        out += ["Disposition: open", ""]
    out += ["## Notes", "", "Smaller points, most reader impact first. Fix the ones worth it; nothing waits on them.", ""]
    for i, (n, f) in enumerate(notes, 1):
        quote = f" (\"{f['quote']}\")" if f.get("quote") else ""
        demoted = ", over the must-fix limit" if any(f is g for _, g in over) else ""
        out.append(f"- N{i} (question {n}, impact {f['impact']}{demoted}): {f['problem'].strip()}{quote}")
    sidecar = [{"id": f"E{i}", "kind": f["kind"], "quote": f.get("quote") or ""} for i, (_, f) in enumerate(must, 1)]
    return "\n".join(out) + "\n", (len(must), len(notes)), sidecar


def run(story, rnd):
    p = paths(story)
    if not 1 <= rnd <= MAX_ROUNDS:
        sys.exit(f"the editor read runs at most {MAX_ROUNDS} rounds; after round {MAX_ROUNDS}, fix what changes what a reader takes away, then `editor_read.py close {story}`")
    if rnd > 1 and not os.path.exists(f"checks/reads/{story}-editor-r{rnd - 1}.md"):
        sys.exit(f"round {rnd - 1} first")
    if reason := stale(story, p["html"]):
        sys.exit(reason)
    manifest = json.loads(read(p["manifest"]))
    qs = questions_for(manifest)
    page = story_text(p["html"])
    first, reader = ask_top(top_text(p["html"]))
    same = ("--resume", reader, "--allowedTools", "WebSearch,WebFetch")
    prompt = (read(os.path.join(HERE, "..", "assets", "editor-prompt.txt"))
              .replace("{TYPE}", manifest["story_type"]).replace("{RECIPE}", recipe_text(manifest))
              .replace("{COVERED}", covered(p["route"])).replace("{NEWEST}", newest(manifest))
              .replace("{TODAY}", datetime.datetime.now(datetime.timezone.utc).date().isoformat())
              .replace("{QUESTIONS}", "\n".join(f"{i}. {q}" for i, q in enumerate(qs, 1))))
    prompt += "\n---\n\n" + page
    reply = ask(prompt, *same)
    errs = problems(reply, page, len(qs))
    if errs:
        reply = ask("That answer was rejected for:\n" + "\n".join(f"- {e}" for e in errs) + "\n\nAnswer again, the whole JSON object, fixing those.", *same)
        errs = problems(reply, page, len(qs))
    if errs:
        sys.exit("the editor read gave answers without evidence:\n" + "\n".join(f"  - {e}" for e in errs))
    md, (must, notes), sidecar = render(story, rnd, reply, qs, page, manifest, first)
    os.makedirs("checks/reads", exist_ok=True)
    Path(f"checks/reads/{story}-editor-r{rnd}.md").write_text(md)
    Path(f"checks/reads/{story}-editor-r{rnd}.txt").write_text(page)
    Path(f"checks/reads/{story}-editor-r{rnd}.json").write_text(json.dumps(sidecar, indent=1) + "\n")
    print(f"editor read: {must} to fix, {notes} note(s) -> checks/reads/{story}-editor-r{rnd}.md")


def latest(story):
    rounds = sorted(int(m.group(1)) for f in os.listdir("checks/reads") if (m := re.fullmatch(re.escape(story) + r"-editor-r(\d+)\.md", f)))
    return rounds[-1] if rounds else None


DISPOSITION = re.compile(r"^Disposition: (.*)$", re.MULTILINE)


def dispositions(md):
    start, end = md.find("\n## Must fix\n"), md.find("\n## Notes\n")
    if start < 0 or end < start:
        return None
    section = md[start + 1:end]
    if re.search(r"^## ", section[3:], re.MULTILINE):
        return None
    return [m.group(1).strip() for m in DISPOSITION.finditer(section)]


def disposition_errors(md, findings, page):
    errs, flat = [], norm(page)
    marks = dispositions(md)
    if marks is None or len(marks) != len(findings):
        return [f"the read wrote {len(findings)} must-fix finding(s) but its Must fix list has {'no section, or lost its Notes heading, with' if marks is None else len(marks)} Disposition line(s); restore the list as the read wrote it"]
    for f, disp in zip(findings, marks):
        fid, quote = f["id"], f["quote"]
        if disp == "fixed":
            if f["kind"] == "sentence" and not quote.strip():
                errs.append(f"{fid} is a sentence finding with no quote; it cannot be checked as fixed")
            elif f["kind"] == "sentence" and norm(quote) in flat:
                errs.append(f"{fid} is marked fixed but the page still reads, word for word: {quote!r}")
        elif disp.startswith("declined:"):
            if len(disp.split(":", 1)[1].strip()) < 10:
                errs.append(f"{fid} is declined without a reason")
        else:
            errs.append(f"{fid} is {disp or 'unmarked'}: mark it fixed or declined: <reason>")
    return errs


def must_findings(story, rnd):
    path = f"checks/reads/{story}-editor-r{rnd}.json"
    return json.loads(read(path)) if os.path.exists(path) else None


def check(story):
    p = paths(story)
    rnd = latest(story)
    if not rnd:
        return [f"{story}: no editor read (python3 skills/catch-story/scripts/editor_read.py run {story} 1)"], []
    md = read(f"checks/reads/{story}-editor-r{rnd}.md")
    if not os.path.exists(p["html"]):
        return [f"{story}: build first"], []
    page = story_text(p["html"])
    now = digest(page)
    covered_hashes = re.findall(r"^- (?:page|closed): (sha256:\w+)", md, re.MULTILINE)
    errs = []
    if now not in covered_hashes:
        errs.append(f"{story}: the page changed after editor read r{rnd}; mark its findings, rebuild and run `editor_read.py close {story}` (or round {rnd + 1} if one is left)")
    if f"- lead: {now}" not in md.splitlines():
        errs.append(f"{story}: the lead has not read the page as it reads now; read it from the top, then `editor_read.py lead {story} \"<what happened>\" \"<why>\" \"<where it stands>\"`")
    findings = must_findings(story, rnd)
    if findings is None:
        return [*errs, f"{story}: checks/reads/{story}-editor-r{rnd}.json is missing; it lists the must-fix findings the read wrote"], []
    errs += [f"{story}: {e}" for e in disposition_errors(md, findings, page)]
    declined = [(f["id"], d) for f, d in zip(findings, dispositions(md) or []) if d.startswith("declined:")]
    return errs, declined


def lead(story, retell):
    p = paths(story)
    rnd = latest(story)
    if not rnd:
        sys.exit("no editor read yet; the lead reads after the author has closed it")
    if reason := stale(story, p["html"]):
        sys.exit(reason)
    path = f"checks/reads/{story}-editor-r{rnd}.md"
    md = read(path)
    page = story_text(p["html"])
    if digest(page) not in re.findall(r"^- (?:page|closed): (sha256:\w+)", md, re.MULTILINE):
        sys.exit(f"the page changed after editor read r{rnd}; run `editor_read.py close {story}` first, and read what it lists as changed")
    if len(retell) != 3 or any(len(s.split()) < 5 for s in retell):
        sys.exit('give three sentences in your own words: "<what happened>" "<why>" "<where it stands>"')
    copied = [s for s in retell if norm(s) in norm(page) or norm(s) in norm(md.split("\n## Lead's retell\n", 1)[0])]
    if copied:
        sys.exit("a retell is in your own words; this one is copied from the page or the read:\n" + "\n".join(f"  {s}" for s in copied))
    md = re.sub(r"\n## Lead's retell\n.*?(?=\n## )", "", re.sub(r"^- lead: .*\n", "", md, flags=re.MULTILINE), flags=re.DOTALL)
    md = md.replace("\n- read: ", f"\n- lead: {digest(page)}\n- read: ", 1)
    md = md.replace("\n## Answers\n", "\n## Lead's retell\n\n" + "\n".join(f"{i}. {s}" for i, s in enumerate(retell, 1)) + "\n\n## Answers\n", 1)
    Path(path).write_text(md)
    print(f"lead's read of {story} recorded in {path}")


def close(story):
    p = paths(story)
    rnd = latest(story)
    if not rnd:
        sys.exit("no editor read to close")
    if reason := stale(story, p["html"]):
        sys.exit(reason)
    path = f"checks/reads/{story}-editor-r{rnd}.md"
    md = read(path)
    page = story_text(p["html"])
    findings = must_findings(story, rnd)
    if findings is None:
        sys.exit(f"checks/reads/{story}-editor-r{rnd}.json is missing")
    errs = disposition_errors(md, findings, page)
    if errs:
        sys.exit("\n".join(errs))
    md = md.split("\n## Changes after this read\n", 1)[0].rstrip() + "\n"
    before = read(f"checks/reads/{story}-editor-r{rnd}.txt").splitlines()
    diff = [l for l in difflib.unified_diff(before, page.splitlines(), lineterm="", n=0) if not l.startswith(("---", "+++", "@@"))]
    md = md.replace("\n- read: ", f"\n- closed: {digest(page)}\n- read: ", 1) if "\n- closed: " not in md else re.sub(r"^- closed: .*$", f"- closed: {digest(page)}", md, count=1, flags=re.MULTILINE)
    md += "\n## Changes after this read\n\nWhat the story view says now that it did not when it was read (- before, + now).\n\n```\n" + ("\n".join(diff) or "(none)") + "\n```\n"
    Path(path).write_text(md)
    print(f"closed r{rnd}: {sum(1 for l in diff if l.startswith('+'))} line(s) changed since the read; the editor reads them in {path}")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("run", "close", "lead", "check"):
        sys.exit(__doc__)
    cmd, story = sys.argv[1], sys.argv[2]
    if cmd == "run":
        run(story, int(sys.argv[3]))
    elif cmd == "close":
        close(story)
    elif cmd == "lead":
        lead(story, sys.argv[3:])
    else:
        errs, declined = check(story)
        for fid, disp in declined:
            print(f"{story} {fid} {disp}")
        if errs:
            print("\n".join(errs), file=sys.stderr)
            sys.exit(1)
        print(f"{story}: editor read covers the page; every finding is marked")
