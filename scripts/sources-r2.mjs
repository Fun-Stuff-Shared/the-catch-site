// Saved sources live in the catch-sources bucket under sha256/<hex>, not in git. Git keeps a pointer beside
// where each file belongs, data/sources/<path>.sha256, holding "<sha256> <bytes>"; the file itself is
// gitignored and is put back at <path> by `pull`, checked against its hash, so every reader finds the same
// bytes at the same path it always used. On this machine fetched and stored bytes are also kept in a shared
// cache outside the repo, CATCH_SOURCES_CACHE (default /Volumes/4/tmp/catch-sources-cache), so a new
// worktree fills from disk and only goes to storage for what the cache lacks.
// usage: node scripts/sources-r2.mjs pull [--skip-media] [<path>...]
//                                       (no paths: every pointer under data/sources; --skip-media leaves out
//                                       documents, images, audio and video, which pages show only by size)
//        node scripts/sources-r2.mjs store <path>...     store files and write their pointers
//        node scripts/sources-r2.mjs adopt               store every file git still tracks under data/sources
//                                                        and untrack it, leaving its pointer (resumable)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { constants, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { AwsClient } from "aws4fetch";
import { KINDS } from "../src/lib/saved-text.mjs";

export const root = fileURLToPath(new URL("..", import.meta.url));
export const SOURCES = "data/sources";
export const SUFFIX = ".sha256";
const BUCKET_URL = "https://212dd811a7eecb00d4e98febf085486e.r2.cloudflarestorage.com/catch-sources";
const POINTER = /^([0-9a-f]{64}) (\d+)$/;
// A page shows a file of these kinds by its size and its separate text version.
export const MEDIA = new Set(Object.keys(KINDS));
const TYPES = { ".pdf": "application/pdf", ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8", ".json": "application/json", ".jsonl": "application/json", ".xml": "application/xml", ".md": "text/markdown; charset=utf-8",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif",
  ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".opus": "audio/ogg", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

// A source path is repo-relative, under data/sources, and not itself a pointer.
function sourcePath(path) {
  const normal = String(path ?? "").replace(/^\.\//, "");
  if (!normal.startsWith(`${SOURCES}/`) || normal.split("/").includes("..") || normal.endsWith(SUFFIX)) throw new Error(`${path} is not a saved source path under ${SOURCES}/`);
  return normal;
}

export function readPointer(path, base = root) {
  const file = join(base, `${sourcePath(path)}${SUFFIX}`);
  if (!existsSync(file)) return null;
  const m = POINTER.exec(readFileSync(file, "utf8").trim());
  if (!m) throw new Error(`${path}${SUFFIX} does not hold a sha256 and a size`);
  return { hex: m[1], size: Number(m[2]) };
}

const pointerText = (bytes) => `${sha256(bytes)} ${bytes.length}\n`;

// Every source that has a pointer, by the path it belongs at.
export function pointers(base = root) {
  const found = [];
  const walk = (dir) => {
    if (!existsSync(join(base, dir))) return;
    for (const entry of readdirSync(join(base, dir), { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(SUFFIX)) found.push(path.slice(0, -SUFFIX.length));
    }
  };
  walk(SOURCES);
  return found.sort();
}

// Keys come from the environment (the Cloudflare build sets them); on a machine with setec they are read from there.
function client(access) {
  const env = process.env;
  const named = access === "write" ? ["CATCH_SOURCES_WRITE_ACCESS_KEY", "CATCH_SOURCES_WRITE_SECRET_KEY"] : ["CATCH_SOURCES_ACCESS_KEY", "CATCH_SOURCES_SECRET_KEY"];
  let [accessKeyId, secretAccessKey] = named.map((name) => env[name]);
  if (!accessKeyId || !secretAccessKey) {
    const setec = (name) => execFileSync("setec", ["get", name], {
      encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
      env: { ...env, SETEC_SERVER: env.SETEC_SERVER ?? "https://secrets.tailb77c8a.ts.net", PATH: `${env.HOME}/.local/bin:${env.PATH}` },
    }).trim();
    const kind = access === "write" ? "WRITE" : "READ";
    try {
      accessKeyId = setec(`agents/catch-site/SOURCES_R2_${kind}_ACCESS_KEY`);
      secretAccessKey = setec(`agents/catch-site/SOURCES_R2_${kind}_SECRET_KEY`);
    } catch (error) {
      throw new Error(`no ${access} key for saved sources: set ${named.join(" and ")}, or reach setec (${error.message.split("\n")[0]})`);
    }
  }
  return new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto" });
}

// Storage gzips text for a client that accepts it, and then reports no length; ask for the bytes as stored.
const IDENTITY = { "accept-encoding": "identity" };
const objectUrl = (hex) => `${(process.env.CATCH_SOURCES_URL ?? BUCKET_URL).replace(/\/$/, "")}/sha256/${hex}`;

// Rate limits and server errors pass; any other refusal is the answer.
export const transient = (status) => status === 429 || status >= 500;

async function retrying(action) {
  for (let attempt = 1; ; attempt++) {
    try { return await action(); }
    catch (error) { if (attempt >= 3 || error.final) throw error; await new Promise((resolve) => setTimeout(resolve, 1000 * attempt)); }
  }
}

async function eachLimited(items, limit, work) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await work(items[next++]);
  }));
}

