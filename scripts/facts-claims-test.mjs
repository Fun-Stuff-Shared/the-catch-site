import test from "node:test";
import assert from "node:assert/strict";
import { claims, factsClaims } from "./facts-claims.mjs";

const cite = (n, passage = "x") => `<sup class="src-ref"><a href="#src-${n}" data-record-href="/records/r${n}/" data-passage="${passage}">${n}</a></sup>`;

test("a claim ends at punctuation followed by its citation, so abbreviations need no guessing", () => {
  const html = `Jackson's order set any response for 4 p.m. Eastern on September 9.${cite(1)} The vote ended at 3 a.m.${cite(2)} Earlier, the U.S. Senate had adjourned.${cite(3)}`;
  assert.deepEqual(claims(html), [
    `Jackson's order set any response for 4 p.m. Eastern on September 9.${cite(1)}`,
    `The vote ended at 3 a.m.${cite(2)}`,
    `Earlier, the U.S. Senate had adjourned.${cite(3)}`,
  ]);
});

test("uncited sentences stay with the cited one after them, and text after the last citation is no claim", () => {
  const html = `The barrels are not new. They are what is left of March's pledge.${cite(1)} That matters for prices.`;
  assert.deepEqual(claims(html), [`The barrels are not new. They are what is left of March's pledge.${cite(1)}`]);
});

test("punctuation inside a citation's passage, inside markup, or before a mid-sentence citation never ends a claim", () => {
  const html = `Trump said it rose${cite(1, "rose. It")} and fell.${cite(2)} Then <em>it. Ended</em> here.${cite(3)} She said "no."${cite(4)}${cite(5)}`;
  assert.deepEqual(claims(html), [
    `Trump said it rose${cite(1, "rose. It")} and fell.${cite(2)}`,
    `Then <em>it. Ended</em> here.${cite(3)}`,
    `She said "no."${cite(4)}${cite(5)}`,
  ]);
});

test("claims go in a list after their paragraph", () => {
  const page = `<main id="story-root"><p data-layer="narrative">The vote was 12 to 0.${cite(1)} That matters.</p></main>`;
  const out = factsClaims(page);
  assert.match(out, /<\/p><ul class="claim-list" data-layer="claims"><li>The vote was 12 to 0\.<sup/);
  assert.doesNotMatch(out.split("claim-list")[1], /That matters/);
});

test("a run of citations marked by merge-cites stays with its claim", () => {
  const more = (n) => cite(n).replace('<sup class="src-ref">', '<sup class="src-ref src-ref-more">');
  assert.deepEqual(claims(`One.${cite(1)}${more(2)} Two.${cite(3)}`), [`One.${cite(1)}${more(2)}`, `Two.${cite(3)}`]);
});

test("on a ledger page Just the facts lists each cited claim in the ledger's words, once", () => {
  const claimed = (n, c, more = false) => cite(n).replace(' data-passage', ` data-claim="${c}" data-passage`)
    .replace('<sup class="src-ref">', more ? '<sup class="src-ref src-ref-more">' : '<sup class="src-ref">');
  const says = { fr: "France signalled it could add 2 million barrels & no more.", de: "Germany added none." };
  const page = `<main id="story-root"><p data-layer="narrative">Only France offered more, maybe.${claimed(1, "fr")}${claimed(2, "fr", true)} Germany did not.${claimed(3, "de")} Again France.${claimed(1, "fr")}</p></main>`;
  const list = factsClaims(page, (id) => says[id]).split('data-layer="claims">')[1];
  assert.match(list, /^<li>France signalled it could add 2 million barrels &amp; no more\.<sup class="src-ref"><a href="#src-1"[^]*?<sup class="src-ref src-ref-more"><a href="#src-2"/);
  assert.equal((list.match(/<li>/g) || []).length, 2);
  assert.doesNotMatch(list, /maybe/);
});

test("a citation merged across claims lists each of its claims", () => {
  const sup = cite(1).replace(' data-passage', ' data-claim="a b" data-passage');
  const says = { a: "The suit was filed.", b: "It names the state." };
  const page = `<main id="story-root"><p data-layer="narrative">The suit names the state.${sup}</p></main>`;
  const list = factsClaims(page, (id) => says[id]).split('data-layer="claims">')[1];
  assert.equal((list.match(/<li>/g) || []).length, 2);
  assert.match(list, /^<li>The suit was filed\.<sup[^]*<li>It names the state\.<sup/);
});

