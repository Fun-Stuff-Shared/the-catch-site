import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = new URL("../skills/catch-story/scripts/editor_read.py", import.meta.url).pathname;
const story = "guns--2026-12-02-court-hears-case";
const run = (cwd, ...args) => spawnSync("python3", ["-I", script, ...args], { cwd, encoding: "utf8" });
const py = (cwd, code) => spawnSync("python3", ["-c", `import sys; sys.path.insert(0, ${JSON.stringify(script.replace(/\/[^/]+$/, ""))}); sys.argv=['x']; import editor_read as e\n${code}`], { cwd, encoding: "utf8" });

function site(body) {
  const root = mkdtempSync(join(tmpdir(), "editor-read-"));
  mkdirSync(join(root, "src/pages/events/guns"), { recursive: true });
  mkdirSync(join(root, "dist/events/guns/2026-12-02-court-hears-case"), { recursive: true });
  mkdirSync(join(root, "checks/reads"), { recursive: true });
  mkdirSync(join(root, "checks/manifests"), { recursive: true });
  writeFileSync(join(root, "src/pages/events/guns/2026-12-02-court-hears-case.astro"), "page");
  build(root, body);
  return root;
}
function build(root, body) {
  const html = join(root, "dist/events/guns/2026-12-02-court-hears-case/index.html");
  const main = `<main><h2>What happened</h2>${body}`;
  writeFileSync(html, `<html><body>${main}</main></body></html>`);
  mkdirSync(join(root, ".story-build"), { recursive: true });
  writeFileSync(join(root, `.story-build/${story}.inputs.json`), JSON.stringify({ inputs: {}, page: createHash("sha256").update(main).digest("hex") }));
}
function read(root, findings) {
  const out = py(root, `p = e.story_text("dist/events/guns/2026-12-02-court-hears-case/index.html"); print(e.digest(p)); open("checks/reads/${story}-editor-r1.txt", "w").write(p)`);
  const hash = out.stdout.trim();
  const blocks = findings.map(([kind, quote, disp], i) => `### E${i + 1} (question 2, ${kind}, impact 4)\n\nA problem.\n\n> ${quote}\n\nDisposition: ${disp}\n`).join("\n");
  writeFileSync(join(root, `checks/reads/${story}-editor-r1.json`), JSON.stringify(findings.map(([kind, quote], i) => ({ id: `E${i + 1}`, kind, quote }))));
  writeFileSync(join(root, `checks/reads/${story}-editor-r1.md`), `# Editor read, round 1: ${story}\n\n- must fix: ${findings.length}\n- page: ${hash}\n- lead: ${hash}\n- read: now\n\n## Answers\n\n## Must fix\n\nIntro.\n\n${blocks}\n## Notes\n\n- N1 (question 1, impact 2): a side detail ("The court heard the case")\n`);
}

test("publish check: no read, open findings, unchanged fixed sentence and bare declines all fail", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  assert.match(run(root, "check", story).stderr, /no editor read/);
  read(root, [["sentence", "The court heard the case", "open"], ["gap", "heard the case", "declined: no"]]);
  const r = run(root, "check", story);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /E1 is open/);
  assert.match(r.stderr, /E2 is declined without a reason/);
  read(root, [["sentence", "The court heard the case", "fixed"]]);
  assert.match(run(root, "check", story).stderr, /E1 is marked fixed but the page still reads/);
  read(root, [["sentence", "", "fixed"]]);
  assert.match(run(root, "check", story).stderr, /E1 is a sentence finding with no quote/);
});

test("publish check passes when every finding is marked and the read covers the page; prints declines", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  read(root, [["sentence", "an old sentence that was cut", "fixed"], ["gap", "heard the case", "declined: the lean is in the next section"]]);
  const r = run(root, "check", story);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /E2 declined: the lean is in the next section/);
});

test("a page changed after the read fails until it is closed, and close records the change", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  read(root, [["gap", "heard the case", "fixed"]]);
  build(root, "<p>The court heard the case on Tuesday morning, and three justices pressed the state.</p>");
  assert.match(run(root, "check", story).stderr, /changed after editor read r1/);
  const closed = run(root, "close", story);
  assert.equal(closed.status, 0, closed.stderr);
  const md = readFileSync(join(root, `checks/reads/${story}-editor-r1.md`), "utf8");
  assert.match(md, /^- closed: sha256:/m);
  assert.match(md, /\+The court heard the case on Tuesday morning, and three justices pressed the state\./);
  assert.match(run(root, "check", story).stderr, /the lead has not read the page as it reads now/);
  assert.equal(run(root, "lead", story, ...retell).status, 0);
  assert.equal(run(root, "check", story).status, 0);
});

const retell = ["The justices took up the gun case this week.", "A state wants its ban to stand.", "No ruling has come out so far."];

