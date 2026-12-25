#!/usr/bin/env python3
USAGE = """A story's claim ledger: checks/claims/<subject>--<slug>.json. Run from the worktree root.

check:   claims.py check <story>                         the ledger's shape, and every passage in its record
arith:   claims.py arith <story> [--strict]              report deterministic arithmetic mismatches
pack:    claims.py pack <story> <pack.md> <records.md>   the claims not yet held, for the claim check; a claim
                                                         that failed two rounds waits for the lead instead
hold:    claims.py hold <story> <pack.md> <answer.md>    record every packed claim the answer does not list as NOT HELD;
                                                         exits 2 when the answer has no audited verdict
rule:    claims.py rule <story> <claim id | block hash> "<reason>"
                                                         the lead's ruling that a claim, or a page block, stands against
                                                         the check's finding; verify prints it
blocks:  claims.py blocks <story>                        the built page's blocks and the claims each cites (JSON lines)
migrate-bound: claims.py migrate-bound <story>           preserve legacy bind passes with current block hashes
verify:  claims.py verify <story>                        every claim the page cites is held, every block that cites one is bound
lint:    claims.py lint <story>                          each short form states nothing its says does not (numbers,
                                                         dates, names, qualifiers); reports only, always exits 0
add:     claims.py add <story> --find "<words>" [--record <id>] [--pick N]
                   [--id <id> --says "..." --status <status> [--by ...] [--scope ...] [--short ...] [--load a,b]]
                                                         list the passages in the admitted records that hold the words;
                                                         with --id, write the chosen one byte-exact as a new claim's
                                                         evidence, or as more evidence for an existing claim

A ledger is {"story": "<story>", "claims": [claim, ...]}. A claim:

  {"id": "france-2m-diesel",            kebab-case, unique in the ledger
   "says": "France signalled it could release 2 million more barrels of diesel.",
                                         the claim in plain words, as the page may state it, with
                                         the record's own status and scope in the words
   "short": "France: could add 2 million barrels",
                                         optional: the claim as a table cell or timeline label
   "status": "may",                      fact | said | plans | may | expected | alleged | finding
   "by": "France's energy ministry",     who says it; required for said and alleged
   "scope": "as of October 7",           optional: what the claim holds for (one meeting, the
                                         referrals made public, as of a date)
   "load": ["catch"],                    what rests on it: spine (a deciding row of the matrix),
                                         catch, figure, person (what a named person or party did
                                         or did not do); empty for background
   "evidence": [{"record": "politico-eu-france-germany-2026-10-07",
                 "passage": "France on Wednesday signaled it could release 2 million barrels"}]}

A finding is the Catch's own conclusion. It cites no passage; it names the claims it rests on, and holds only
when they do:

  {"id": "rain-does-not-fit", "status": "finding", "load": ["spine"],
   "says": "The rain that fell does not account for the flood.",
   "rests_on": ["rain-40mm", "dam-opened-0400"]}
"""

import hashlib
import html
import importlib.util
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

STATUSES = {"fact", "said", "plans", "may", "expected", "alleged", "finding"}
LOADS = {"spine", "catch", "figure", "person"}
ATTRIBUTED = {"said", "alleged"}
HASHED = ("says", "short", "status", "by", "scope", "load", "evidence")
ROUNDS = 2


def ledger_path(story):
    return Path("checks/claims") / f"{story}.json"


def held_path(story):
    return Path("checks/reads") / f"{story}-claims-held.json"


def bound_path(story):
    return Path("checks/reads") / f"{story}-bound.json"


def failed_path(story):
    """Rounds each claim has failed since it last held."""
    return Path("checks/reads") / f"{story}-claims-failed.json"


def rulings_path(story):
    return Path("checks/reads") / f"{story}-rulings.json"


def findings_path(story):
    return Path("checks/reads") / f"{story}-findings.json"


def page_path(story):
    subject, slug = story.split("--", 1)
    return Path("dist/events") / subject / slug / "index.html"


def read_json(path, default=None):
    return json.loads(path.read_text()) if path.exists() else default


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def is_finding(claim):
    return claim.get("status") == "finding"


def read_ledger(story):
    """The ledger, with each finding carrying the evidence and hashes of the claims it rests on."""
    ledger = read_json(ledger_path(story))
    if ledger is None:
        return None
    by_id = {c.get("id"): c for c in ledger.get("claims", [])}
    for c in by_id.values():
        if is_finding(c) and not c.get("evidence"):
            bases = [by_id[b] for b in c.get("rests_on") or [] if b in by_id and not is_finding(by_id[b])]
            every = [e for b in bases for e in b.get("evidence") or []]
            c["evidence"] = [e for i, e in enumerate(every) if e not in every[:i]]
            c["bases"] = {b["id"]: claim_hash(b) for b in bases}
    return ledger


