import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "parse5";

const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;
const text = (node) => node.nodeName === "#text" ? node.value : (node.childNodes ?? []).map(text).join("");
const normalize = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const classes = (node) => (attr(node, "class") ?? "").split(/\s+/);
function* nodes(node) { yield node; for (const child of node.childNodes ?? []) yield* nodes(child); }

const sup = /<sup class="src-ref(?: src-ref-more)?"><a href="#src-(\d+)"[^>]*>\d+<\/a><\/sup>/g;

// Rendering defects a reader sees on the built story page.
export function renderFindings(html, route) {
  const fail = [];
  const parts = [...html.matchAll(sup)];
  for (let i = 0; i < parts.length;) {
    let j = i + 1;
    while (j < parts.length && /^\s*$/.test(html.slice(parts[j - 1].index + parts[j - 1][0].length, parts[j].index))) j++;
    const run = parts.slice(i, j).map((part) => part[1]);
    if (new Set(run).size < run.length) fail.push(`${route}: source numbers repeat in one run of citations (${run.join("")}); each source shows once where it first appears`);
    i = j;
  }
  const main = [...nodes(parse(html))].find((node) => node.tagName === "main");
  if (!main) return fail;
  for (const node of nodes(main)) {
    if (/^h[1-6]$/.test(node.tagName ?? "") && [...nodes(node)].some((child) => classes(child).includes("src-ref"))) {
      fail.push(`${route}: citation inside the heading "${normalize(text(node)).slice(0, 80)}"; a heading carries no source numbers (the headline names its claims in data-claims)`);
    }
  }
  for (const heading of visualOnlyFactsSections(main)) fail.push(`${route}: "${heading}" shows only figures in Just the facts; its story has prose whose facts are not listed there`);
  return fail;
}

// A section whose story view has prose but whose Just the facts view has only a figure, table or
// strip: the facts reader gets numbers with none of the section's statements. A claim is listed
// once per page, so a section whose cited claims are all listed elsewhere is not one of these.
export function visualOnlyFactsSections(main) {
  const flat = [];
  const listed = new Set();
  (function visit(node, layers, visual) {
    if (attr(node, "id") === "records" || ["script", "style"].includes(node.tagName)) return;
    const layer = attr(node, "data-layer");
    const inherited = layer ? [...layers, layer] : layers;
    const inVisual = visual || ["figure", "table", "svg"].includes(node.tagName) || classes(node).some((c) => /kpi|timeline|chart/.test(c));
    const story = !inherited.some((l) => l === "proof" || l === "claims");
    const facts = !inherited.some((l) => l === "narrative" || l === "proof");
    if (/^h[23]$/.test(node.tagName ?? "")) { flat.push({ heading: normalize(text(node)), level: Number(node.tagName[1]), facts }); return; }
    const cited = (attr(node, "data-claim") ?? "").split(" ").filter(Boolean);
    if (inherited.includes("claims")) for (const id of cited) listed.add(id);
    else if (cited.length && story && !facts) flat.push({ cited });
    if (node.nodeName === "#text" && normalize(node.value)) flat.push({ words: true, story, facts, visual: inVisual });
    for (const child of node.childNodes ?? []) visit(child, inherited, inVisual);
  })(main, [], false);
  const found = [];
  flat.forEach((item, i) => {
    if (!item.heading || !item.facts) return;
    const cited = [];
    let prose = false, factsVisual = false, factsText = false;
    for (const next of flat.slice(i + 1)) {
      if (next.heading && next.level <= item.level) break;
      if (next.cited) cited.push(...next.cited);
      if (!next.words) continue;
      prose ||= next.story && !next.visual && !next.facts;
      if (next.facts) { if (next.visual) factsVisual = true; else factsText = true; }
    }
    const repeats = cited.length > 0 && cited.every((id) => listed.has(id));
    if (prose && factsVisual && !factsText && !repeats) found.push(item.heading);
  });
  return found;
}

// The records list prints each source number in a fixed column; a number wider than the column
// wraps or runs into the title. Tabular digits at the list's 0.88rem take about 0.53rem each;
// the check allows 0.7rem a digit.
const REM_PER_DIGIT = 0.7;
export function recordsColumnFindings(dist, pages) {
  const css = existsSync(join(dist, "_astro")) ? readdirSync(join(dist, "_astro")).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(dist, "_astro", f), "utf8")).join("\n") : "";
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
    return [...css.matchAll(new RegExp(`(?:^|[}\\s,])${escaped}\\s*\\{([^}]*)\\}`, "g"))].map((m) => m[1]).join(";");
  };
  const rem = (body, prop) => { const m = body.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([\\d.]+)rem`)); return m ? Number(m[1]) : null; };
  const number = rule(".src-n"), item = rule("ol.src-list li");
  const width = rem(number, "width"), indent = rem(item, "padding-left");
  const widest = Math.max(0, ...pages.map(({ html }) => Math.max(0, ...[...html.matchAll(/<span class="src-n"[^>]*>(\d+)<\/span>/g)].map((m) => m[1].length))));
  if (!widest) return [];
  const fail = [];
  if (!/white-space\s*:\s*nowrap/.test(number)) fail.push("records list: .src-n must not wrap (white-space: nowrap)");
  if (width == null || width < widest * REM_PER_DIGIT) fail.push(`records list: .src-n is ${width ?? "?"}rem wide; source numbers of ${widest} digits need ${(widest * REM_PER_DIGIT).toFixed(1)}rem`);
  if (indent == null || width == null || indent < width) fail.push(`records list: ol.src-list li indents ${indent ?? "?"}rem, less than the ${width ?? "?"}rem number column, so numbers run into titles`);
  return fail;
}

// A manifest that names a recipe must show every section the recipe requires for the story's
// stage. A page marks a section with data-recipe-section="<id>" (or carries it as the element's id).
export function recipeFindings(root, mPath, manifest, html) {
  if (!manifest.recipe) return [];
  const file = join(root, "recipes", `${manifest.recipe}.json`);
  if (!existsSync(file)) return [`${mPath}: recipe "${manifest.recipe}" is not in recipes/`];
  const recipe = JSON.parse(readFileSync(file, "utf8"));
  const stage = manifest.recipe_stage;
  if (recipe.stages && !recipe.stages.includes(stage)) return [`${mPath}: recipe_stage must be one of ${recipe.stages.join(", ")} for recipe ${manifest.recipe}`];
  if (!html) return [`${mPath}: no built page to check against recipe ${manifest.recipe}`];
  const doc = parse(html);
  const fail = [];
  for (const section of recipe.sections) {
    if (!section.required || (section.stages && !section.stages.includes(stage))) continue;
    const node = [...nodes(doc)].find((n) => attr(n, "data-recipe-section") === section.id || attr(n, "id") === section.id);
    if (!node) fail.push(`${mPath}: recipe ${manifest.recipe}${stage ? ` (${stage})` : ""} requires the section "${section.kicker}" (${section.id}); mark it data-recipe-section="${section.id}"`);
    else if (normalize(text(node)).split(" ").length < 15) fail.push(`${mPath}: the "${section.id}" section is nearly empty`);
    else if (section.needs && ![...nodes(node)].some((n) => section.needs.some((c) => classes(n).includes(c)))) fail.push(`${mPath}: the "${section.id}" section has none of ${section.needs.join(", ")}`);
  }
  return fail;
}
