#!/usr/bin/env node
// Builds and gates one story for the author's edit loop, in seconds instead of the full
// build's minute and more. It refreshes the inputs the full build does, then Astro's
// production build renders only the story, its series page, the series and home indexes,
// and the record pages of the records it cites; every other page is replaced by an empty
// one. The built pages go through the same post-build passes and the event gate's
// per-story rules (story-gate.mjs), plus the shell and heading rules, then are copied
// into dist so bind reads them. The full build (npm run build) stays
// the gate for publishing: it alone checks what spans every page.
// Usage: npm run build:story -- <subject>--<slug>
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const INPUT_STAGES = ["pull-v2", "pull-sources", "build-news-records"];
const STORY = /^([a-z0-9]+(?:-[a-z0-9]+)*)--(\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*)$/;

// The pages a story build renders, and the record ids whose record pages it renders.
export function storyScope(root, story) {
  const match = STORY.exec(story ?? "");
  if (!match) throw new Error(`story must be <subject>--<slug>, got ${JSON.stringify(story)}`);
  const [, subject, slug] = match;
  const source = join(root, "src/pages/events", subject, `${slug}.astro`);
  if (!existsSync(source)) throw new Error(`no story source at ${relative(root, source)}`);
  const manifestPath = join(root, "checks/manifests", `${story}.json`);
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
  const recordIds = [...new Set([...(manifest.records ?? []), ...(manifest.story_sources ?? [])].map((r) => r.id).filter(Boolean))].sort();
  const pages = [
    [source, `/events/${subject}/${slug}/`],
    [join(root, "src/pages/events", subject, "index.astro"), `/events/${subject}/`],
    [join(root, "src/pages/events/index.astro"), "/events/"],
    [join(root, "src/pages/index.astro"), "/"],
  ].filter(([file]) => existsSync(file));
  const recordPages = [join(root, "src/pages/records/[id].astro"), join(root, "src/pages/records/pins/[id].astro")];
  const routes = [...pages.map(([, route]) => route), ...recordIds.flatMap((id) => [`/records/${id}/`, `/records/pins/${id}/`])];
  return { subject, slug, story, manifest, recordIds, keep: new Set(pages.map(([file]) => file)), recordPages: new Set(recordPages), routes };
}