async function download(s3, hex, label) {
  const bytes = await retrying(async () => {
    const response = await s3.fetch(objectUrl(hex), { headers: IDENTITY });
    if (!response.ok) throw Object.assign(new Error(`${label}: storage answered ${response.status}`), { final: !transient(response.status) });
    return Buffer.from(await response.arrayBuffer());
  });
  if (sha256(bytes) !== hex) throw new Error(`${label}: the stored copy does not match its pointer`);
  return bytes;
}

const cacheDir = () => process.env.CATCH_SOURCES_CACHE ?? (existsSync("/Volumes/4/tmp") ? "/Volumes/4/tmp/catch-sources-cache" : null);
const cached = (hex) => cacheDir() && join(cacheDir(), "sha256", hex);

function writeAtomic(target, bytesOrSource) {
  mkdirSync(dirname(target), { recursive: true });
  const temporary = `${target}.${process.pid}.${Math.random().toString(36).slice(2)}.part`;
  // On APFS a copy from the cache is a clone: no second copy of the bytes on disk.
  if (typeof bytesOrSource === "string") copyFileSync(bytesOrSource, temporary, constants.COPYFILE_FICLONE);
  else writeFileSync(temporary, bytesOrSource);
  renameSync(temporary, target);
}

function remember(hex, bytes) {
  const file = cached(hex);
  if (file && !existsSync(file)) writeAtomic(file, bytes);
}

// The cache is checked like storage is: a copy that does not match its name is ignored and refetched.
function fromCache(hex) {
  const file = cached(hex);
  return file && existsSync(file) && sha256(readFileSync(file)) === hex ? file : null;
}

// A file in place that matches its pointer stays; a missing one, or one an updated pointer left stale,
// is fetched by hash, checked, then moved in.
export async function pull(paths = pointers(), { base = root, concurrency = 8, skipMedia = false } = {}) {
  let fetched = 0, present = 0, replaced = 0, fromDisk = 0, s3;
  const wanted = paths.filter((path) => !skipMedia || !MEDIA.has(extname(path).toLowerCase())).map((path) => {
    const normal = sourcePath(path);
    const pointer = readPointer(normal, base);
    if (!pointer) throw new Error(`${normal} has no pointer (${normal}${SUFFIX})`);
    return { path: normal, hex: pointer.hex };
  });
  await eachLimited(wanted, concurrency, async ({ path, hex }) => {
    const local = join(base, path);
    const stale = existsSync(local);
    if (stale && sha256(readFileSync(local)) === hex) { present++; return; }
    if (stale) replaced++;
    const hit = fromCache(hex);
    if (hit) { writeAtomic(local, hit); fromDisk++; return; }
    s3 ??= client("read");
    const bytes = await download(s3, hex, path);
    remember(hex, bytes);
    writeAtomic(local, bytes);
    fetched++;
  });
  return { pointers: wanted.length, ...(skipMedia ? { skipped: paths.length - wanted.length } : {}), present, cached: fromDisk, fetched, replaced };
}

