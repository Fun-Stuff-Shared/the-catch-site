// Event-page gate. Runs after astro build; a failure blocks the deploy (Workers git
// build runs `npm run build`). Two layers:
//   1. Manifest: every story page must have a filled attestation manifest in
//      checks/manifests/ covering the judgment steps of docs/EVENT-PAGE-STANDARD.md.
//   2. Mechanical: language and route checks the script runs itself on dist output,
//      so the gate is not attestation alone.
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { readState, readPublishedState, eventPath } from "../src/lib/state.mjs";
import { checkStatePages, checkPageFigures } from "./check-state-pages.mjs";
import { checkV2Pages, formatV2Report } from "./check-v2-pages.mjs";
import { recordManifestFindings, publicCopyFindings } from './article-checks.mjs';
import { storyPageList, typedCellFindings, storyManifestFindings, recordIndex, outletLinkFindings, storyPageFindings, outletSavedCopyFindings } from './story-gate.mjs';
import { articleRegistrations } from './article-pages.mjs';
import { checkArticlePages } from './check-article-pages.mjs';
import { renderFindings, recordsColumnFindings, recipeFindings } from './story-render-checks.mjs';

const ROOT = new URL("..", import.meta.url).pathname;
const fail = [];
const stateViews = readPublishedState();
const articleRoutes = new Set(articleRegistrations(ROOT).map(page => page.route));

// ---- 1. Manifests for story pages -------------------------------------------------
const storyPages = storyPageList(ROOT);
for (const page of storyPages) fail.push(...typedCellFindings(ROOT, page));
const isRetired = (id) => stateViews.events.get(id)?.status === 'retired';
for (const page of storyPages) fail.push(...storyManifestFindings(ROOT, join(ROOT, "dist"), page, isRetired));

function validateRecordManifest(mPath, manifest) {
  fail.push(...recordManifestFindings(ROOT, mPath, manifest));
}

const figuresDir = join(ROOT, "src/pages/officials");
if (existsSync(figuresDir)) {
  for (const figure of readdirSync(figuresDir)) {
    const page = join(figuresDir, figure, "index.astro");
    if (figure.startsWith("[") || !existsSync(page)) continue;
    const manifestPath = join(ROOT, "checks/manifests", `officials--${figure}.json`);
    if (!existsSync(manifestPath)) { fail.push(`figure /officials/${figure}/ has no manifest`); continue; }
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      validateRecordManifest(manifestPath, manifest);
      if (manifest.schema !== "figure_page_v1" || manifest.status !== "staged_zain_review" || manifest.not_published !== true || manifest.plain_language_checked !== true) {
        fail.push(`${manifestPath}: staged figure manifest is incomplete`);
      }
    } catch (e) { fail.push(`${manifestPath}: unreadable JSON (${e.message})`); }
  }
}

