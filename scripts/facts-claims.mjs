#!/usr/bin/env node
// Just the facts lists the page's own claims: on a page with a claim ledger, each claim its
// paragraphs cite; otherwise each cited sentence of the story prose, under the heading it sits
// in, without the text after the last citation.
// Built from the narrative paragraphs and list items after astro build; the lists are typed
// "claims" and show only in Just the facts.
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "parse5";
import { readingPages, claimText } from './article-pages.mjs';
import { mergeCites } from './merge-cites.mjs';

const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;

function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}

// Split an element's inner HTML into claims. A claim ends where sentence-ending punctuation
// (with any closing quote) is followed by its citation markers: the page cites each fact
// sentence where it ends, so the citation marks the boundary and no abbreviation has to be
// guessed at. Uncited sentences before a cited one stay with it; text after the last
// citation is not a claim. Punctuation inside a tag, attribute or nested markup never ends one.
export function claims(html) {
  const parts = [];
  let start = 0;
  const re = /([.!?][”"’)]?)((?:\s*<sup class="src-ref[^"]*">[\s\S]*?<\/sup>)+)/g;
  let m;
  while ((m = re.exec(html))) {
    const head = html.slice(0, m.index);
    if (head.lastIndexOf("<") > head.lastIndexOf(">") || openTags(head) > 0) continue;
    parts.push(html.slice(start, m.index + m[0].length).trim());
    start = m.index + m[0].length;
  }
  return parts.filter(Boolean);
}

function openTags(html) {
  let depth = 0;
  for (const [t] of html.matchAll(/<\/?[a-zA-Z][^>]*>/g)) {
    if (/^<sup class="src-ref[ "]/.test(t) || t === "</sup>" || /^<\/?a[\s>]/.test(t) || /\/>$/.test(t) || /^<(br|img|wbr)\b/i.test(t)) continue;
    depth += t.startsWith("</") ? -1 : 1;
  }
  return depth;
}

// On a page that cites a claim ledger, Just the facts lists the claims themselves, in the
// ledger's words with their status and scope, each with the citations the paragraph gave it.
// A finding is a conclusion, not a fact: says answers null for it, and the claims it rests on are
// listed in its place, since its citations name them.
export function ledgerClaims(inner, says, seen = new Set()) {
  const byClaim = new Map();
  for (const [sup] of inner.matchAll(/<sup class="src-ref[^"]*">[\s\S]*?<\/sup>/g)) {
    const ids = ((sup.match(/data-claim="([^"]*)"/) || [])[1] ?? "").split(" ").filter(Boolean);
    const plain = sup.replace('class="src-ref src-ref-more"', 'class="src-ref"');
    for (const id of new Set(ids)) if (says(id) !== null && !seen.has(id)) byClaim.set(id, [...(byClaim.get(id) ?? []), plain]);
  }
  for (const id of byClaim.keys()) seen.add(id);
  const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return [...byClaim].map(([id, sups]) =>
    escape(says(id)) + sups.map((s, i) => (i ? s.replace('class="src-ref"', 'class="src-ref src-ref-more"') : s)).join(""));
}

export function factsClaims(html, says = null) {
  if (/data-layer="claims"(?! data-facts)/.test(html)) return html;
  const doc = parse(html, { sourceCodeLocationInfo: true });
  const main = [...walk(doc)].find((n) => n.tagName === "main" && attr(n, "id") === "story-root");
  if (!main) return html;
  const edits = [];
  // A claim is listed once per page: in the first facts-only list the author put it in, otherwise
  // where it is first cited. Each explanation's evidence and verdict lists stand on their own.
  const listed = new Set();
  for (const node of walk(main)) {
    if (attr(node, "data-facts") === undefined) continue;
    const rows = [...walk(node)].filter((n) => n.tagName === "li");
    const repeats = rows.filter((row) => {
      const ids = [...walk(row)].flatMap((a) => (attr(a, "data-claim") ?? "").split(" ")).filter(Boolean);
      const repeat = ids.length > 0 && ids.every((id) => listed.has(id));
      for (const id of ids) listed.add(id);
      return repeat;
    });
    for (const { sourceCodeLocation: at } of repeats.length === rows.length ? [node] : repeats) edits.push({ at: at.startOffset, to: at.endOffset, text: "" });
  }
  let seen = listed;
  for (const node of walk(main)) {
    const cls = (attr(node, "class") ?? "").split(" ");
    if (node.tagName === "h2") seen = listed;
    if (cls.includes("xl-item") || cls.includes("xl-label")) seen = new Set();
    if (!["p", "li"].includes(node.tagName) || attr(node, "data-layer") !== "narrative") continue;
    const loc = node.sourceCodeLocation;
    const inner = html.slice(loc.startTag.endOffset, loc.endTag.startOffset).replace(/<div class="work-evidence"[\s\S]*$/, "");
    const found = says ? ledgerClaims(inner, says, seen) : claims(inner);
    for (const id of seen) listed.add(id);
    if (!found.length) continue;
    const items = found.map((s) => `<li>${s}</li>`).join("");
    edits.push({
      at: loc.endOffset,
      to: loc.endOffset,
      text: node.tagName === "p"
        ? `<ul class="claim-list" data-layer="claims">${items}</ul>`
        : found.map((s) => `<li class="claim" data-layer="claims">${s}</li>`).join(""),
    });
  }
  let out = html;
  for (const { at, to, text } of edits.sort((a, b) => b.at - a.at || b.to - a.to)) out = out.slice(0, at) + text + out.slice(to);
  // Claims listed together can share a record; their citations merge as the story's do.
  return edits.length ? mergeCites(out) : out;
}


if (import.meta.url === `file://${process.argv[1]}`) {
  let n = 0;
  for (const { file, claims: pageClaims } of readingPages({ input: process.argv[2] })) {
    const html = readFileSync(file, "utf8");
    const says = claimText(pageClaims, file);
    const next = factsClaims(html, says);
    if (next !== html) { writeFileSync(file, next); n++; }
  }
  console.log(`facts-claims: ${n} page(s) list their claims in Just the facts`);
}
