#!/usr/bin/env node
// Writes src/data/officials/marco-rubio/corpus.json from the Rubio corpus's speaking-event
// manifest, so the figure page's coverage counts change in one place when the corpus grows.
// Usage: node scripts/rubio-corpus-counts.mjs [corpus root, default /Volumes/4/CF/rubio-corpus]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] ?? "/Volumes/4/CF/rubio-corpus";
const out = "src/data/officials/marco-rubio/corpus.json";
const previous = JSON.parse(readFileSync(out, "utf8"));
const rows = readFileSync(join(root, "events/manifest.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
const families = {};
let words = 0;
const floorYears = [];
for (const row of rows) {
  families[row.family] = (families[row.family] ?? 0) + 1;
  words += row.rubio_words ?? 0;
  if (row.family === "floor" && row.date) floorYears.push(Number(row.date.slice(0, 4)));
}
const next = {
  ...previous,
  counted: new Date().toISOString().slice(0, 10),
  events: rows.length,
  rubio_words: words,
  families,
  floor_years: floorYears.length ? [Math.min(...floorYears), Math.max(...floorYears)] : null,
};
writeFileSync(out, `${JSON.stringify(next, null, 2)}\n`);
console.log(`${out}: ${rows.length} events, ${words} Rubio words`);