test("the lead's read is three sentences of its own, only on a closed page, and is replaced by the next one", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  const path = join(root, `checks/reads/${story}-editor-r1.md`);
  read(root, [["gap", "heard the case", "declined: the next section covers it"]]);
  assert.match(run(root, "lead", story, "read it").stderr, /three sentences/);
  assert.match(run(root, "lead", story, "The court heard the case on Tuesday morning.", ...retell.slice(1)).stderr, /copied from the page/);
  assert.equal(run(root, "lead", story, ...retell).status, 0);
  assert.equal(run(root, "lead", story, "The justices heard the gun case on Tuesday.", ...retell.slice(1)).status, 0);
  const md = readFileSync(path, "utf8");
  assert.equal((md.match(/^- lead: /gm) ?? []).length, 1);
  assert.equal((md.match(/^## Lead's retell$/gm) ?? []).length, 1);
  assert.match(md, /1\. The justices heard the gun case on Tuesday\.\n/);
  assert.equal(run(root, "check", story).status, 0);
  build(root, "<p>The court heard the case on Tuesday morning, briefly.</p>");
  assert.match(run(root, "lead", story, ...retell).stderr, /editor_read\.py close/);
});

test("the top is the headline, the dek and the first section, and nothing after it", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p><h2>The Catch</h2><p>The ban is older.</p>");
  const out = py(root, `print(e.top_text("dist/events/guns/2026-12-02-court-hears-case/index.html"))`);
  assert.equal(out.stdout.trim(), "What happened\nThe court heard the case on Tuesday morning.");
});

test("close refuses while a finding is open; a third round is refused", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  read(root, [["gap", "heard the case", "open"]]);
  assert.match(run(root, "close", story).stderr, /E1 is open/);
  assert.match(run(root, "run", story, "3").stderr, /at most 2 rounds/);
});

test("an answer without a quote from the page is rejected", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  const out = py(root, `page = "The court heard the case on Tuesday morning."
ok = {"answers": [{"q": 1, "answer": "fine", "quotes": ["court heard the case on Tuesday"]}, {"q": 2, "answer": "gap", "findings": [{"kind": "gap", "tier": "must", "impact": 5, "quote": "", "problem": "no lean"}]}]}
bad = {"answers": [{"q": 1, "answer": "fine", "quotes": ["The"]}, {"q": 2, "answer": "x", "quotes": ["words not on the page at all"], "findings": [{"kind": "sentence", "tier": "must", "impact": 3, "quote": "", "problem": "p"}, {"kind": "gap", "tier": "maybe", "impact": 3, "problem": "p"}]}]}
print(e.problems(ok, page, 2)); print(e.problems(bad, page, 2))`);
  const [ok, bad] = out.stdout.trim().split("\n");
  assert.equal(ok, "[]");
  assert.match(bad, /question 1: an answer with no finding must quote the page/);
  assert.match(bad, /question 2: quote not on the page/);
  assert.match(bad, /question 2: a sentence finding must quote the page word for word: ''/);
  assert.match(bad, /question 2: each finding needs tier must or note and impact 1 to 5/);
});

test("must-fix findings are ranked by impact and capped; the rest are notes that publish does not wait on", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  const out = py(root, `import json
page = e.story_text("dist/events/guns/2026-12-02-court-hears-case/index.html")
fs = [{"kind": "gap", "tier": "must", "impact": 3 + (i % 3), "quote": "", "problem": f"must {i}"} for i in range(15)]
fs.append({"kind": "gap", "tier": "note", "impact": 1, "quote": "", "problem": "a side point"})
reply = {"retell": [], "about": "", "answers": [{"q": 1, "answer": "a", "quotes": [], "findings": fs}]}
md, counts, _ = e.render("${story}", 1, reply, ["Q one."], page, {"story_type": "court"})
print(json.dumps({"counts": counts, "md": md}))`);
  const { counts, md } = JSON.parse(out.stdout);
  assert.deepEqual(counts, [12, 4]);
  const must = md.split("## Must fix")[1].split("## Notes")[0];
  assert.equal((must.match(/^Disposition: open$/gm) ?? []).length, 12);
  assert.equal((md.match(/over the must-fix limit/g) ?? []).length, 3);
  assert.doesNotMatch(md, /impact [45], over the must-fix limit/);
  assert.match(md, /- N\d+ \(question 1, impact 3, over the must-fix limit\): must/);
  assert.match(md, /- N4 \(question 1, impact 1\): a side point/);
});

