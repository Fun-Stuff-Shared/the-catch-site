import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = new URL("../skills/catch-story/scripts/editor_read.py", import.meta.url).pathname;
const story = "guns--2026-12-02-court-hears-case";
const run = (cwd, ...args) => spawnSync("python3", [script, ...args], { cwd, encoding: "utf8" });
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
  writeFileSync(html, `<html><body><main><h2>What happened</h2>${body}</main></body></html>`);
  const later = new Date(Date.now() + 5000);
  utimesSync(html, later, later);
}
function read(root, findings) {
  const out = py(root, `p = e.story_text("dist/events/guns/2026-12-02-court-hears-case/index.html"); print(e.digest(p)); open("checks/reads/${story}-editor-r1.txt", "w").write(p)`);
  const hash = out.stdout.trim();
  const blocks = findings.map(([kind, quote, disp], i) => `### E${i + 1} (question 2, ${kind})\n\nA problem.\n\n> ${quote}\n\nDisposition: ${disp}\n`).join("\n");
  writeFileSync(join(root, `checks/reads/${story}-editor-r1.md`), `# Editor read, round 1: ${story}\n\n- page: ${hash}\n- read: now\n\n## Answers\n\n## Findings\n\nIntro.\n\n${blocks}`);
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
  assert.equal(run(root, "check", story).status, 0);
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
ok = {"answers": [{"q": 1, "answer": "fine", "quotes": ["court heard the case on Tuesday"]}, {"q": 2, "answer": "gap", "findings": [{"kind": "gap", "quote": "", "problem": "no lean"}]}]}
bad = {"answers": [{"q": 1, "answer": "fine", "quotes": ["The"]}, {"q": 2, "answer": "x", "quotes": ["words not on the page at all"], "findings": [{"kind": "sentence", "quote": "", "problem": "p"}]}]}
print(e.problems(ok, page, 2)); print(e.problems(bad, page, 2))`);
  const [ok, bad] = out.stdout.trim().split("\n");
  assert.equal(ok, "[]");
  assert.match(bad, /question 1: an answer with no finding must quote the page/);
  assert.match(bad, /question 2: quote not on the page/);
  assert.match(bad, /question 2: a sentence finding must quote the page word for word: ''/);
});