// The files a story page is rendered from: its source, its manifest, its claim ledger, and every
// repository file those name in a string (a chart reads the saved text its record names),
// followed through the code under src. Saved with their hashes beside the
// build, they tell bind whether the built page still shows what the source says. The records file
// every build regenerates from the pulled state is left out: it holds no story's words.
const REGENERATED = "src/data/news-records.json";
export function storyInputs(root, story) {
  const { subject, slug } = storyScope(root, story);
  const found = new Set();
  const manifest = `checks/manifests/${story}.json`;
  const queue = [`src/pages/events/${subject}/${slug}.astro`, manifest, `checks/claims/${story}.json`];
  while (queue.length) {
    const file = queue.pop();
    if (found.has(file) || file === REGENERATED || !existsSync(join(root, file)) || !statSync(join(root, file)).isFile()) continue;
    found.add(file);
    if (file !== manifest && !/^src\/.*\.(?:astro|[cm]?js|ts)$/.test(file)) continue;
    for (const [, name] of readFileSync(join(root, file), "utf8").matchAll(/["'`]([\w@./-]+\.[a-z0-9]{2,5})["'`]/g)) {
      const path = name.startsWith(".") ? relative(root, resolve(root, dirname(file), name)) : name;
      if (/^(?:src|data|checks)\//.test(path)) queue.push(path);
    }
  }
  return Object.fromEntries([...found].sort().map((file) => [file, sha256(readFileSync(join(root, file)))]));
}

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

// The page's <main>, as fresh.py reads it: the site frame around it names each build.
export function pageHash(file) {
  const page = readFileSync(file);
  return sha256(page.subarray(page.indexOf("<main"), page.lastIndexOf("</main>")));
}

// Every page outside the scope loads as an empty page with no paths; the record pages keep
// only the paths of the story's records.
export function scopePlugin({ root, keep, recordPages, recordIds }) {
  const pagesDir = join(root, "src/pages") + "/";
  const file = (id) => id.split("?")[0];
  return {
    name: "catch-story-scope",
    enforce: "pre",
    load(id) {
      const path = file(id);
      if (!path.startsWith(pagesDir) || keep.has(path) || recordPages.has(path) || id.includes("?")) return null;
      if (path.endsWith(".astro")) return path.includes("[") ? "---\nexport function getStaticPaths() { return []; }\n---\n" : "";
      if (/\.(?:[cm]?js|ts)$/.test(path)) return "export function getStaticPaths() { return []; }\nexport const GET = () => new Response('');\n";
      return null;
    },
    transform(code, id) {
      if (id.includes("?") || !recordPages.has(file(id))) return null;
      if (!/^export function getStaticPaths\(/m.test(code)) throw new Error(`story build cannot scope ${relative(root, file(id))}: no getStaticPaths function export`);
      const ids = JSON.stringify(recordIds);
      return `${code}\n;{ const scoped = new Set(${ids}); const all = getStaticPaths; getStaticPaths = (...args) => all(...args).filter((path) => scoped.has(path.params.id)); }\n`;
    },
  };
}

function* htmlFiles(dir) {
  if (!existsSync(dir)) return;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const next = join(dir, item.name);
    if (item.isDirectory()) yield* htmlFiles(next);
    else if (item.name.endsWith(".html")) yield next;
  }
}

async function postProcess(out) {
  const { readingPages, claimText } = await import("./article-pages.mjs");
  const { mergeCites } = await import("./merge-cites.mjs");
  const { workEvidence } = await import("./work-evidence.mjs");
  const { factsClaims } = await import("./facts-claims.mjs");
  const input = join(out, "events");
  for (const pass of [(html) => mergeCites(html), (html) => workEvidence(html), (html, page) => factsClaims(html, claimText(page.claims, page.file))]) {
    for (const page of readingPages({ root: ROOT, input })) {
      const html = readFileSync(page.file, "utf8");
      const next = pass(html, page);
      if (next !== html) writeFileSync(page.file, next);
    }
  }
}

// The full gate's rules that concern this story, run on the story build's pages.
export async function gateStory(root, out, scope) {
  const { storyManifestFindings, typedCellFindings, recordIndex, outletLinkFindings, storyPageFindings, outletSavedCopyFindings, STANDING_SUBJECTS, standingValueFindings, storyRecipeFindings } = await import("./story-gate.mjs");
  const { recordsColumnFindings } = await import("./story-render-checks.mjs");
  const { publicCopyFindings } = await import("./article-checks.mjs");
  const { articleRegistrations } = await import("./article-pages.mjs");
  const { shellInspector } = await import("./check-shell.mjs");
  const { headingCitations, catchHeadingLabels } = await import("./design-rules.mjs");
  const { buildId } = await import("../src/lib/build-id.mjs");
  const { readV2, storySubjects, v2Manifests, v1EventId } = await import("../src/lib/v2.mjs");
  const { readPublishedState } = await import("../src/lib/state.mjs");
  const fail = [];
  const { subject, slug, manifest } = scope;
  const route = `/events/${subject}/${slug}/`;
  let published;
  const isRetired = (id) => (published ??= readPublishedState()).events.get(id)?.status === "retired";
  const page = (r) => join(out, r, "index.html");
  const read = (r) => existsSync(page(r)) ? readFileSync(page(r), "utf8") : null;
  const html = read(route);
  if (html === null) return [`${route}: story build wrote no page`];

  fail.push(...typedCellFindings(root, { subject, story: slug }));
  fail.push(...storyManifestFindings(root, out, { subject, story: slug }, isRetired));
  const retired = manifest.state_event_id && isRetired(manifest.state_event_id);
  const { manifestRecordIds, manifestRecords, outletByUrl, outletById, citationRecords } = recordIndex(root);
  fail.push(...storyPageFindings(html, route, citationRecords, root));
  fail.push(...storyRecipeFindings(root, out, { subject, story: slug }));
  fail.push(...recordsColumnFindings(out, [{ html }]));
  if (STANDING_SUBJECTS.includes(`${subject}.mjs`)) fail.push(...await standingValueFindings(root, `${subject}.mjs`, manifestRecords));

  const built = scope.routes.filter((r) => existsSync(page(r)));
  for (const r of scope.routes) if (!built.includes(r) && !r.startsWith("/records/pins/")) fail.push(`${r}: story build wrote no page`);
  for (const r of built) {
    const text = read(r);
    const rel = `${r}index.html`;
    if (r.startsWith("/events/")) fail.push(...outletLinkFindings(text, rel, outletByUrl));
    if (r.startsWith("/events/") || r === "/") fail.push(...publicCopyFindings(text, rel, manifestRecordIds));
  }

  // The series index lists every manifested story route.
  const articleRoutes = new Set(articleRegistrations(root).map((p) => p.route));
  const indexRoute = manifest.story || (manifest.event ? `/events/${manifest.event}/` : null);
  if ((manifest.story || manifest.event) && !retired && !manifest.subject?.startsWith("officials/") && !articleRoutes.has(indexRoute)) {
    const index = read("/events/");
    if (index === null) fail.push("/events/ index missing from dist");
    else if (!index.includes(`href="${indexRoute}"`)) fail.push(`/events/ index missing manifested route ${indexRoute}`);
  }

  // A v2 story names subjects the snapshot holds and shows no machine brief; its v1 views are gone.
  const v2Row = v2Manifests(join(root, "checks/manifests")).find((row) => row.story === scope.story);
  if (v2Row) {
    try { storySubjects(readV2(join(root, "data/v2")), v2Row); } catch (error) { fail.push(`${v2Row.route}: ${error.message}`); }
    if (html.includes("data-v2-snapshot")) fail.push(`${v2Row.route}: an authored page shows a machine brief`);
    const id = v1EventId(v2Row.route);
    const stale = [`${id}.json`, `chain-${id}.json`].filter((name) => existsSync(join(root, "data/state", name)));
    if (stale.length) fail.push(`Committed v1 views remain for v2 stories: ${stale.join(", ")}`);
  }

  for (const id of scope.recordIds) if (outletById.has(id)) fail.push(...outletSavedCopyFindings(out, outletById.get(id)));

  // Every page shares the site's frame, and no heading carries a citation.
  const build = buildId();
  for (const r of built) {
    const text = read(r);
    const inspector = shellInspector();
    inspector.write(text);
    fail.push(...inspector.finish(page(r), build).errors.map((e) => e.replace(out, "dist")));
    if (headingCitations(text).length) fail.push(`${page(r).replace(out, "dist")}: headings h1–h4 must not contain superscripts or citation links; cite the first factual sentence instead`);
    if (r.startsWith("/events/") && catchHeadingLabels(text).length) fail.push(`${page(r).replace(out, "dist")}: the Catch label must be an h2 so heading navigation includes the section`);
  }
  const home = read("/");
  if (home?.includes("/design/")) fail.push("dist/index.html must not publish fictional discovery links");
  return fail;
}

// The scoped pages replace their copies in dist, with the assets they load.
export function publish(out, routes, dist) {
  for (const r of routes) {
    const from = join(out, r, "index.html");
    if (!existsSync(from)) continue;
    const to = join(dist, r, "index.html");
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
  }
  for (const assets of ["_astro", "assets"]) if (existsSync(join(out, assets))) cpSync(join(out, assets), join(dist, assets), { recursive: true });
}

export async function buildStory(story, { root = ROOT, dist = join(root, "dist") } = {}) {
  const started = performance.now();
  const scope = storyScope(root, story);
  const out = join(root, ".story-build", story);
  rmSync(out, { recursive: true, force: true });
  // The full build's input stages, run as it runs them: the pinned v2 snapshot, the saved sources
  // (from the shared cache when it has them) and the outlet records derived from state.
  const { stages } = await import("./build.mjs");
  for (const [name, command, args] of stages.filter(([name]) => INPUT_STAGES.includes(name))) {
    const result = spawnSync(command === "node" ? process.execPath : command, args, { cwd: root, stdio: ["inherit", "ignore", "inherit"] });
    if (result.status !== 0) {
      console.error(`build:story: ${name} failed; nothing was built.`);
      return result.status || 1;
    }
  }
  const refreshed = performance.now();
  const inputs = storyInputs(root, story);
  const { build } = await import("astro");
  await build({ root, outDir: out, logLevel: "warn", vite: { plugins: [scopePlugin({ root, ...scope })] } });
  const built = performance.now();
  await postProcess(out);
  const fail = await gateStory(root, out, scope);
  const gated = performance.now();
  publish(out, scope.routes, dist);
  writeFileSync(join(root, ".story-build", `${story}.inputs.json`), JSON.stringify({ inputs, page: pageHash(join(dist, "events", scope.subject, scope.slug, "index.html")) }, null, 1) + "\n");
  const seconds = (t) => ((t) / 1000).toFixed(1);
  if (fail.length) {
    console.error(`STORY GATE FAILED (${fail.length}):`);
    for (const f of fail) console.error("  - " + f);
  } else {
    console.log(`story gate passed: /events/${scope.subject}/${scope.slug}/ and ${scope.recordIds.length} record pages`);
  }
  console.log(`build:story ${story}: inputs ${seconds(refreshed - started)} s, astro ${seconds(built - refreshed)} s, gate ${seconds(gated - built)} s, total ${seconds(performance.now() - started)} s; pages copied into dist. Publishing still needs npm run build.`);
  return fail.length ? 1 : 0;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  if (process.argv.length !== 3) {
    console.error("Usage: npm run build:story -- <subject>--<slug>");
    process.exit(2);
  }
  const { inCheckout } = await import("./build.mjs");
  process.exitCode = inCheckout(fileURLToPath(import.meta.url), [process.argv[2]]) ?? await buildStory(process.argv[2]);
}
