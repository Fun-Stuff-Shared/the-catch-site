import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { claimEvidence } from "../src/lib/claims.mjs";

const claimsPy = resolve("skills/catch-record/scripts/claims.py");
const story = "floods--2026-12-17-tents-flood";
const built = "dist/events/floods/2026-12-17-tents-flood/index.html";
const rain = { id: "rain", says: "It rained 40 mm.", status: "fact", load: [], evidence: [{ record: "met", passage: "40 mm fell" }] };
const dam = { id: "dam", says: "The dam opened at 4 a.m.", status: "fact", load: [], evidence: [{ record: "met", passage: "gates opened at 4 a.m." }] };
const tents = { id: "tents", says: "The water took 300 tents.", status: "fact", load: [], evidence: [{ record: "met", passage: "300 tents lost" }] };
const finding = { id: "rain-does-not-fit", says: "The rain does not explain the flood.", status: "finding", load: ["spine"], rests_on: ["rain", "dam"] };

function site(t, claims) {
  const dir = mkdtempSync(join(tmpdir(), "claims-hold-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const d of ["checks/claims", "checks/manifests", "checks/reads", "records", join(built, "..")]) mkdirSync(join(dir, d), { recursive: true });
  writeFileSync(join(dir, "records/met.txt"), "40 mm fell overnight. The gates opened at 4 a.m. By dawn, 300 tents lost.");
  writeFileSync(join(dir, `checks/manifests/${story}.json`), JSON.stringify({ records: [{ id: "met", text_path: "records/met.txt" }] }));
  const s = {
    dir,
    run: (...args) => { const r = spawnSync("python3", ["-I", claimsPy, ...args], { cwd: dir, encoding: "utf8" }); return { status: r.status, out: r.stdout + r.stderr }; },
    ledger: (next) => writeFileSync(join(dir, `checks/claims/${story}.json`), JSON.stringify({ story, claims: next })),
    reads: (name) => { const p = join(dir, `checks/reads/${story}-${name}.json`); return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null; },
    packed: () => readFileSync(join(dir, "pack.md"), "utf8"),
    pack: () => s.run("pack", story, "pack.md", "records.md"),
    answer: (text) => { writeFileSync(join(dir, "answer.md"), text); return s.run("hold", story, "pack.md", "answer.md"); },
    round: (...refused) => {
      s.pack();
      const sent = [...s.packed().matchAll(/^(C\d+)\. \[([^\]]+)\]/gm)];
      const [kept, lost] = [false, true].map((no) => sent.filter((m) => refused.includes(m[2]) === no).map((m) => m[1]).join(", ") || "none");
      return s.answer(`HELD: ${kept}\nNOT HELD: ${lost}\nCLAIMS ${lost === "none" ? "HOLD" : "DO NOT HOLD"}\n`);
    },
    page: (body) => writeFileSync(join(dir, built), `<main id="story-root">${body}</main>`),
  };
  s.ledger(claims);
  return s;
}

test("claims the answer does not refuse are held on either verdict, and only the refused one is sent again", (t) => {
  const s = site(t, [rain, dam, tents]);
  assert.match(s.pack().out, /3 claims; records\.md: 1 records; effort high/);
  assert.match(s.round("dam").out, /2 of 3 claims held\n {2}not held: dam$/m);
  assert.deepEqual(Object.keys(s.reads("claims-held")), ["rain", "tents"]);
  assert.match(s.pack().out, /1 claims; .*effort medium/);
  assert.match(s.packed(), /^C1\. \[dam\]/m);
  s.ledger([rain, dam, tents, { ...tents, id: "tents-2" }]);
  assert.match(s.pack().out, /2 claims; .*effort high/, "a claim never checked before is read at high effort");
});

test("an answer that does not account for every claim records nothing", (t) => {
  const s = site(t, [rain, dam, tents]);
  s.pack();
  for (const text of [
    "HELD: C1, C2\nNOT HELD: none\nCLAIMS HOLD",
    "CHECKED: 3 claims\nHELD: C1, C3\nNOT HELD: none\nCLAIMS HOLD",
    "NOT HELD: none\nCHECKED: 3 claims\nCLAIMS HOLD",
    "HELD: C1, C2\nNOT HELD: C3\nCLAIMS HOLD",
    "HELD: C1, C2, C3\nNOT HELD: none\nCLAIMS DO NOT HOLD",
    "HELD: C1, C2, C3\nNOT HELD: C3\nCLAIMS DO NOT HOLD",
    "HELD: C1, C2, C3\nNOT HELD: C4\nCLAIMS DO NOT HOLD",
    "HELD: C1-C3\nNOT HELD: none\nCLAIMS HOLD",
    "HELD: C1, C2\nNOT HELD: the tents claim\nCLAIMS DO NOT HOLD",
    "",
  ]) assert.equal(s.answer(text).status, 2, text);
  assert.equal(s.reads("claims-held"), null);
});

test("a claim with a finding written on it is not held even when the HELD line names it", (t) => {
  const s = site(t, [rain, dam, tents]);
  s.pack();
  s.answer("**C1 — [rain]**\n\n- The record gives 40 mm for one gauge.\n\n- **C2 —** \"4 a.m.\" is wrong\n\n**HELD: C2, C3**\n`NOT HELD: C1`  \n**CLAIMS DO NOT HOLD**\n");
  assert.deepEqual(Object.keys(s.reads("claims-held")), ["tents"]);
});

test("a claim that failed twice waits for the lead, whose ruling holds it and is printed at verify", (t) => {
  const s = site(t, [rain, dam]);
  s.round("dam");
  assert.match(s.round("dam").out, /dam; it has failed twice, so the lead rules on it/);
  const third = s.pack();
  assert.match(third.out, /0 claims/);
  assert.match(third.out, /claim dam not sent: failed 2 rounds/);
  s.page('<p>It opened.<sup><a data-passage="gates opened at 4 a.m." data-claim="dam">1</a></sup></p>');
  assert.match(s.run("verify", story).out, /FAIL claim dam is cited on the page but has not held/);
  assert.notEqual(s.run("rule", story, "dam", "no").status, 0);
  assert.notEqual(s.run("rule", story, "rain", "the record says so plainly").status, 0, "a claim with no finding needs no ruling");
  assert.equal(s.run("rule", story, "dam", "Four in the morning is before dawn in December.").status, 0);
  const out = s.run("verify", story).out;
  assert.match(out, /ruled by the lead \(claims\): "The dam opened at 4 a\.m\."/);
  assert.doesNotMatch(out, /FAIL claim dam/);
  s.ledger([rain, { ...dam, says: "The dam opened at 4 a.m. without warning." }]);
  assert.doesNotMatch(s.run("verify", story).out, /ruled by the lead/, "a ruling covers the claim as it read");
  assert.match(s.pack().out, /1 claims/);
});

test("a finding rests on claims in the ledger and cites nothing itself", (t) => {
  const s = site(t, [rain, dam, finding]);
  assert.equal(s.run("check", story).status, 0, s.run("check", story).out);
  const bad = (claim) => { s.ledger([rain, dam, finding, claim]); return s.run("check", story).out; };
  assert.match(bad({ ...finding, id: "x", rests_on: [] }), /names the claims it rests on/);
  assert.match(bad({ ...finding, id: "x", rests_on: ["nope"] }), /rests on nope, which is not in the ledger/);
  assert.match(bad({ ...finding, id: "x", rests_on: [finding.id] }), /itself a finding/);
  assert.match(bad({ ...finding, id: "x", evidence: rain.evidence }), /the Catch's own/);
  assert.match(bad({ ...rain, id: "x", rests_on: ["dam"] }), /only a finding rests on other claims/);
});

test("a finding is sent with the claims under it and holds only when they do", (t) => {
  const s = site(t, [rain, dam, finding]);
  s.pack();
  assert.match(s.packed(), /C3\. \[rain-does-not-fit\][^]*status: finding;[^]*checked strictly[^]*rests on C1: \[rain\] It rained 40 mm\.[^]*evidence: RECORD met: 40 mm fell/);
  assert.match(s.round("dam").out, /not held: rain-does-not-fit; it rests on dam/);
  assert.deepEqual(Object.keys(s.reads("claims-held")), ["rain"]);
  assert.equal(s.reads("claims-failed")[finding.id], undefined, "a finding is not failed for a claim under it");
  s.round();
  assert.deepEqual(Object.keys(s.reads("claims-held")), ["dam", "rain", "rain-does-not-fit"]);
  s.ledger([rain, { ...dam, says: "The dam opened at 5 a.m." }, finding]);
  assert.match(s.pack().out, /2 claims/, "a finding is checked again when a claim under it changes");
});

test("verify requires the claims under a cited finding, and claims only Just the facts lists, to hold", (t) => {
  const s = site(t, [rain, dam, tents, finding]);
  s.page('<p>It does not fit.<sup><a data-passage="40 mm fell" data-claim="rain-does-not-fit">1</a></sup></p>'
    + '<ul data-layer="claims" data-facts><li>Tents.<sup><a data-passage="300 tents lost" data-claim="tents">1</a></sup></li></ul>');
  const out = s.run("verify", story).out;
  for (const id of ["rain-does-not-fit", "rain", "dam", "tents"]) assert.match(out, new RegExp(`FAIL claim ${id} is cited`));
  s.round();
  assert.doesNotMatch(s.run("verify", story).out, /FAIL claim/);
});

test("the lead's ruling binds a block bind refused, until the block changes", (t) => {
  const s = site(t, [rain]);
  s.round();
  s.page('<p>It rained hard.<sup><a data-passage="40 mm fell" data-claim="rain">1</a></sup></p>');
  const [block] = s.run("blocks", story).out.trim().split("\n").map((l) => JSON.parse(l));
  writeFileSync(join(s.dir, `checks/reads/${story}-findings.json`), JSON.stringify({ [block.hash]: { text: block.text, claims: ["rain"], round: "1", findings: [{ claim: null, kind: "beyond", problem: "No claim says hard." }] } }));
  assert.equal(s.run("verify", story).status, 1);
  assert.notEqual(s.run("rule", story, "0000", "Forty millimetres in a night is hard rain.").status, 0);
  s.run("rule", story, block.hash, "Forty millimetres in a night is hard rain.");
  const ok = s.run("verify", story);
  assert.equal(ok.status, 0, ok.out);
  assert.match(ok.out, /ruled by the lead \(bind\): "It rained hard\."/);
  s.page('<p>It rained very hard.<sup><a data-passage="40 mm fell" data-claim="rain">1</a></sup></p>');
  assert.equal(s.run("verify", story).status, 1);
});

test("a finding's citations are its claims' passages, each naming the finding and every claim it backs", () => {
  const twin = { ...tents, id: "twin", evidence: rain.evidence };
  assert.deepEqual(claimEvidence([rain, dam, twin], { ...finding, rests_on: ["rain", "dam", "twin"] }), [
    { ...rain.evidence[0], claims: [finding.id, "rain", "twin"] },
    { ...dam.evidence[0], claims: [finding.id, "dam"] },
  ]);
  assert.throws(() => claimEvidence([rain], finding), /claim_unknown:rain-does-not-fit:dam/);
});

test("a claim that failed twice is checked again once its words change, and only the words that failed can be ruled on", (t) => {
  const s = site(t, [rain, dam]);
  s.round("dam");
  s.round("dam");
  const early = { ...dam, says: "The dam opened before dawn." };
  s.ledger([rain, early]);
  const changed = s.run("rule", story, "dam", "Four in the morning is before dawn in December.");
  assert.notEqual(changed.status, 0);
  assert.match(changed.out, /dam has changed since the claim check refused it/);
  assert.match(s.pack().out, /1 claims/);
  assert.match(s.packed(), /The dam opened before dawn\./);
  assert.match(s.round("dam").out, /it has failed twice/);
  assert.match(s.pack().out, /claim dam not sent: failed 3 rounds/);
  assert.equal(s.run("rule", story, "dam", "Four in the morning is before dawn in December.").status, 0);
});
