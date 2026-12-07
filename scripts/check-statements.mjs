import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pull, root } from "./sources-r2.mjs";

const SOURCE_DIR = new URL("../data/sources/officials/", import.meta.url).pathname;
const EPISODE_DIR = new URL("../src/data/officials/marco-rubio/episodes/", import.meta.url).pathname;
const XPOSTS = new URL("../data/sources/officials/xpost_zika.jsonl", import.meta.url).pathname;
const normalize = (value) => value.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
function bodyPathFor(sidecarName, sidecar) {
  if (sidecar.stored_path) return join(root, sidecar.stored_path);
  const base = sidecarName.replace(/\.json$/, "");
  for (const extension of [".html", ".xml"]) {
    const path = join(SOURCE_DIR, `${base}${extension}`);
    if (existsSync(path)) return path;
  }
  throw new Error(`missing_source_body:${sidecarName}: expected .html or .xml`);
}
const sidecars = readdirSync(SOURCE_DIR).filter((name) => name.endsWith(".json")).map((name) => ({ name, sidecar: JSON.parse(readFileSync(join(SOURCE_DIR, name), "utf8")) }));
await pull(sidecars.map(({ sidecar }) => sidecar.stored_path).filter(Boolean));
const cache = sidecars.map(({ name, sidecar }) => ({ sidecar, text: normalize(readFileSync(bodyPathFor(name, sidecar), "utf8")) }));
const xPosts = readFileSync(XPOSTS, "utf8").trim().split("\n").map((line) => JSON.parse(line));
const errors = [];
for (const file of readdirSync(EPISODE_DIR).filter((name) => name.endsWith(".json"))) {
  const episode = JSON.parse(readFileSync(join(EPISODE_DIR, file), "utf8"));
  for (const statement of episode.statements) {
    if (statement.source_class === "x_post") {
      const post = xPosts.find((entry) => entry.source_url === statement.url);
      if (!post) { errors.push(`${episode.slug}: unfetched:${statement.url}`); continue; }
      if (!normalize(post.post_text).includes(normalize(statement.quote))) errors.push(`${episode.slug}: quote miss ${JSON.stringify(statement.quote)} in ${statement.url}`);
      continue;
    }
    const source = cache.find(({ sidecar }) => sidecar.url === statement.url || sidecar.archived_url === statement.url);
    if (!source) { errors.push(`${episode.slug}: unfetched:${statement.url}`); continue; }
    if (["congressional_record", "debate_transcript"].includes(statement.source_class) && !/\bRubio\b/i.test(source.text)) {
      errors.push(`${episode.slug}: wrong_document:${statement.url} does not contain Rubio`);
      continue;
    }
    for (const segment of statement.quote.split(/…|\.\.\./).map(normalize).filter(Boolean)) if (!source.text.includes(segment)) errors.push(`${episode.slug}: quote miss ${JSON.stringify(segment)} in ${statement.url}`);
  }
}
if (errors.length) throw new Error(`statement check failed:\n${errors.join("\n")}`);
console.log("statement check passed");