test("a claim cited again later is listed once per page; an explanation list keeps its own", () => {
  const sup = (c) => cite(1).replace(' data-passage', ` data-claim="${c}" data-passage`);
  const says = { a: "The rule took effect.", b: "Comments close in January." };
  const p = (body) => `<p data-layer="narrative">${body}</p>`;
  const page = `<main id="story-root"><h2>One</h2>${p(`It began.${sup("a")}`)}${p(`It began, again.${sup("a")} Comments.${sup("b")}`)}`
    + `<h2>Two</h2>${p(`It began.${sup("a")}`)}<details class="xl-item supported"><p class="xl-label">For</p>${p(`Began.${sup("a")}`)}<p class="xl-label">Verdict</p>${p(`Began.${sup("a")}`)}</details></main>`;
  const out = factsClaims(page, (id) => says[id]);
  assert.equal((out.match(/<li>The rule took effect\./g) || []).length, 3);
  assert.equal((out.split("<h2>Two</h2>")[0].match(/<li>The rule took effect\./g) || []).length, 1);
  assert.equal((out.match(/<li>Comments close in January\./g) || []).length, 1);
});

test("a facts-only list is kept, and its claims are not listed again under the story", () => {
  const sup = (c) => cite(1).replace(' data-passage', ` data-claim="${c}" data-passage`);
  const says = { a: "The rule took effect.", b: "Comments close in January." };
  const page = `<main id="story-root"><h2>One</h2><p data-layer="narrative">Began.${sup("a")} Comments.${sup("b")}</p>`
    + `<h2>Two</h2><ul class="claim-list" data-layer="claims" data-facts><li>${says.b}${sup("b")}</li></ul></main>`;
  const out = factsClaims(page, (id) => says[id]);
  assert.equal((out.match(/<li>The rule took effect\./g) || []).length, 1);
  assert.equal((out.match(/<li>Comments close in January\./g) || []).length, 1);
  assert.ok(out.indexOf("Comments close in January.") > out.indexOf("<h2>Two</h2>"));
  assert.equal(factsClaims(out, (id) => says[id]), out);
});

test("a finding gives way to the claims it rests on, each with its own citations", () => {
  const sup = (n, c) => cite(n).replace(' data-passage', ` data-claim="${c}" data-passage`);
  const says = { f: null, a: "It rained 40 mm.", b: "The dam opened at 4 a.m." };
  const page = `<main id="story-root"><p data-layer="narrative">The rain does not explain the flood.${sup(1, "f a")}${sup(2, "f b")}</p></main>`;
  const list = factsClaims(page, (id) => says[id]).split('data-layer="claims">')[1];
  assert.equal((list.match(/<li>/g) || []).length, 2);
  assert.match(list, /^<li>It rained 40 mm\.<sup class="src-ref"><a href="#src-1"[^]*<li>The dam opened at 4 a\.m\.<sup class="src-ref"><a href="#src-2"/);
});

test("citations listed together in Just the facts show each source once", () => {
  const page = `<main id="story-root"><p data-layer="narrative">Crowley trailed in later polls.${cite(31, "a")}${cite(31, "b")}</p></main>`;
  const out = factsClaims(page);
  const list = out.slice(out.indexOf('data-layer="claims"'));
  assert.equal((list.match(/href="#src-31"/g) ?? []).length, 1);
});

test("a claim in two facts-only lists shows once, an emptied list goes, and an explanation keeps its own", () => {
  const sup = (c) => cite(1).replace(' data-passage', ` data-claim="${c}" data-passage`);
  const says = { a: "The rule took effect.", b: "Comments close in January." };
  const facts = (...ids) => `<ul class="claim-list" data-layer="claims" data-facts>${ids.map((id) => `<li>${says[id]}${sup(id)}</li>`).join("")}</ul>`;
  const page = `<main id="story-root"><h2>One</h2>${facts("a")}<p data-layer="narrative">Comments.${sup("b")}</p>${facts("a")}`
    + `<h2>Two</h2>${facts("a", "b")}<details class="xl-item supported"><p class="xl-label">For</p><p data-layer="narrative">Began.${sup("a")}</p></details></main>`;
  const out = factsClaims(page, (id) => says[id]);
  const [story, explanation] = out.split("<details");
  assert.equal((story.match(/<li>The rule took effect\./g) || []).length, 1);
  assert.equal((story.match(/<li>Comments close in January\./g) || []).length, 1);
  assert.equal((explanation.match(/<li>The rule took effect\./g) || []).length, 1);
  assert.doesNotMatch(out, /data-facts><\/ul>/);
  assert.match(out, /Comments\.<sup[^]*?<\/p>/);
});

test("a list added where a repeated facts-only list stood is kept", () => {
  const sup = (c) => cite(1).replace(' data-passage', ` data-claim="${c}" data-passage`);
  const says = { a: "The rule took effect.", b: "Comments close in January." };
  const facts = `<ul class="claim-list" data-layer="claims" data-facts><li>${says.a}${sup("a")}</li></ul>`;
  const out = factsClaims(`<main id="story-root">${facts}<p data-layer="narrative">Comments.${sup("b")}</p>${facts}</main>`, (id) => says[id]);
  assert.equal((out.match(/<li>The rule took effect\./g) || []).length, 1);
  assert.equal((out.match(/<li>Comments close in January\./g) || []).length, 1);
});