test("hand edits to the read cannot hide or change a must-fix finding", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  const path = join(root, `checks/reads/${story}-editor-r1.md`);
  read(root, [["gap", "heard the case", "open"], ["sentence", "The court heard the case", "fixed"]]);
  writeFileSync(path, readFileSync(path, "utf8").replace("### E1 (", "### E1: (").replace("question 2, sentence", "question 2, sentence, a gap in context"));
  const edited = run(root, "check", story).stderr;
  assert.match(edited, /E1 is open/);
  assert.match(edited, /E2 is marked fixed but the page still reads/);
  read(root, [["gap", "heard the case", "open"], ["gap", "heard the case", "fixed"]]);
  writeFileSync(path, readFileSync(path, "utf8").replace(/### E1 [\s\S]*?Disposition: open\n/, "").replace("- N1 (", "Disposition: fixed\n- N1 ("));
  assert.match(run(root, "check", story).stderr, /wrote 2 must-fix finding\(s\) but its Must fix list has 1 Disposition line/);
  read(root, [["gap", "heard the case", "fixed"]]);
  writeFileSync(path, readFileSync(path, "utf8").replace("- N1 (", "Disposition: open\n- N1 ("));
  assert.equal(run(root, "check", story).status, 0);
  writeFileSync(path, readFileSync(path, "utf8").replace("## Must fix", "## Fix"));
  assert.match(run(root, "check", story).stderr, /has no section, or lost its Notes heading/);
  read(root, [["gap", "heard the case", "open"]]);
  writeFileSync(path, readFileSync(path, "utf8").replace(/### E1 [\s\S]*?Disposition: open\n/, "").replace("## Notes\n", "").replace("- N1 (", "Disposition: fixed\n- N1 ("));
  assert.match(run(root, "check", story).stderr, /lost its Notes heading/);
});

test("impact must be a whole number from 1 to 5, and equal-impact findings keep the order they came in", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p>");
  const out = py(root, `import json
page = e.story_text("dist/events/guns/2026-12-02-court-hears-case/index.html")
bad = [{"answers": [{"q": 1, "answer": "a", "findings": [{"kind": "gap", "tier": "must", "impact": v, "problem": "p"}]}]} for v in (True, 2.0, 6)]
print(json.dumps([bool(e.problems(b, page, 1)) for b in bad]))
fs = [{"kind": "gap", "tier": "must", "impact": 2, "problem": f"must {i}"} for i in range(13)]
fs.insert(5, {"kind": "gap", "tier": "note", "impact": 2, "problem": "early note"})
reply = {"retell": [], "about": "", "answers": [{"q": 1, "answer": "a", "quotes": [], "findings": fs}]}
md, counts, _ = e.render("${story}", 1, reply, ["Q one."], page, {"story_type": "court"})
print(json.dumps(md))`);
  const [flags, md] = out.stdout.trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(flags, [true, true, true]);
  assert.match(md, /- N1 \(question 1, impact 2\): early note\n- N2 \(question 1, impact 2, over the must-fix limit\): must 12/);
  assert.match(md, /^- must fix: 12$/m);
});

test("the top and the whole page are read in one session, the top first and without tools, and a retry stays in it", () => {
  const root = site("<p>The court heard the case on Tuesday morning.</p><h2>The Catch</h2><p>The ban is older than the case.</p>");
  writeFileSync(join(root, `checks/manifests/${story}.json`), JSON.stringify({ story_type: "other", records: [] }));
  const out = py(root, `import json, types
calls = []
def run(cmd, input=None, **kw):
    if e.CLAUDE != cmd[0]:
        return real(cmd, input=input, **kw)
    calls.append({"args": cmd[1:], "prompt": input})
    if "--session-id" in cmd:
        reply = {} if len(calls) == 1 else {"event": "A hearing.", "retell": ["a", "b", "c"], "stuck": []}
    else:
        quotes = [] if len(calls) == 3 else ["court heard the case on Tuesday"]
        reply = {"retell": [], "about": "", "answers": [{"q": n, "answer": "a", "quotes": quotes} for n in range(1, 60)]}
    return types.SimpleNamespace(stdout=json.dumps(reply), stderr="", returncode=0)
real, e.subprocess.run = e.subprocess.run, run
e.run("${story}", 1)
print(json.dumps(calls))`);
  assert.equal(out.status, 0, out.stderr);
  const calls = JSON.parse(out.stdout.trim().split("\n").at(-1));
  const after = (call, flag) => call.args[call.args.indexOf(flag) + 1];
  assert.equal(calls.length, 4);
  const [failed, top, full, retry] = calls;
  for (const call of [failed, top]) {
    assert.doesNotMatch(call.prompt, /The ban is older/);
    assert.equal(after(call, "--tools"), "");
  }
  assert.notEqual(after(failed, "--session-id"), after(top, "--session-id"));
  for (const call of [full, retry]) assert.equal(after(call, "--resume"), after(top, "--session-id"));
  assert.match(full.prompt, /The ban is older/);
  assert.match(retry.prompt, /That answer was rejected for:/);
});