const officialVoteStore = join(ROOT, "src/data/votes/marco-rubio.json");
for (const slug of ["immigration-2013", "zika-2016"]) {
  const episode = JSON.parse(readFileSync(join(ROOT, "src/data/officials/marco-rubio/episodes", `${slug}.json`), "utf8"));
  const ledgerPath = join(ROOT, "src/data/officials/marco-rubio/ledgers", `${slug}.json`);
  if (!Array.isArray(episode.source_ledger) || !episode.source_ledger.length) fail.push(`${slug}: source_ledger is required`);
  const manifest = JSON.parse(readFileSync(join(ROOT, "checks/manifests/officials--marco-rubio.json"), "utf8"));
  const subEvent = manifest.sub_events?.find((entry) => entry.id.endsWith(slug));
  const ids = new Set(manifest.records?.map((record) => record.id));
  for (const entry of episode.source_ledger ?? []) {
    const id = entry.record_id ?? entry;
    if (!ids.has(id)) fail.push(`${slug}: source_ledger names unknown record ${id}`);
    else if (!subEvent?.records?.includes(id)) fail.push(`${slug}: source_ledger record ${id} is outside its manifest sub-event`);
  }
  if (!existsSync(ledgerPath)) { fail.push(`${slug}: needs ledger is missing`); continue; }
  const ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));
  if (!Array.isArray(ledger.classes) || ledger.classes.length !== 6) { fail.push(`${slug}: needs ledger requires six classes`); continue; }
  for (const entry of ledger.classes) {
    if (entry.status === "captured") {
      const record = entry.record;
      const path = record?.pinned_path && join(ROOT, record.pinned_path);
      if (!record?.pinned_path || !record?.text_sha256 || !path || !existsSync(path)) fail.push(`${slug}: captured needs class ${entry.class} lacks a pinned record`);
      else if (`sha256:${createHash("sha256").update(readFileSync(path)).digest("hex")}` !== record.text_sha256) fail.push(`${slug}: captured needs class ${entry.class} pin hash does not recompute`);
    } else if (entry.status !== "absent" || !entry.reason) fail.push(`${slug}: needs class ${entry.class} is unfilled`);
  }
}
if (!existsSync(officialVoteStore)) fail.push("official vote store missing");
else {
  try {
    const store = JSON.parse(readFileSync(officialVoteStore, "utf8"));
    const meta = store.meta ?? {};
    if (meta.rows_written !== store.rows?.length) fail.push("official vote store row count does not match meta");
    if (meta.files_scanned - meta.post_tenure_excluded !== meta.rows_written) fail.push("official vote store tenure accounting does not balance");
    for (const name of ["immigration-2013.json", "zika-2016.json"]) {
      const episode = JSON.parse(readFileSync(join(ROOT, "src/data/officials/marco-rubio/episodes", name), "utf8"));
      const rows = store.rows.filter((row) => row.congress === episode.congress && row.session === episode.session && episode.measures.includes(row.measure));
      for (const vote of episode.key_votes) if (!rows.some((row) => row.rc === vote.rc)) fail.push(`${episode.slug}: key roll call ${vote.rc} is not on its measures`);
      if ("source_ledger" in episode) {
        if (!Array.isArray(episode.source_ledger)) fail.push(`${episode.slug}: source_ledger must be an array`);
        else {
          const officialManifest = JSON.parse(readFileSync(join(ROOT, "checks/manifests/officials--marco-rubio.json"), "utf8"));
          const subEvent = (officialManifest.sub_events ?? []).find((entry) => entry.id.endsWith(episode.slug));
          if (!subEvent) fail.push(`${episode.slug}: no manifest sub-event for source ledger`);
          else for (const entry of episode.source_ledger) {
            if (!entry.record_id) fail.push(`${episode.slug}: source ledger entry needs record_id`);
            else if (!subEvent.records.includes(entry.record_id)) fail.push(`${episode.slug}: source ledger record ${entry.record_id} is not cited by its manifest sub-event`);
          }
        }
      }
    }
  } catch (error) { fail.push(`official vote store unreadable: ${error.message}`); }
}
try { execFileSync(process.execPath, [join(ROOT, "scripts/check-statements.mjs")], { stdio: "pipe" }); }
catch (error) { fail.push(`official statement check failed: ${error.stderr?.toString() || error.message}`); }

const indexManifestRoutes = [];
for (const filename of readdirSync(join(ROOT, "checks/manifests")).filter((name) => name.endsWith(".json"))) {
  try {
    const manifest = JSON.parse(readFileSync(join(ROOT, "checks/manifests", filename), "utf8"));
    if (!manifest.story && !manifest.event) continue;
    if (manifest.state_event_id && stateViews.events.get(manifest.state_event_id)?.status === 'retired') continue;
    if (manifest.subject?.startsWith("officials/")) continue;
    const route = manifest.story || (manifest.event ? `/events/${manifest.event}/` : null);
    if (articleRoutes.has(route)) continue; // Standing articles are not dated event-index entries.
    if (!route) fail.push(`checks/manifests/${filename}: event index requires story or event route`);
    else indexManifestRoutes.push(route);
  } catch (error) {
    fail.push(`checks/manifests/${filename}: unreadable JSON (${error.message})`);
  }
}

