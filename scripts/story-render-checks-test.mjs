import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderFindings, recordsColumnFindings, recipeFindings } from "./story-render-checks.mjs";

const cite = (n, more = false) => `<sup class="src-ref${more ? " src-ref-more" : ""}"><a href="#src-${n}" data-claim="c">${n}</a></sup>`;
const page = (body) => `<html><body><main>${body}</main></body></html>`;

test("a run of citations that repeats a source fails; distinct sources pass", () => {
  assert.equal(renderFindings(page(`<p>One.${cite(5)}${cite(4, true)}</p>`), "/r/").length, 0);
  const bad = renderFindings(page(`<p>One.${cite(4)}${cite(4, true)} ${cite(1, true)}${cite(1, true)}</p>`), "/r/");
  assert.match(bad.join(), /repeat in one run of citations \(4411\)/);
  assert.equal(renderFindings(page(`<p>One.${cite(4)} Two.${cite(4)}</p>`), "/r/").length, 0);
});

test("a citation inside a heading fails", () => {
  assert.match(renderFindings(page(`<h2>Officials${cite(3)}</h2><p>x</p>`), "/r/").join(), /citation inside the heading "Officials3"/);
});

test("a section with prose that Just the facts shows only as a figure fails", () => {
  const visualOnly = `<h2 data-layer="fact">Numbers</h2><p data-layer="narrative">The count rose by half since March.</p><figure data-layer="fact"><figcaption>Count by month</figcaption></figure>`;
  assert.match(renderFindings(page(visualOnly), "/r/").join(), /"Numbers" shows only figures/);
  const listed = `${visualOnly}<ul data-layer="claims"><li>The count rose by half.</li></ul>`;
  assert.equal(renderFindings(page(listed), "/r/").length, 0);
});

test("a section whose claims are all listed earlier may show only its figure in Just the facts", () => {
  const section = (claims) => `<h2 data-layer="fact">Numbers</h2><p data-layer="narrative">The count rose.<sup><a data-claim="${claims}">1</a></sup></p><figure data-layer="fact"><figcaption>Count</figcaption></figure>`;
  const earlier = `<ul data-layer="claims"><li>The count rose by half.<sup><a data-claim="rose">1</a></sup></li></ul>`;
  assert.deepEqual(renderFindings(page(earlier + section("rose")), "/r/"), []);
  assert.match(renderFindings(page(earlier + section("rose fell")), "/r/").join(), /"Numbers" shows only figures/);
});

function dist(css) {
  const root = mkdtempSync(join(tmpdir(), "render-"));
  mkdirSync(join(root, "_astro"));
  writeFileSync(join(root, "_astro", "story.css"), css);
  return root;
}
const list = (n) => [{ html: `<ol class="src-list"><li><span class="src-n">${n}</span><a href="/records/x/">X</a></li></ol>` }];

test("the records number column must hold the widest source number without wrapping", () => {
  const fixed = dist("ol.src-list li{padding-left:2.8rem;position:relative}.src-n{position:absolute;left:0;width:2.4rem;white-space:nowrap}");
  assert.deepEqual(recordsColumnFindings(fixed, list(105)), []);
  const before = dist("ol.src-list li{padding-left:2.2rem;position:relative}.src-n{position:absolute;left:0;width:1.8rem}");
  const found = recordsColumnFindings(before, list(105)).join("\n");
  assert.match(found, /must not wrap/);
  assert.match(found, /1\.8rem wide; source numbers of 3 digits need 2\.1rem/);
  assert.deepEqual(recordsColumnFindings(before, list(12)).filter((f) => /wide/.test(f)), []);
});

test("a recipe's required sections for the stage must be on the page", () => {
  const root = mkdtempSync(join(tmpdir(), "recipe-"));
  mkdirSync(join(root, "recipes"));
  writeFileSync(join(root, "recipes", "court.json"), JSON.stringify({ stages: ["ruling", "argument"], sections: [
    { id: "what-happened", kicker: "What happened", required: true },
    { id: "bench-lean", kicker: "Where the bench leaned", required: true, stages: ["argument"] },
    { id: "what-next", kicker: "What happens now", required: true, stages: ["ruling"] },
    { id: "markets", kicker: "Markets", required: false },
    { id: "outlets", kicker: "Coverage", required: true, stages: ["argument"], needs: ["outlet-check", "outlet-check-fold"] },
  ] }));
  const words = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen";
  const html = page(`<section id="what-happened"><p>${words}</p></section>`);
  const manifest = { recipe: "court", recipe_stage: "argument" };
  assert.match(recipeFindings(root, "m.json", manifest, html).join(), /requires the section "Where the bench leaned" \(bench-lean\)/);
  const prose = page(`<section id="what-happened"><p>${words}</p></section><section data-recipe-section="bench-lean"><p>${words}</p></section><section data-recipe-section="outlets"><p>${words}</p></section>`);
  assert.match(recipeFindings(root, "m.json", manifest, prose).join(), /"outlets" section has none of outlet-check, outlet-check-fold/);
  const full = prose.replace(`<section data-recipe-section="outlets"><p>`, `<section data-recipe-section="outlets"><article class="outlet-check ok"><p>`).replace(/<\/p><\/section><\/main>/, "</p></article></section></main>");
  assert.deepEqual(recipeFindings(root, "m.json", manifest, full), []);
  assert.match(recipeFindings(root, "m.json", { recipe: "court", recipe_stage: "trial" }, full).join(), /recipe_stage must be one of ruling, argument/);
  assert.match(recipeFindings(root, "m.json", { recipe: "nope" }, full).join(), /not in recipes/);
  assert.deepEqual(recipeFindings(root, "m.json", {}, full), []);
});