def claim_hash(claim):
    judged = {k: claim.get(k) for k in HASHED}
    if is_finding(claim):
        judged["bases"] = claim.get("bases")
    body = json.dumps(judged, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(body.encode()).hexdigest()[:16]


def strict(claim):
    return bool(claim.get("load")) or is_finding(claim)


def bind_claim_hash(claim):
    judged = {k: claim.get(k) for k in ("says", "status", "by", "scope")}
    judged["strict"] = strict(claim)
    body = json.dumps(judged, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(body.encode()).hexdigest()[:16]


def loose(passage):
    return re.compile(r"\s+".join(map(re.escape, passage.split())))


def pull_saved(records):
    """Saved sources live in object storage; every file with a .sha256 pointer is checked against it, and fetched when missing or stale."""
    pointed = sorted({p for r in records for p in (r.get("pinned_path"), r.get("text_path"))
                      if p and Path(f"{p}.sha256").exists()})
    if pointed:
        run = subprocess.run(["node", "scripts/sources-r2.mjs", "pull", *pointed], capture_output=True, text=True, check=False)
        if run.returncode:
            raise SystemExit(f"saved sources could not be fetched: {run.stderr.strip() or run.stdout.strip()}")


def record_texts(story):
    manifest = json.loads((Path("checks/manifests") / f"{story}.json").read_text())
    records = {r["id"]: r for r in manifest["records"]}
    pull_saved(records.values())
    return records, {rid: Path(r["text_path"]).read_text() for rid, r in records.items() if r.get("text_path")}


def problems(story):
    raw = read_json(ledger_path(story))
    if raw is None:
        return [f"no ledger at {ledger_path(story)}"], None
    found = finding_problems(raw.get("claims", []))
    ledger = read_ledger(story)
    if ledger.get("story") != story:
        found.append(f'ledger "story" is {ledger.get("story")!r}, not {story!r}')
    _, texts = record_texts(story)
    seen = set()
    for c in ledger.get("claims", []):
        cid = c.get("id", "")
        where = f"claim {cid or '(no id)'}"
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", cid):
            found.append(f"{where}: id must be kebab-case")
        if cid in seen:
            found.append(f"{where}: id used twice")
        seen.add(cid)
        says = c.get("says", "")
        if not says.strip() or not re.search(r"[.!?][”\"’)]?$", says.strip()):
            found.append(f"{where}: says must be a sentence")
        for field in ("says", "short"):
            if "—" in (c.get(field) or ""):
                found.append(f"{where}: {field} holds an em dash")
        if c.get("status") not in STATUSES:
            found.append(f"{where}: status must be one of {', '.join(sorted(STATUSES))}")
        if c.get("status") in ATTRIBUTED and not (c.get("by") or "").strip():
            found.append(f"{where}: a {c.get('status')} claim names who says it in by")
        if not set(c.get("load", [])) <= LOADS:
            found.append(f"{where}: load may hold only {', '.join(sorted(LOADS))}")
        evidence = c.get("evidence") or []
        if not evidence and not is_finding(c):
            found.append(f"{where}: no evidence")
        for e in evidence:
            rid, passage = e.get("record"), e.get("passage") or ""
            if rid not in texts:
                found.append(f"{where}: {rid} is not an admitted record")
            elif not passage.strip() or not loose(passage).search(texts[rid]):
                found.append(f'{where}: "{passage}" not in {rid}')
    return found, ledger


def finding_problems(claims):
    found = []
    by_id = {c.get("id"): c for c in claims}
    for c in claims:
        where = f"claim {c.get('id') or '(no id)'}"
        if not is_finding(c):
            if c.get("rests_on"):
                found.append(f"{where}: only a finding rests on other claims; a {c.get('status')} claim cites evidence")
            continue
        if c.get("evidence") or c.get("by"):
            found.append(f"{where}: a finding is the Catch's own; it names claims in rests_on, with no evidence or by")
        if not c.get("rests_on"):
            found.append(f"{where}: a finding names the claims it rests on in rests_on")
        for b in c.get("rests_on") or []:
            if b not in by_id:
                found.append(f"{where}: rests on {b}, which is not in the ledger")
            elif is_finding(by_id[b]):
                found.append(f"{where}: rests on {b}, itself a finding; name the claims under it")
    return found


def check(story):
    found, ledger = problems(story)
    for p in found:
        print("FAIL", p)
    n = len(ledger["claims"]) if ledger else 0
    print(f"{n} claims, {len(found)} failures")
    return not found


def to_check(story, claims):
    """The claims to send, and the ones that wait: (claim, why)."""
    held, failed = read_json(held_path(story), {}), read_json(failed_path(story), {})
    unheld = [c for c in claims if held.get(c["id"]) != claim_hash(c)]
    waiting = [(c, f"failed {failed[c['id']]} rounds; the lead reads it against its passages and rules, or it is dropped")
               for c in unheld if failed.get(c["id"], 0) >= ROUNDS]
    stuck = {c["id"] for c, _ in waiting}
    for c in unheld:
        if is_finding(c) and c["id"] not in stuck and (on := stuck & set(c["rests_on"])):
            waiting.append((c, f"rests on {', '.join(sorted(on))}"))
    stuck = {c["id"] for c, _ in waiting}
    todo = [c for c in unheld if c["id"] not in stuck]
    seen = set(held) | set(failed)
    return todo, waiting, "medium" if todo and all(c["id"] in seen for c in todo) else "high"


def pack(story, out, records_out):
    found, ledger = problems(story)
    if found or ledger is None:
        sys.exit(f"the ledger has failures; run claims.py check {story}")
    todo, waiting, effort = to_check(story, ledger["claims"])
    records, texts = record_texts(story)
    by_id = {c["id"]: c for c in ledger["claims"]}
    numbered = {c["id"]: f"C{i}" for i, c in enumerate(todo, 1)}
    lines, used = [], {}
    for c in todo:
        lines += [f"{numbered[c['id']]}. [{c['id']}] {c['says']}",
                  f"    status: {status_line(c)}; scope: {c.get('scope') or 'as stated'}; checked {'strictly' if strict(c) else 'for a reader’s takeaway'}"]
        if c.get("short"):
            lines.append(f"    short form: {c['short']}")
        for b in c.get("rests_on") or []:
            lines.append(f"    rests on {numbered.get(b, 'a claim that already held')}: [{b}] {by_id[b]['says']} (status: {status_line(by_id[b])})")
        for e in c["evidence"]:
            used.setdefault(e["record"], None)
            lines.append(f"    evidence: RECORD {e['record']}: {e['passage']}")
    Path(out).write_text(f"# Claims to check: {story}\n\n" + "\n".join(lines) + "\n")
    Path(out + ".ids.json").write_text(json.dumps({c["id"]: claim_hash(c) for c in todo}, indent=2) + "\n")
    Path(records_out).write_text("".join(
        f"===== RECORD {rid}: {records[rid].get('publisher')}, {records[rid].get('date')}, {records[rid].get('title')} =====\n\n"
        f"{texts[rid].strip()}\n\n===== END RECORD {rid} =====\n\n" for rid in used))
    print(f"{out}: {len(todo)} claims; {records_out}: {len(used)} records; effort {effort}")
    for c, why in waiting:
        print(f"claim {c['id']} not sent: {why}", file=sys.stderr)
    return len(todo)


def status_line(claim):
    return claim["status"] + (f" (by {claim['by']})" if claim.get("by") else "")


def not_held(answer, n):
    """The numbers of the claims an answer refuses, or None when it does not end in an audited verdict on all n.
    A claim an answer writes a finding on counts as refused even when its NOT HELD line leaves it out."""
    lines = [line.strip().strip("`*").strip() for line in answer.splitlines() if line.strip()]
    if len(lines) < 3 or lines[-2] != f"CHECKED: {n} claims":
        return None
    listed = re.fullmatch(r"NOT HELD: (none|C\d+(?:, ?C\d+)*)", lines[-3])
    if not listed or lines[-1] != ("CLAIMS HOLD" if listed.group(1) == "none" else "CLAIMS DO NOT HOLD"):
        return None
    refused = {int(x) for x in re.findall(r"\d+", listed.group(1))}
    refused |= {int(m.group(1)) for line in lines[:-3] if (m := re.match(r"\W*C(\d+)\b", line))}
    return refused if all(1 <= x <= n for x in refused) else None


def hold(story, packed, answer):
    sent = json.loads(Path(packed + ".ids.json").read_text())
    refused = not_held(Path(answer).read_text(), len(sent))
    if refused is None:
        return False
    names = list(sent)
    lost = {names[i - 1] for i in refused}
    held, failed = read_json(held_path(story), {}), read_json(failed_path(story), {})
    ledger = read_ledger(story) or {"claims": []}
    by_id = {c["id"]: c for c in ledger["claims"]}
    passed = {cid: h for cid, h in sent.items() if cid not in lost}
    held.update({cid: h for cid, h in passed.items() if not is_finding(by_id.get(cid, {}))})
    waits = {cid: under for cid in passed if is_finding(by_id.get(cid, {}))
             and (under := [b for b in by_id[cid]["rests_on"] if held.get(b) != claim_hash(by_id[b])])}
    held.update({cid: h for cid, h in passed.items() if cid not in waits})
    for cid in passed:
        failed.pop(cid, None)
    for cid in lost:
        failed[cid] = failed.get(cid, 0) + 1
    write_json(held_path(story), dict(sorted(held.items())))
    write_json(failed_path(story), dict(sorted(failed.items())))
    print(f"{len(passed) - len(waits)} of {len(sent)} claims held")
    for cid in (c for c in names if c in lost):
        print(f"  not held: {cid}" + ("; it has failed twice, so the lead rules on it" if failed[cid] >= ROUNDS else ""))
    for cid, under in waits.items():
        print(f"  not held: {cid}; it rests on {', '.join(under)}")
    return True


def rule(story, target, reason):
    if len(reason.split()) < 4:
        sys.exit("a ruling gives its reason in a sentence")
    rulings = read_json(rulings_path(story), [])
    failed, findings = read_json(failed_path(story), {}), read_json(findings_path(story), {})
    if target in failed:
        claim = next((c for c in (read_ledger(story) or {"claims": []})["claims"] if c["id"] == target), None)
        if claim is None:
            sys.exit(f"claim {target} is not in the ledger")
        held = read_json(held_path(story), {})
        if is_finding(claim) and any(held.get(b) != h for b, h in claim["bases"].items()):
            sys.exit(f"claim {target} rests on a claim that has not held")
        write_json(held_path(story), dict(sorted({**held, target: claim_hash(claim)}.items())))
        write_json(failed_path(story), {cid: n for cid, n in failed.items() if cid != target})
        entry = {"check": "claims", "id": target, "hash": claim_hash(claim), "says": claim["says"], "reason": reason}
    elif target in findings:
        bound = set(read_json(bound_path(story), []))
        write_json(bound_path(story), sorted(bound | {target}))
        entry = {"check": "bind", "hash": target, "says": findings[target]["text"],
                 "found": [f["problem"] for f in findings[target]["findings"]], "reason": reason}
    else:
        sys.exit(f"{target} has no open finding: name a claim the claim check refused, or a block hash from the bind report")
    write_json(rulings_path(story), [*(e for e in rulings if e["hash"] != entry["hash"]), entry])
    print(f"{rulings_path(story)}: {target} stands: {reason}")


BLOCK = {"div", "p", "li", "h1", "h2", "h3", "figcaption", "tr", "dt", "dd", "blockquote"}
DROP = {"script", "style", "noscript", "svg", "template", "nav"}


class Blocks(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.main = self.skip = self.done = 0
        self.stack, self.open, self.blocks, self.listed = [], [], [], []

    def handle_starttag(self, tag, attrs):
        if tag in {"br", "img", "hr", "input", "meta", "link", "wbr"}:
            return
        a = dict(attrs)
        if tag == "section" and a.get("id") == "records":
            self.done = 1
        cls = (a.get("class") or "").split()
        drop = (tag in DROP or "mode-switcher" in cls or "work-evidence" in cls or "story-kicker" in cls
                or a.get("data-layer") == "claims")
        self.stack.append((tag, drop))
        if drop:
            self.skip += 1
        if tag == "main":
            self.main += 1
        live = self.main and not self.skip and not self.done
        if self.main and a.get("data-passage") is not None:
            self.listed.extend((a.get("data-claim") or "").split())
        if tag == "a" and a.get("data-passage") is not None and live and self.open:
            self.open[-1]["claims"].extend((a.get("data-claim") or "").split())
            if len(self.stack) > 1 and self.stack[-2][0] == "sup":
                self.skip += 1
                self.stack[-1] = (tag, True)
        elif tag in BLOCK and live:
            self.open.append({"text": [], "claims": (a.get("data-claims") or "").split()})
        elif tag in {"span", "td", "th"} and live and self.open:
            self.open[-1]["text"].append(" ")

    def handle_endtag(self, tag):
        while self.stack:
            t, drop = self.stack.pop()
            if drop:
                self.skip -= 1
            if t == "main":
                self.main -= 1
            if t in BLOCK and self.open and not drop and t == tag:
                b = self.open.pop()
                text = " ".join("".join(b["text"]).split())
                if text:
                    self.blocks.append((text, list(dict.fromkeys(b["claims"]))))
            if t == tag:
                break

    def handle_data(self, data):
        if self.open and not self.skip:
            self.open[-1]["text"].append(data)


def page_claims(story):
    """Every claim the page cites, in any view: Just the facts can list claims no story sentence cites."""
    p = Blocks()
    p.feed(page_path(story).read_text(encoding="utf-8"))
    return dict.fromkeys(p.listed)


def blocks(story):
    ledger = read_ledger(story)
    if ledger is None:
        sys.exit(f"no ledger at {ledger_path(story)}")
    by_id = {c["id"]: c for c in ledger["claims"]}
    p = Blocks()
    p.feed(page_path(story).read_text(encoding="utf-8"))
    out = []
    for text, ids in p.blocks:
        cited = [by_id[i] for i in ids]
        hashes = {}
        for name, hash_claim in (("hash", bind_claim_hash), ("legacy_hash", claim_hash)):
            key = json.dumps([html.unescape(text), [(c["id"], hash_claim(c)) for c in cited]], ensure_ascii=False)
            hashes[name] = hashlib.sha256(key.encode()).hexdigest()[:16]
        out.append({**hashes, "text": text, "claims": cited})
    return out


def migrate_bound(story):
    path = bound_path(story)
    bound = set(read_json(path, []))
    upgraded = bound | {b["hash"] for b in blocks(story) if b["legacy_hash"] in bound}
    if upgraded != bound:
        path.write_text(json.dumps(sorted(upgraded), indent=2) + "\n")


def bindable(block):
    return bool(block["claims"]) or any(ch.isalnum() for ch in block["text"])


def verify(story):
    migrate_bound(story)
    ok = check(story)
    held = read_json(held_path(story), {})
    bound = set(read_json(bound_path(story), []))
    page = blocks(story)
    by_id = {c["id"]: c for c in read_ledger(story)["claims"]}
    cited = {c["id"]: c for b in page for c in b["claims"]} | {cid: by_id[cid] for cid in page_claims(story)}
    cited |= {b: by_id[b] for c in list(cited.values()) for b in c.get("rests_on") or []}
    unheld = [cid for cid, c in cited.items() if held.get(cid) != claim_hash(c)]
    unbound = [b["text"][:80] for b in page if bindable(b) and b["hash"] not in bound]
    for cid in unheld:
        print(f"FAIL claim {cid} is cited on the page but has not held in the claim check")
    for t in unbound:
        print(f'FAIL block "{t}..." has not passed the bind check as it reads now')
    now = {claim_hash(c) for c in cited.values()} | {b["hash"] for b in page}
    for e in read_json(rulings_path(story), []):
        if e["hash"] in now:
            print(f"ruled by the lead ({e['check']}): \"{e['says']}\": {e['reason']}")
    print(f"{len(cited)} claims cited, {len(unheld)} not held; {sum(1 for b in page if bindable(b))} blocks to bind, {len(unbound)} not bound")
    return ok and not unheld and not unbound


NUMBER_WORDS = {w: i for i, w in enumerate(
    ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"])}
NUMBER_WORDS.update({"thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80,
                     "ninety": 90, "hundred": 100, "dozen": 12, "once": 1, "twice": 2})
SCALES = {"thousand": 1e3, "million": 1e6, "billion": 1e9, "trillion": 1e12,
          "k": 1e3, "m": 1e6, "mn": 1e6, "b": 1e9, "bn": 1e9, "tn": 1e12}
MONTHS = {m: i for i, names in enumerate(
    [("jan", "january"), ("feb", "february"), ("mar", "march"), ("apr", "april"), ("may",), ("jun", "june"),
     ("jul", "july"), ("aug", "august"), ("sep", "sept", "september"), ("oct", "october"),
     ("nov", "november"), ("dec", "december")], 1) for m in names}
WEEKDAYS = {d: i for i, names in enumerate(
    [("mon", "monday"), ("tue", "tues", "tuesday"), ("wed", "wednesday"), ("thu", "thur", "thurs", "thursday"),
     ("fri", "friday"), ("sat", "saturday"), ("sun", "sunday")]) for d in names}
QUALIFIERS = {"all", "every", "each", "any", "entire", "whole", "only", "sole", "solely", "just", "never", "always", "none", "no", "not", "nobody", "nothing", "first", "last", "new", "most", "least", "more", "less", "fewer", "record", "nationwide", "worldwide", "permanent", "permanently", "total", "totally", "complete", "completely", "fully", "already", "still", "final", "finally", "officially", "confirmed", "will", "must", "unanimous", "unanimously", "except", "excepted", "unless", "without"}
# Qualifiers that say the same thing: "all 21" holds where says has "every one of the 21".
KIN = [{"all", "every", "each", "any", "entire", "whole"}, {"only", "sole", "solely", "just"},
       {"no", "not", "none", "nothing", "nobody", "never", "without"}, {"will", "would"}]
ALIASES = {"us": {"united states", "america"}, "uk": {"united kingdom", "britain"},
           "eu": {"european union"}, "un": {"united nations"}}
SUFFIXES = ("ians", "ian", "ese", "ings", "ing", "ly", "ed", "es", "ic", "s", "e", "a", "n")
SMALL = {"of", "the", "and", "for", "on", "in", "to", "a", "an", "&"}
NUMBER = re.compile(r"(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:\s*(thousand|million|billion|trillion)\b|(k|m|mn|b|bn|tn)\b)?",
                    re.IGNORECASE)
TENS = "twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety"
WORD_NUMBER = re.compile(rf"\b(?:({TENS})[- ](one|two|three|four|five|six|seven|eight|nine)|({'|'.join(NUMBER_WORDS)}))"
                         r"(?:\s+(thousand|million|billion|trillion)\b)?\b", re.IGNORECASE)
WORD = re.compile(r"[A-Za-z](?:[A-Za-z]|\.(?=[A-Za-z])|['’](?=[a-z]))*")


def numbers(text):
    """Every value a number in the text can stand for: as written, and with its scale applied."""
    values = set()
    for m in NUMBER.finditer(text):
        n = float(m.group(1).replace(",", "") + (m.group(2) or ""))
        values.add(n)
        scale = (m.group(3) or m.group(4) or "").lower()
        if scale:
            values.add(n * SCALES[scale])
    for words_, value in word_numbers(text):
        values.add(value)
    if re.search(r"\bsingle\b", text, re.IGNORECASE):
        values.add(1.0)
    return values


def word_numbers(text):
    """(words, value) for each number written in words: "two million" is 2,000,000, "twenty-one" is 21."""
    out = []
    for m in WORD_NUMBER.finditer(text):
        tens, unit, word, scale = (g.lower() if g else g for g in m.groups())
        value = NUMBER_WORDS[tens] + NUMBER_WORDS[unit] if tens else NUMBER_WORDS[word]
        out.append((m.group(), float(value * (SCALES[scale] if scale else 1))))
    return out


def norm(word):
    word = re.sub(r"['’]s$", "", word).replace(".", "")
    if re.fullmatch(r"[A-Z]{2,}s", word):
        word = word[:-1]
    return word.lower()


def stem(word):
    for suffix in SUFFIXES:
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            return word[:-len(suffix)]
    return word


def words(text):
    """(token, sentence-initial) for each word, with dots and possessives stripped."""
    out = []
    for m in WORD.finditer(text):
        before = text[:m.start()].rstrip(" \"“‘'(")
        out.append((m.group(), not before or before[-1] in ":.;!?—–"))
    return out


def vocabulary(text):
    vocab = set()
    caps = []
    for w, _ in words(text) + [("", False)]:
        n = norm(w)
        vocab.update({n, f"stem:{stem(n)}"})
        if re.search(r"n['’]t$", w) or n == "cannot":
            vocab.add("not")
        if n in {"a", "an", "single"}:
            vocab.add("one")
        if n in MONTHS and w[:1].isupper():
            vocab.add(f"month:{MONTHS[n]}")
        if n in WEEKDAYS:
            vocab.add(f"weekday:{WEEKDAYS[n]}")
        if w[:1].isupper() or (caps and n in SMALL):
            caps.append(n)
            continue
        while caps and caps[-1] in SMALL:
            caps.pop()
        for i in range(len(caps)):
            for j in range(i + 2, len(caps) + 1):
                run = caps[i:j]
                if run[0] in SMALL or run[-1] in SMALL:
                    continue
                vocab.add(" ".join(run))
                for letters in ("".join(c[0] for c in run), "".join(c[0] for c in run if c not in SMALL)):
                    # "Justice Department" and "Homeland Security Secretary" stand for DOJ and DHS
                    vocab.update({letters, "d" + letters, "do" + letters, "d" + letters[:-1], "do" + letters[:-1]})
        caps = []
    return vocab


def short_drift(short, says, common=frozenset()):
    """What a short form states that its claim's says does not: numbers, dates, names, qualifiers.

    A name is a capitalized word; at the start of the short form or after a colon it counts as a name
    only when the story's records never use it in lower case (`common`), so "License for ..." is a
    word and "Telle moves ..." a name. Matching ignores case, dots ("U.S." is "US"), possessives and
    a number's written form ("2 million", "2,000,000", "two million" agree)."""
    vocab, values = vocabulary(says), numbers(says)
    missing = []
    for m in NUMBER.finditer(short):
        n = float(m.group(1).replace(",", "") + (m.group(2) or ""))
        scale = SCALES.get((m.group(3) or m.group(4) or "").lower(), 1)
        places = len(m.group(2) or ".") - 1
        # "$12.26 billion" holds where says has the exact $12,263,715,308.36
        if not (n * scale in values or (scale > 1 and any(round(v / scale, places) == n for v in values))):
            missing.append(m.group().strip())
    missing += [w for w, value in word_numbers(short) if value not in values]
    for w, initial in words(short):
        n = norm(w)
        if n in NUMBER_WORDS:
            continue
        elif n in MONTHS and w[:1].isupper():
            if f"month:{MONTHS[n]}" not in vocab:
                missing.append(w)
        elif n in WEEKDAYS and w[:1].isupper():
            if f"weekday:{WEEKDAYS[n]}" not in vocab:
                missing.append(w)
        elif n in QUALIFIERS or re.search(r"n['’]t$", w):
            q = "not" if re.search(r"n['’]t$", w) else n
            kin = next((k for k in KIN if q in k), {q})
            if not (kin & vocab or f"stem:{stem(q)}" in vocab):
                missing.append(w)
        elif (w[:1].isupper() and len(n) > 1 and n not in vocab and f"stem:{stem(n)}" not in vocab
              and not (ALIASES.get(n, set()) & vocab)):
            acronym = w.isupper() and len(w.replace(".", "")) > 1
            if not initial or acronym or not ({n, f"stem:{stem(n)}"} & common):
                missing.append(w)
    return list(dict.fromkeys(missing))


def lowercase_words(texts):
    found = {w for t in texts for w in re.findall(r"\b[a-z][a-z]+\b", t)}
    return frozenset(found | {f"stem:{stem(w)}" for w in found})


def lint(story):
    ledger = read_ledger(story)
    if ledger is None:
        print(f"FAIL no ledger at {ledger_path(story)}")
        return False
    _, texts = record_texts(story)
    common = lowercase_words(texts.values())
    shorts = [c for c in ledger.get("claims", []) if (c.get("short") or "").strip()]
    failed = 0
    for c in shorts:
        missing = short_drift(c["short"], c.get("says", ""), common)
        if missing:
            failed += 1
            print(f"SHORT {c.get('id')}: the short form states {', '.join(map(repr, missing))}, which says does not")
            print(f"    short: {c['short']}")
            print(f"    says:  {c.get('says', '')}")
    print(f"{len(shorts)} short forms, {failed} state more than their claim")
    return True


QUOTES = str.maketrans({"“": '"', "”": '"', "„": '"', "‘": "'", "’": "'", "‚": "'", "\u00a0": " "})


def folded(text):
    """The text case- and quote-folded with whitespace runs as one space, and each character's offset in the original."""
    out, where = [], []
    for i, ch in enumerate(text):
        if ch.isspace():
            if out and out[-1] == " ":
                continue
            ch = " "
        for c in ch.translate(QUOTES).lower():
            out.append(c)
            where.append(i)
    return "".join(out), where


ABBREVIATIONS = {"jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec", "mr", "mrs", "ms", "dr", "st", "sen", "rep", "gov", "gen", "lt", "sgt", "no", "vs", "inc", "co", "jr", "mont"}


def sentence_ends(t):
    """Offsets where sentences end, skipping abbreviations like Nov. and initials like U.S."""
    for m in re.finditer(r"[.!?][\"”’)]*(?=\s)|\n\s*\n", t):
        if t[m.start()] == ".":
            word = re.search(r"(\w+)$", t[:m.start()])
            if word and (word.group(1).lower() in ABBREVIATIONS or len(word.group(1)) == 1):
                continue
        yield m.end()


def find(story, text, only=None):
    """Passages in the story's admitted records for the text: exact ones (ignoring case, quote style and
    whitespace), else the record sentences sharing most of its words. Each passage is the saved text's own bytes."""
    _, texts = record_texts(story)
    texts = {rid: t for rid, t in texts.items() if not only or rid == only}
    needle = " ".join(text.translate(QUOTES).lower().split())
    exact = []
    for rid, t in texts.items():
        hay, where = folded(t)
        start = hay.find(needle) if needle else -1
        while start >= 0:
            exact.append({"record": rid, "passage": t[where[start]:where[start + len(needle) - 1] + 1],
                          "at": where[start], "match": "exact"})
            start = hay.find(needle, start + 1)
    if exact:
        return exact
    want = {w for w in re.findall(r"\w+", needle) if len(w) > 2}
    near = []
    for rid, t in texts.items():
        start = 0
        for end in [*sentence_ends(t), len(t)]:
            s = t[start:end]
            got = {w for w in re.findall(r"\w+", s.translate(QUOTES).lower())}
            score = len(want & got) / len(want) if want else 0
            if score >= 0.5 and s.strip():
                lead = len(s) - len(s.lstrip())
                near.append({"record": rid, "passage": s.strip(), "at": start + lead, "match": "near", "score": score})
            start = end
    near.sort(key=lambda p: -p["score"])
    return near[:5]


def show(story, found):
    _, texts = record_texts(story)
    for i, p in enumerate(found, 1):
        t, at, end = texts[p["record"]], p["at"], p["at"] + len(p["passage"])
        before = " ".join(t[max(0, at - 80):at].split())
        after = " ".join(t[end:end + 80].split())
        print(f"{i}. {p['record']} ({p['match']}): {p['passage']}")
        print(f"   …{before} [{' '.join(p['passage'].split())}] {after}…")


def json_end(text, i):
    """Index just past the JSON value starting at text[i]."""
    if text[i] in "[{":
        close, i = {"[": "]", "{": "}"}[text[i]], i + 1
        while True:
            while text[i] in " \t\r\n,:":
                i += 1
            if text[i] == close:
                return i + 1
            i = json_end(text, i)
    return json.JSONDecoder().raw_decode(text, i)[1]


def json_members(text, i):
    """(key or index, start, end) for each member of the JSON object or array at text[i]."""
    out, close, i, n = [], {"[": "]", "{": "}"}[text[i]], i + 1, 0
    while True:
        while text[i] in " \t\r\n,":
            i += 1
        if text[i] == close:
            return out
        key = n
        if close == "}":
            key, i = json.JSONDecoder().raw_decode(text, i)
            while text[i] in " \t\r\n:":
                i += 1
        end = json_end(text, i)
        out.append((key, i, end))
        i, n = end, n + 1


def append_to_array(text, start, value):
    """Insert a JSON value at the end of the array at text[start], keeping the file's own layout."""
    end = json_end(text, start) - 1
    items = json_members(text, start)
    body = json.dumps(value, ensure_ascii=False)
    if not items:
        return text[:end] + body + text[end:]
    last = items[-1][2]
    line_start = text.rfind("\n", 0, items[-1][1]) + 1
    indent = text[line_start:items[-1][1]]
    sep = ",\n" + indent if "\n" in text[start:end] and not indent.strip() else ", "
    return text[:last] + sep + body + text[last:]


def add(story, argv):
    import argparse
    ap = argparse.ArgumentParser(prog=f"claims.py add {story}", description="Find a passage in the story's admitted "
                                 "records and write it into the ledger as a claim's evidence, byte-exact.")
    ap.add_argument("--find", required=True, help="words to look for in the records")
    ap.add_argument("--record", help="search only this record")
    ap.add_argument("--pick", type=int, help="which listed passage to use, when more than one is found")
    ap.add_argument("--id", help="the claim to write; an existing claim gets the passage as more evidence")
    ap.add_argument("--says")
    ap.add_argument("--status", choices=sorted(STATUSES))
    ap.add_argument("--by")
    ap.add_argument("--scope")
    ap.add_argument("--short")
    ap.add_argument("--load", default="", help="comma-separated: " + ", ".join(sorted(LOADS)))
    o = ap.parse_args(argv)
    found = find(story, o.find, o.record)
    if not found:
        print(f'no passage in {o.record or "the admitted records"} holds "{o.find}" or most of its words')
        return False
    if found[0]["match"] == "near":
        print('no exact passage; the closest sentences:')
    show(story, found)
    if not o.id:
        return True
    if o.pick is None and len(found) > 1:
        print(f"{len(found)} passages; choose one with --pick N")
        return False
    if o.pick is not None and not 1 <= o.pick <= len(found):
        print(f"--pick must be 1 to {len(found)}")
        return False
    chosen = found[(o.pick or 1) - 1]
    evidence = {"record": chosen["record"], "passage": chosen["passage"]}
    path = ledger_path(story)
    before = path.read_text()
    ledger = json.loads(before)
    claims = next(s for k, s, _ in json_members(before, len(before) - len(before.lstrip())) if k == "claims")
    existing = {c.get("id"): i for i, c in enumerate(ledger["claims"])}
    if o.id in existing:
        if any(v is not None for v in (o.says, o.status, o.by, o.scope, o.short)) or o.load:
            print(f"claim {o.id} is already in the ledger; edit it there, or drop the other fields to add evidence")
            return False
        claim = ledger["claims"][existing[o.id]]
        if evidence in (claim.get("evidence") or []):
            print(f"claim {o.id} already cites that passage")
            return True
        member = json_members(before, claims)[existing[o.id]][1]
        ev = next((s for k, s, _ in json_members(before, member) if k == "evidence"), None)
        if ev is None:
            print(f"claim {o.id} has no evidence list to add to; edit it in the ledger")
            return False
        after = append_to_array(before, ev, evidence)
    else:
        if not (o.says and o.status):
            print("a new claim needs --says and --status")
            return False
        claim = {"id": o.id, "says": o.says}
        if o.short:
            claim["short"] = o.short
        claim["status"] = o.status
        for field in ("by", "scope"):
            if getattr(o, field):
                claim[field] = getattr(o, field)
        claim["load"] = [x for x in o.load.split(",") if x]
        claim["evidence"] = [evidence]
        after = append_to_array(before, claims, claim)
    old = set(problems(story)[0])
    path.write_text(after)
    new = [p for p in problems(story)[0] if p not in old]
    if new:
        path.write_text(before)
        for p in new:
            print("FAIL", p)
        print(f"{path}: unchanged")
        return False
    print(f'{path}: claim {o.id} cites {evidence["record"]}: "{evidence["passage"]}"')
    return True


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) in (2, 3) and a[0] == "arith" and (len(a) == 2 or a[2] == "--strict"):
        try:
            spec = importlib.util.spec_from_file_location("claim_arith", Path(__file__).with_name("arith.py"))
            if spec is None or spec.loader is None:
                raise ImportError("arith.py could not be loaded")
            arith = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(arith)
            mismatches = arith.report(read_ledger(a[1]), *record_texts(a[1]))
        except Exception as exc:  # noqa: BLE001 - any pre-check failure is reported, not raised
            error = " ".join(str(exc).splitlines())
            print(f"arith pre-check failed: {type(exc).__name__}: {error}", file=sys.stderr)
            sys.exit(1 if "--strict" in a else 0)
        sys.exit(1 if "--strict" in a and mismatches else 0)
    elif len(a) == 2 and a[0] == "check":
        sys.exit(0 if check(a[1]) else 1)
    elif len(a) == 4 and a[0] == "pack":
        pack(*a[1:])
    elif len(a) == 4 and a[0] == "hold":
        sys.exit(0 if hold(*a[1:]) else 2)
    elif len(a) == 4 and a[0] == "rule":
        rule(*a[1:])
    elif len(a) == 2 and a[0] == "blocks":
        for b in blocks(a[1]):
            print(json.dumps(b, ensure_ascii=False))
    elif len(a) == 2 and a[0] == "verify":
        sys.exit(0 if verify(a[1]) else 1)
    elif len(a) == 2 and a[0] == "lint":
        sys.exit(0 if lint(a[1]) else 1)
    elif len(a) >= 2 and a[0] == "add":
        sys.exit(0 if add(a[1], a[2:]) else 1)
    elif len(a) == 2 and a[0] == "migrate-bound":
        migrate_bound(a[1])
    else:
        sys.exit(USAGE)
