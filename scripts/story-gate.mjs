// The event gate's per-story rules. check-events.mjs runs them on every story of a full build;
// build-story.mjs runs them on the one story an author is editing, so both apply the same code.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { eventPath } from "../src/lib/state.mjs";
import { emptyFactsSections, checkAuthoredSections } from "./check-state-pages.mjs";
import { storyFindings } from "./story-copy-rules.mjs";
import { REQUIRED_STEPS, recordManifestFindings, layerFindings, citationFindings } from "./article-checks.mjs";
import { renderFindings, recipeFindings } from "./story-render-checks.mjs";

// Authored story sources, then stories a manifest routes to by state event id.
export function storyPageList(root) {
  const eventsDir = join(root, "src/pages/events");
  const pages = [];
  for (const subject of readdirSync(eventsDir)) {
    const p = join(eventsDir, subject);
    if (!statSync(p).isDirectory() || subject.startsWith("[")) continue;
    for (const f of readdirSync(p)) {
      if (f.endsWith(".astro") && f !== "index.astro") pages.push({ subject, story: f.replace(/\.astro$/, "") });
    }
  }
  for (const name of readdirSync(join(root, "checks/manifests")).filter((name) => name.endsWith(".json"))) {
    const manifest = JSON.parse(readFileSync(join(root, "checks/manifests", name), "utf8"));
    if (!manifest.state_event_id) continue;
    const route = eventPath(manifest.state_event_id).replace(/^\/events\//, "").replace(/\/$/, "");
    const parts = route.split("/");
    const story = parts.pop();
    const subject = parts.join("/");
    if (!pages.some((row) => row.subject === subject && row.story === story)) pages.push({ subject, story, manifestPath: join(root, "checks/manifests", name) });
    // The figures block prints a figure's label; without one the reader sees the identifier.
    const unlabeled = (manifest.figures ?? []).filter((figure) => !figure.label).map((figure) => figure.figure);
    if (unlabeled.length) console.warn(`${name}: ${unlabeled.length} figure(s) without a reader label: ${unlabeled.join(", ")}`);
  }
  return pages;
}

// A number in a story table is read from the data module, never typed into the page;
// a typed cell is a second copy of the figure and the copy the auditor cannot recompute.
export function typedCellFindings(root, { subject, story }) {
  const src = join(root, "src/pages/events", subject, `${story}.astro`);
  if (!existsSync(src)) return [];
  const fail = [];
  readFileSync(src, "utf8").split("\n").forEach((line, i) => {
    if (/<td[^>]*>\s*(?:[-−+]|\$|&minus;|&plus;)?\d/.test(line)) fail.push(`src/pages/events/${subject}/${story}.astro:${i + 1}: number typed into a table cell; render it from the data module`);
  });
  return fail;
}

// The story's attestation manifest. isRetired answers for a state event id; a retired story is skipped.
export function storyManifestFindings(root, dist, { subject, story, manifestPath }, isRetired) {
  const fail = [];
  const mPath = manifestPath || join(root, "checks/manifests", `${subject}--${story}.json`);
  if (!existsSync(mPath)) return [`story /events/${subject}/${story}/ has no manifest at checks/manifests/${subject}--${story}.json`];
  let m;
  try { m = JSON.parse(readFileSync(mPath, "utf8")); }
  catch (e) { return [`${mPath}: unreadable JSON (${e.message})`]; }
  if (m.state_event_id && isRetired(m.state_event_id)) return [];
  fail.push(...recordManifestFindings(root, mPath, m));
  if (m.authored_sections) {
    try { checkAuthoredSections(readFileSync(join(dist, m.story || `/events/${m.event}/`, "index.html"), "utf8"), m.authored_sections); }
    catch (error) { fail.push(`${mPath}: ${error.message}`); }
  }
  if (m.schema === "event_dossier_v1") {
    const primary = m.primary_sources ?? [];
    const coverage = m.coverage_records ?? [];
    const needs = m.needs_ledger ?? [];
    if (!m.dossier_sha256) fail.push(`${mPath}: event dossier hash is required`);
    if (m.event_class === "coverage_only" && primary.length) fail.push(`${mPath}: coverage_only event cannot claim a pinned primary source`);
    if (m.event_class !== "coverage_only" && (!primary.length || primary.some((s) => !s.sha256 || !s.path))) fail.push(`${mPath}: every primary source needs a pinned path and sha256`);
    for (const source of primary) {
      if (!source.path || !existsSync(source.path)) { fail.push(`${mPath}: primary source is not present at ${source.path}`); continue; }
      const actual = `sha256:${createHash("sha256").update(readFileSync(source.path)).digest("hex")}`;
      if (actual !== source.sha256) fail.push(`${mPath}: primary source hash does not recompute for ${source.id}`);
    }
    if (!Number.isInteger(m.coverage_threshold) || m.coverage_threshold < 1) fail.push(`${mPath}: coverage_threshold must be recipe-defined positive integer`);
    if (coverage.length < m.coverage_threshold) fail.push(`${mPath}: coverage records ${coverage.length} below recipe threshold ${m.coverage_threshold}`);
    if (coverage.some((r) => !r.source_url || !r.admission_row_hash)) fail.push(`${mPath}: coverage must cite source_url plus admission_row_hash`);
    if (m.event_class === "coverage_only" && new Set(coverage.map((r) => r.publisher)).size < m.coverage_threshold) fail.push(`${mPath}: coverage_only needs ${m.coverage_threshold} independent admitted outlets`);
    if (!needs.length || needs.some((n) => !n.status || !n.plain || n.plain.trim().length < 10)) fail.push(`${mPath}: needs ledger requires typed, plain-language entries`);
    if (m.event_class === "coverage_only" && !needs.some((n) => n.status !== "have" && /primary/i.test(n.need || ""))) fail.push(`${mPath}: coverage_only needs an open plain-language primary-record need`);
    if ((m.model_claims ?? []).some((claim) => !claim.admitted_record_id)) fail.push(`${mPath}: model-generated claims require an admitted record id`);
    return fail;
  }
  if (!m.completed_by || !m.date) fail.push(`${mPath}: completed_by and date are required`);
  for (const step of REQUIRED_STEPS) {
    const s = m.steps?.[step];
    if (!s || s.done !== true) fail.push(`${mPath}: step "${step}" is not attested done`);
    else if (!s.evidence || s.evidence.trim().length < 10) fail.push(`${mPath}: step "${step}" needs a real evidence line, not a stub`);
  }
  return fail;
}

// The sections the story's recipe requires, on its built page. Runs for retired and dossier
// manifests too; an unreadable manifest is reported by storyManifestFindings.
export function storyRecipeFindings(root, dist, { subject, story, manifestPath }) {
  const storyFile = join(dist, "events", subject, story, "index.html");
  const html = existsSync(storyFile) ? readFileSync(storyFile, "utf8") : null;
  const mPath = manifestPath || join(root, "checks/manifests", `${subject}--${story}.json`);
  let manifest = null;
  try { manifest = JSON.parse(readFileSync(mPath, "utf8")); } catch { return []; }
  return recipeFindings(root, mPath, manifest, html);
}

// Records every manifest holds, and the outlet records, for citation and record-chip checks.
export function recordIndex(root) {
  const manifestRecordIds = new Set();
  const manifestRecords = new Map();
  for (const filename of readdirSync(join(root, "checks/manifests")).filter((name) => name.endsWith(".json"))) {
    const manifest = JSON.parse(readFileSync(join(root, "checks/manifests", filename), "utf8"));
    for (const record of manifest.records ?? []) { manifestRecordIds.add(record.id); manifestRecords.set(record.id, record); }
  }
  const outletRecordData = JSON.parse(readFileSync(join(root, "src/data/news-records.json"), "utf8"));
  const outletByUrl = new Map(outletRecordData.records.map((record) => [record.url, record]));
  const outletById = new Map(outletRecordData.records.map((record) => [record.id, record]));
  return { manifestRecordIds, manifestRecords, outletRecordData, outletByUrl, outletById, citationRecords: new Map([...outletById, ...manifestRecords]) };
}

// An outlet cited in event prose links to its record page, not straight to the outlet.
export function outletLinkFindings(html, rel, outletByUrl) {
  const fail = [];
  const prose = html.replace(/<section[^>]*class="[^"]*revision-timeline[^"]*"[^>]*>[\s\S]*?<\/section>/g, "");
  for (const [url, record] of outletByUrl) if (prose.includes(`href="${url}`)) fail.push(`${rel}: outlet citation must link to /records/${record.id}/`);
  return fail;
}

// What the built story page shows: layer typing, Just the facts, reader copy, citations, and
// rendering defects (repeated source numbers, citations in headings, figure-only Just the facts).
export function storyPageFindings(html, route, citationRecords, root) {
  const fail = [...layerFindings(html, route)];
  if (html.includes("mode-switcher")) {
    for (const heading of emptyFactsSections(html)) fail.push(`${route}: "${heading}" is empty in Just the facts; cite its fact sentences one by one, or, when the page already lists every claim it cites, give its heading data-layer="narrative"`);
  }
  fail.push(...storyFindings(html, route));
  fail.push(...citationFindings(html, route, citationRecords, root));
  fail.push(...renderFindings(html, route));
  return fail;
}

// A saved copy exists for an outlet record and its record page links to it.
export function outletSavedCopyFindings(dist, record) {
  const page = join(dist, "records", record.id, "index.html");
  const savedCopy = join(dist, "records", "pins", record.id, "index.html");
  if (!existsSync(savedCopy)) return [`outlet record ${record.id} saved-copy page is missing from dist`];
  if (!existsSync(page) || !readFileSync(page, "utf8").includes(`href="/records/pins/${record.id}/"`)) return [`outlet record ${record.id} does not link to its saved copy`];
  return [];
}

// Subject modules whose standing values the series page prints, each tied to a sentence of its record.
export const STANDING_SUBJECTS = ["fed-rate.mjs", "jobs.mjs", "miami-cargo-crash.mjs", "missouri-house-map.mjs"];

export async function standingValueFindings(root, filename, manifestRecords) {
  const subjectPath = join(root, "src/data/subjects", filename);
  if (!existsSync(subjectPath)) return [];
  const fail = [];
  const { subject } = await import(pathToFileURL(subjectPath).href);
  for (const value of subject.current ?? []) {
    if (!value.record_id) continue;
    const record = manifestRecords.get(value.record_id);
    if (!record) { fail.push(`standing value ${value.label}: unknown record ${value.record_id}`); continue; }
    if (!value.source_sentence || !value.value) { fail.push(`standing value ${value.label}: needs value and source_sentence`); continue; }
    const text = readFileSync(join(root, record.text_path), "utf8").replace(/\s+/g, " ");
    const sentence = value.source_sentence.replace(/\s+/g, " ");
    if (!text.includes(sentence)) fail.push(`standing value ${value.label}: source sentence is absent from ${value.record_id}`);
    const sourceValue = value.source_value ?? value.value;
    if (!sentence.includes(sourceValue)) fail.push(`standing value ${value.label}: source sentence does not contain ${sourceValue}`);
    const sourceUnit = value.source_unit ?? (value.unit === "%" ? "percent" : value.unit);
    if (sourceUnit && !sentence.toLowerCase().includes(sourceUnit.toLowerCase())) fail.push(`standing value ${value.label}: source sentence does not contain unit ${sourceUnit}`);
  }
  return fail;
}
