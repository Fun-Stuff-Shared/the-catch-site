import assert from "node:assert/strict";
import test from "node:test";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { pageHash, publish, scopePlugin, storyInputs, storyScope } from "./build-story.mjs";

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
  for (const file of [`checks/manifests/${story}.json`, `checks/claims/${story}.json`, "src/pages/events/ar-15-bans/2026-12-02-supreme-court-hears-ar-15-ban-challenge.astro", "src/components/Cite.astro", "src/lib/claims.mjs", "src/layouts/BaseLayout.astro"]) assert.ok(files.includes(file), file);
  assert.ok(files.some((file) => file.startsWith("src/data/")));
  assert.ok(!files.includes("src/data/news-records.json"));
  assert.ok(files.every((file) => !file.startsWith("data/state/")));
});

test("a page is stale once the saved text its chart reads has changed", () => {
  const charted = "fuel-reserves--2026-10-02-g7-releases-100-million-barrels";
  const saved = JSON.parse(readFileSync(join(root, `checks/manifests/${charted}.json`), "utf8")).records.find((r) => r.id === "eia-diesel-price-2026-10-06").text_path;
  assert.ok(Object.hasOwn(storyInputs(root, charted), saved), saved);

  const dir = mkdtempSync(join(tmpdir(), "chart-inputs-"));
  try {
    const put = (file, text) => { mkdirSync(join(dir, file, ".."), { recursive: true }); writeFileSync(join(dir, file), text); };
    const name = "oil--2026-12-01-prices", built = "dist/events/oil/2026-12-01-prices/index.html";
    put("src/pages/events/oil/2026-12-01-prices.astro", "a chart");
    put(`checks/manifests/${name}.json`, JSON.stringify({ records: [{ id: "eia", text_path: "data/sources/oil/eia.txt", pinned_path: "data/sources/oil/eia.csv" }] }));
    put(built, "<main>chart</main>");
    for (const file of ["data/sources/oil/eia.txt", "data/sources/oil/eia.csv"]) {
      put("data/sources/oil/eia.txt", "1");
      put("data/sources/oil/eia.csv", "1");
      put(`.story-build/${name}.inputs.json`, JSON.stringify({ inputs: storyInputs(dir, name), page: pageHash(join(dir, built)) }));
      const stale = () => spawnSync("python3", ["-c", "import sys; sys.path.insert(0, sys.argv[1]); from fresh import stale; print(stale(*sys.argv[2:]))", join(root, "skills/catch-story/scripts"), name, built], { cwd: dir, encoding: "utf8" }).stdout;
      assert.equal(stale(), "None\n");
      put(file, "2");
      assert.ok(stale().includes(`  ${file}\n`), stale());
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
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

test("a story build and a full build of one checkout never overlap, whichever starts first", async (t) => {
  if (!existsSync("/usr/bin/lockf")) return t.skip("no lockf on this machine");
  const dir = mkdtempSync(join(tmpdir(), "build-checkout-"));
  try {
    const log = join(dir, "log");
    const script = (name) => {
      writeFileSync(join(dir, `${name}.mjs`), `import { appendFileSync } from "node:fs";
appendFileSync(${JSON.stringify(log)}, "${name}+ ");
await new Promise((done) => setTimeout(done, 500));
appendFileSync(${JSON.stringify(log)}, "${name}- ");`);
      return JSON.stringify(join(dir, `${name}.mjs`));
    };
    const checkout = JSON.stringify(join(dir, "checkout/lock"));
    const code = {
      full: `lockedBuild({ lock: ${JSON.stringify(join(dir, "machine"))}, checkout: ${checkout}, script: ${script("full")} })`,
      story: `inCheckout(${script("story")}, [], { checkout: ${checkout} })`,
    };
    const { CATCH_BUILD_LOCKED, CATCH_CHECKOUT_LOCKED, ...env } = process.env;
    const run = (name) => new Promise((done) => {
      spawn(process.execPath, ["--input-type=module", "-e", `import { inCheckout, lockedBuild } from ${JSON.stringify(new URL("./build.mjs", import.meta.url).href)}; process.exitCode = ${code[name]};`], { env, stdio: "inherit" }).on("close", done);
    });
    for (const [first, second] of [["full", "story"], ["story", "full"]]) {
      writeFileSync(log, "");
      const one = run(first);
      while (!readFileSync(log, "utf8")) await new Promise((done) => setTimeout(done, 20));
      assert.deepEqual(await Promise.all([one, run(second)]), [0, 0]);
      assert.equal(readFileSync(log, "utf8"), `${first}+ ${first}- ${second}+ ${second}- `);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("a built page's hash is its main's, as fresh.py takes it", () => {
  const dir = mkdtempSync(join(tmpdir(), "page-hash-"));
  try {
    const file = join(dir, "index.html");
    const hashes = ["1", "2"].map((build) => { writeFileSync(file, `<meta content="${build}"><main id="story-root">é</main>`); return pageHash(file); });
    assert.equal(hashes[0], hashes[1]);
    const py = spawnSync("python3", ["-c", "import sys; sys.path.insert(0, sys.argv[1]); from fresh import digest, main_of; print(digest(main_of(open(sys.argv[2], 'rb').read())))",
      join(root, "skills/catch-story/scripts"), file], { encoding: "utf8" });
    assert.equal(py.stdout.trim(), hashes[0], py.stderr);
    writeFileSync(file, '<main id="story-root">e</main>');
    assert.notEqual(pageHash(file), hashes[0]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