// ---- 2. Mechanical checks on dist -------------------------------------------------
const dist = join(ROOT, "dist");
const READER_EXCLUSIONS = [];
const TODAY = new Date().toISOString().slice(0, 10);
for (const exclusion of READER_EXCLUSIONS) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(exclusion.date) || !exclusion.reason) fail.push(`reader exclusion ${exclusion.route} needs a date and reason`);
  if (exclusion.expires && (!/^\d{4}-\d{2}-\d{2}$/.test(exclusion.expires) || exclusion.expires < TODAY)) fail.push(`reader exclusion ${exclusion.route} expired on ${exclusion.expires}`);
}
const SCOPE = ["events", "chains", "claims", "officials"].map((d) => join(dist, d)).concat(join(dist, "index.html"));
const { manifestRecordIds, manifestRecords, outletRecordData, outletByUrl, citationRecords } = recordIndex(ROOT);
for (const record of outletRecordData.records) {
  if (!record.pinned_path || record.text_path !== record.pinned_path) fail.push(`outlet record ${record.id} requires a repository pinned_path`);
  const textPath = record.pinned_path && join(ROOT, record.pinned_path);
  if (!textPath || !existsSync(textPath)) fail.push(`outlet record ${record.id} repository pin is missing`);
  else if (`sha256:${createHash("sha256").update(readFileSync(textPath)).digest("hex")}` !== record.text_sha256) fail.push(`outlet record ${record.id} repository pin hash does not recompute`);
}
for (const filename of ["fed-rate.mjs", "jobs.mjs", "miami-cargo-crash.mjs", "missouri-house-map.mjs"]) {
  const subjectPath = join(ROOT, "src/data/subjects", filename);
  if (!existsSync(subjectPath)) continue;
  const { subject } = await import(pathToFileURL(subjectPath).href);
  for (const value of subject.current ?? []) {
    if (!value.record_id) continue;
    const record = manifestRecords.get(value.record_id);
    if (!record) { fail.push(`standing value ${value.label}: unknown record ${value.record_id}`); continue; }
    if (!value.source_sentence || !value.value) { fail.push(`standing value ${value.label}: needs value and source_sentence`); continue; }
    const text = readFileSync(join(ROOT, record.text_path), "utf8").replace(/\s+/g, " ");
    const sentence = value.source_sentence.replace(/\s+/g, " ");
    if (!text.includes(sentence)) fail.push(`standing value ${value.label}: source sentence is absent from ${value.record_id}`);
    const sourceValue = value.source_value ?? value.value;
    if (!sentence.includes(sourceValue)) fail.push(`standing value ${value.label}: source sentence does not contain ${sourceValue}`);
    const sourceUnit = value.source_unit ?? (value.unit === "%" ? "percent" : value.unit);
    if (sourceUnit && !sentence.toLowerCase().includes(sourceUnit.toLowerCase())) fail.push(`standing value ${value.label}: source sentence does not contain unit ${sourceUnit}`);
  }
}
const eventsIndex = join(dist, "events", "index.html");
if (!existsSync(eventsIndex)) fail.push("/events/ index missing from dist");
else {
  const html = readFileSync(eventsIndex, "utf8");
  for (const route of indexManifestRoutes) {
    if (!html.includes(`href="${route}"`)) fail.push(`/events/ index missing manifested route ${route}`);
  }
}
for (const file of htmlFiles(join(dist, "events"))) fail.push(...outletLinkFindings(readFileSync(file, "utf8"), file.slice(dist.length), outletByUrl));

for (const record of outletRecordData.records) fail.push(...outletSavedCopyFindings(dist, record));