// Content addressed, so an object is only ever created, never replaced: the PUT is conditional on the key
// being absent, and storage refuses it (412) when another writer got there first. Either way the stored
// bytes are read back and hashed before the pointer is written.
async function upload(s3, hex, bytes, label, type) {
  const url = objectUrl(hex);
  const response = await retrying(async () => {
    const answer = await s3.fetch(url, { method: "PUT", body: bytes, headers: { "if-none-match": "*", "content-type": type } });
    if (!answer.ok && answer.status !== 412 && !transient(answer.status)) throw Object.assign(new Error(`${label}: storage refused the upload (${answer.status}): ${(await answer.text()).slice(0, 200)}`), { final: true });
    if (transient(answer.status)) throw new Error(`${label}: storage answered ${answer.status}`);
    return answer;
  });
  const check = await retrying(async () => {
    const answer = await s3.fetch(url, { headers: IDENTITY });
    if (!answer.ok) throw Object.assign(new Error(`${label}: reading the upload back answered ${answer.status}`), { final: !transient(answer.status) });
    return Buffer.from(await answer.arrayBuffer());
  });
  if (sha256(check) !== hex) throw new Error(`${label}: the stored object does not match its hash${response.status === 412 ? " (it was there before this upload and was not replaced)" : ""}`);
  return response.status === 412 ? "already" : "stored";
}

// Stores each file and writes its pointer. A file whose pointer already names its bytes is left alone,
// so a rerun after an interruption only does what is left.
export async function store(paths, { base = root, concurrency = 8, log = () => {} } = {}) {
  const counts = { stored: 0, already: 0, current: 0 };
  let s3, done = 0;
  await eachLimited(paths.map(sourcePath), concurrency, async (path) => {
    const bytes = readFileSync(join(base, path));
    const hex = sha256(bytes);
    if (readPointer(path, base)?.hex === hex) counts.current++;
    else {
      s3 ??= client("write");
      counts[await upload(s3, hex, bytes, path, TYPES[extname(path).toLowerCase()] ?? "application/octet-stream")]++;
      remember(hex, bytes);
      writeFileSync(join(base, `${path}${SUFFIX}`), pointerText(bytes));
    }
    if (++done % 250 === 0) log(`${done}/${paths.length}`);
  });
  return counts;
}

const git = (base, ...args) => execFileSync("git", ["-C", base, ...args], { encoding: "buffer", maxBuffer: 1 << 28 });

// Turns files git still tracks under data/sources into pointers: stores each, then untracks it and stages
// its pointer. The working copies stay as the local cache.
export async function adopt({ base = root, log = console.error } = {}) {
  const tracked = git(base, "ls-files", "-z", "--", SOURCES).toString().split("\0").filter((path) => path && !path.endsWith(SUFFIX));
  if (!tracked.length) return { tracked: 0 };
  const counts = await store(tracked, { base, log });
  for (let i = 0; i < tracked.length; i += 500) {
    const batch = tracked.slice(i, i + 500);
    git(base, "rm", "-q", "--cached", "--", ...batch);
    git(base, "add", "-f", "--", ...batch.map((path) => `${path}${SUFFIX}`));
  }
  return { tracked: tracked.length, ...counts };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [command, ...paths] = process.argv.slice(2);
  try {
    if (command === "pull") {
      const skipMedia = paths[0] === "--skip-media";
      const named = skipMedia ? paths.slice(1) : paths;
      console.log(JSON.stringify(await pull(named.length ? named : pointers(), { skipMedia })));
    }
    else if (command === "store" && paths.length) console.log(JSON.stringify(await store(paths)));
    else if (command === "adopt" && !paths.length) console.log(JSON.stringify(await adopt()));
    else { console.error("usage: sources-r2.mjs pull [<path>...] | store <path>... | adopt"); process.exitCode = 2; }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
