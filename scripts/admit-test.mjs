import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const admitPy = resolve("skills/catch-record/scripts/admit.py");
const text = "Senate roll call\n\nThe Senate agreed to the motion on Tuesday. Party totals: Yeas 51 Nays 49.\n";
const markdown = `# Senate roll call

The Senate agreed to the motion on Tuesday.

| Party totals: | Yeas 51 | Nays 49. |
| --- | --- | --- |

| Senator | State | Vote |
| --- | --- | --- |
| Collins | ME | Nay |
| Kaine | VA | Yea |
`;

function admit(t, receipt, spec, page = { text, markdown }) {
  const dir = mkdtempSync(join(tmpdir(), "admit-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const d of ["runs/r1", "scripts", "checks/manifests"]) mkdirSync(join(dir, d), { recursive: true });
  writeFileSync(join(dir, "scripts/sources-r2.mjs"), "");
  writeFileSync(join(dir, "runs/r1/a.html"), "<html></html>");
  writeFileSync(join(dir, "runs/r1/a.txt"), page.text);
  writeFileSync(join(dir, "runs/r1/a.md"), page.markdown);
  writeFileSync(join(dir, "runs/r1/article_receipts.jsonl"), JSON.stringify({ item_url: "https://senate.example/vote", raw_path: "a.html", text_path: "a.txt", ...receipt }) + "\n");
  writeFileSync(join(dir, "specs.json"), JSON.stringify([{
    id: "roll-call", run: "r1", url: "https://senate.example/vote", title: "Roll call", publisher: "Senate", date: "2026-11-03",
    quote: "The Senate agreed to the motion on Tuesday.", about: "the vote", group: "primary", label: "Roll call", meta: " · 2026", usage: "the vote", ...spec,
  }]));
  const r = spawnSync("python3", ["-I", admitPy, "admit", "senate--2026-11-03-vote", "specs.json"], { cwd: dir, encoding: "utf8", env: { ...process.env, CAPTURE_RUNS: join(dir, "runs") } });
  return { status: r.status, out: r.stdout + r.stderr, saved: () => readFileSync(join(dir, "data/sources/senate/roll-call.txt"), "utf8") };
}

test("a captured page's saved text gains the tables its article text left out, and passages match them", (t) => {
  const r = admit(t, { md_path: "a.md" }, { passages: ["| Collins | ME | Nay |"] });
  assert.equal(r.status, 0, r.out);
  assert.equal(r.saved(), `${text.trimEnd()}\n\n| Senator | State | Vote |\n| Collins | ME | Nay |\n| Kaine | VA | Yea |\n`);
});

test("a page with no markdown copy keeps its article text as captured", (t) => {
  const r = admit(t, { md_path: null }, {});
  assert.equal(r.status, 0, r.out);
  assert.equal(r.saved(), text);
});

test("a table row counts as saved only when its numbers read the same, sign, decimals and percent included", (t) => {
  const body = "The Senate agreed to the motion on Tuesday. Change 51. Rate 4.1 percent. Loss (51). Share 7%. Range 10-51.";
  for (const [row, kept] of [["| Change | -51 |", true], ["| Change | −51 |", true], ["| Rate | 41 percent |", true], ["| Share | 7 |", true],
    ["| Loss | 51 |", true], ["| Change | $51 |", true], ["| Change | 51 |", false], ["| **Rate** | 4.1 percent. |", false], ["| Share | 7% |", false], ["| Loss | (51) |", false]]) {
    const r = admit(t, { md_path: "a.md" }, {}, { text: `${body}\n`, markdown: `# Page\n\n${row}\n` });
    assert.equal(r.status, 0, r.out);
    assert.equal(r.saved(), kept ? `${body}\n\n${row}\n` : `${body}\n`, row);
  }
});
