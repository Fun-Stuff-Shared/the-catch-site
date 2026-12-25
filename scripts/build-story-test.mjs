import assert from "node:assert/strict";
import test from "node:test";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { publish, scopePlugin, storyInputs, storyScope } from "./build-story.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const story = "ar-15-bans--2026-12-02-supreme-court-hears-ar-15-ban-challenge";

test("story scope keeps the story, its series page, the indexes and its records", () => {
  const scope = storyScope(root, story);
  assert.ok(scope.keep.has(join(root, "src/pages/events/ar-15-bans/2026-12-02-supreme-court-hears-ar-15-ban-challenge.astro")));
  assert.ok(scope.keep.has(join(root, "src/pages/events/ar-15-bans/index.astro")));
  assert.ok(scope.keep.has(join(root, "src/pages/events/index.astro")));
  assert.ok(scope.recordIds.length > 0);
  assert.ok(scope.routes.includes(`/records/${scope.recordIds[0]}/`));
});

test("story scope refuses a malformed or missing story", () => {
  assert.throws(() => storyScope(root, "ar-15-bans"), /subject>--<slug/);
  assert.throws(() => storyScope(root, "ar-15-bans--2026-01-01-no-such-story"), /no story source/);
});

test("pages outside the scope load empty; record pages keep only the story's paths", () => {
  const scope = storyScope(root, story);
  const plugin = scopePlugin({ root, ...scope });
  const other = join(root, "src/pages/events/jobs/2026-08-07-july-payrolls-fall-23000.astro");
  assert.equal(plugin.load(other), "");
  assert.match(plugin.load(join(root, "src/pages/claims/[id]/index.astro")), /getStaticPaths\(\) \{ return \[\]; \}/);
  assert.match(plugin.load(join(root, "src/pages/search-index.json.ts")), /export const GET/);
  assert.equal(plugin.load(join(root, "src/pages/events/ar-15-bans/index.astro")), null);
  assert.equal(plugin.load(join(root, "src/components/Cite.astro")), null);
  const recordPage = join(root, "src/pages/records/[id].astro");
  assert.equal(plugin.load(recordPage), null);
  const code = plugin.transform("export function getStaticPaths() { return [{ params: { id: 'a' } }, { params: { id: 'b' } }]; }", recordPage);
  const scoped = new Function(`${code.replace("export function", "function")}; return getStaticPaths();`)();
  assert.deepEqual(scoped, []);
  const keepA = scopePlugin({ root, ...scope, recordIds: ["a"] }).transform("export function getStaticPaths() { return [{ params: { id: 'a' } }, { params: { id: 'b' } }]; }", recordPage);
  assert.deepEqual(new Function(`${keepA.replace("export function", "function")}; return getStaticPaths();`)(), [{ params: { id: "a" } }]);
  assert.throws(() => plugin.transform("export const getStaticPaths = () => [];", recordPage), /cannot scope/);
});

test("the story build runs every input stage the full build runs before Astro", async () => {
  const { stages } = await import("./build.mjs");
  const { INPUT_STAGES } = await import("./build-story.mjs");
  const names = stages.map(([name]) => name);
  const before = names.slice(0, names.indexOf("astro build"));
  assert.deepEqual(INPUT_STAGES, before.filter((name) => name !== "pull-state"));
});

test("a story's inputs are its source, its manifest and what they import, not the generated records", () => {
  const files = Object.keys(storyInputs(root, story));
  for (const file of [`checks/manifests/${story}.json`, "src/pages/events/ar-15-bans/2026-12-02-supreme-court-hears-ar-15-ban-challenge.astro", "src/components/Cite.astro", "src/lib/claims.mjs", "src/layouts/BaseLayout.astro"]) assert.ok(files.includes(file), file);
  assert.ok(files.some((file) => file.startsWith("src/data/")));
  assert.ok(!files.includes("src/data/news-records.json"));
  assert.ok(files.every((file) => !file.startsWith("data/state/")));
});

test("the story build copies its pages with every asset they load", () => {
  const dir = mkdtempSync(join(tmpdir(), "build-story-"));
  try {
    for (const [file, text] of [["events/a/b/index.html", "page"], ["_astro/a.css", "scoped"], ["assets/the-catch.css", "site"]]) {
      mkdirSync(join(dir, "out", file, ".."), { recursive: true });
      writeFileSync(join(dir, "out", file), text);
    }
    publish(join(dir, "out"), ["/events/a/b/", "/records/none/"], join(dir, "dist"));
    for (const file of ["events/a/b/index.html", "_astro/a.css", "assets/the-catch.css"]) assert.ok(readFileSync(join(dir, "dist", file), "utf8"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