function* htmlFiles(p) {
  if (!existsSync(p)) return;
  if (statSync(p).isFile()) { if (p.endsWith(".html")) yield p; return; }
  for (const f of readdirSync(p)) yield* htmlFiles(join(p, f));
}

for (const base of SCOPE) {
  for (const f of htmlFiles(base)) {
    const html = readFileSync(f, "utf8");
    const rel = f.slice(dist.length);
    const route = `/${rel.replace(/^\//, "").replace(/index\.html$/, "")}`;
    const exclusion = READER_EXCLUSIONS.find((entry) => entry.prefix ? route.startsWith(entry.route) : route === entry.route);
    if (exclusion) continue;
    fail.push(...publicCopyFindings(html, rel, manifestRecordIds));
  }
}

// route regression: every route in checks/routes.txt must still resolve in dist
const routesFile = join(ROOT, "checks/routes.txt");
if (existsSync(routesFile)) {
  for (const r of readFileSync(routesFile, "utf8").split("\n").map((s) => s.trim()).filter(Boolean).filter((s) => !s.startsWith("#"))) {
    const p = r.endsWith("/") ? join(dist, r, "index.html") : join(dist, r);
    if (!existsSync(p)) fail.push(`route ${r} missing from dist (route regression)`);
  }
} else {
  fail.push("checks/routes.txt missing");
}

// ---- 3. What each story page shows ---------------------------------------------
// Layer typing, Just the facts, reader copy and citations; the rules live in story-gate.mjs.
for (const { subject, story } of storyPages) {
  const storyFile = join(dist, "events", subject, story, "index.html");
  if (existsSync(storyFile)) fail.push(...storyPageFindings(readFileSync(storyFile, "utf8"), `/events/${subject}/${story}/`, citationRecords, ROOT));
}

// Rendering defects (repeated source numbers, citations in headings, figure-only Just the facts,
// a records number column too narrow) and the sections a story's recipe requires.
const builtStories = [];
for (const { subject, story, manifestPath } of storyPages) {
  const storyFile = join(dist, "events", subject, story, "index.html");
  const html = existsSync(storyFile) ? readFileSync(storyFile, "utf8") : null;
  if (html) { builtStories.push({ html }); fail.push(...renderFindings(html, `/events/${subject}/${story}/`)); }
  const mPath = manifestPath || join(ROOT, "checks/manifests", `${subject}--${story}.json`);
  let manifest = null;
  try { manifest = JSON.parse(readFileSync(mPath, "utf8")); } catch { /* reported with the manifest checks above */ }
  if (manifest) fail.push(...recipeFindings(ROOT, mPath, manifest, html));
}
fail.push(...recordsColumnFindings(dist, builtStories));

const allStateViews = readState();
fail.push(...checkArticlePages({ root: ROOT, dist }));

for (const id of allStateViews.events.keys()) {
  if (!stateViews.events.has(id) && existsSync(join(dist, eventPath(id), 'index.html'))) fail.push(`Unselected event has a public route: ${id}`);
}
const generated = checkStatePages(stateViews, dist);
fail.push(...generated.failures);
const v2Pages = checkV2Pages(dist, join(ROOT, "data/v2"), join(ROOT, "checks/manifests"));
fail.push(...v2Pages.failures);
if (v2Pages.report.length) console.log(formatV2Report(v2Pages.report));
try { checkPageFigures(readFileSync(join(dist, 'index.html'), 'utf8'), stateViews); }
catch (error) { fail.push(error.message); }

if (fail.length) {
  console.error(`EVENT GATE FAILED (${fail.length}):`);
  for (const f of fail) console.error("  - " + f);
  process.exit(1);
}
console.log(`event gate passed: ${storyPages.length} prose manifests; ${generated.checked.length} generated stories verified; ${v2Pages.checked.length} v2 stories verified; mechanical checks clean`);
