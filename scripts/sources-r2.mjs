// Saved sources admitted since the move to object storage live in the catch-sources bucket under
// sha256/<hex>, not in git. A record points at one by a path of the form data/sources/r2/<hex>.<ext>,
// where <hex> is the sha256 of the file's bytes; that folder is gitignored and is the local cache.
// `pull` puts every pointed-at file in place before anything reads it, checking each against its hash;
// `put` stores files the admit step wrote there.
// usage: node scripts/sources-r2.mjs pull [<path>...]   (no paths: every pointer in checks/manifests/ and src/data/)
//        node scripts/sources-r2.mjs put <path>...
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { AwsClient } from "aws4fetch";

export const root = fileURLToPath(new URL("..", import.meta.url));
export const DIR = "data/sources/r2";
const BUCKET_URL = "https://212dd811a7eecb00d4e98febf085486e.r2.cloudflarestorage.com/catch-sources";
const POINTER = /data\/sources\/r2\/([0-9a-f]{64})(\.[A-Za-z0-9]+)/g;
const TYPES = { ".pdf": "application/pdf", ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8", ".json": "application/json", ".xml": "application/xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".opus": "audio/ogg" };

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

export function isPointer(path) {
  return new RegExp(`^${POINTER.source}$`).test(path ?? "");
}

// Every pointer named in the manifests, ledgers and data modules the site and its checks read.
export function pointers(base = root) {
  const found = new Set();
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(json|jsonl|mjs|md)$/.test(entry.name)) for (const m of readFileSync(path, "utf8").matchAll(POINTER)) found.add(m[0]);
    }
  };
  for (const dir of ["checks/manifests", "src/data"]) walk(join(base, dir));
  return [...found].sort();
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

// A file already in place is checked against its name; a missing one is fetched, checked, then moved in.
export async function pull(paths = pointers(), { base = root } = {}) {
  let fetched = 0, present = 0, s3;
  for (const path of paths) {
    const m = new RegExp(`^${POINTER.source}$`).exec(path);
    if (!m) throw new Error(`${path} is not a saved-source pointer (${DIR}/<sha256>.<ext>)`);
    const [, hex] = m;
    const local = join(base, path);
    if (existsSync(local)) {
      if (sha256(readFileSync(local)) !== hex) throw new Error(`${path}: the local copy does not match its hash; delete it and pull again`);
      present++;
      continue;
    }
    s3 ??= client("read");
    const bytes = await retrying(async () => {
      const response = await s3.fetch(objectUrl(hex), { headers: IDENTITY });
      if (!response.ok) throw Object.assign(new Error(`${path}: storage answered ${response.status}`), { final: !transient(response.status) });
      return Buffer.from(await response.arrayBuffer());
    });
    if (sha256(bytes) !== hex) throw new Error(`${path}: the stored copy does not match its hash`);
    mkdirSync(join(base, DIR), { recursive: true });
    const temporary = `${local}.${process.pid}.part`;
    writeFileSync(temporary, bytes);
    renameSync(temporary, local);
    fetched++;
  }
  return { pointers: paths.length, present, fetched };
}

// Content addressed, so an object is only ever created, never replaced: the PUT is conditional on the key
// being absent, and storage refuses it (412) when another writer got there first. Either way the stored
// bytes are read back and hashed before the caller may record a pointer to them.
export async function put(paths, { base = root } = {}) {
  const s3 = client("write");
  let stored = 0, already = 0;
  for (const path of paths) {
    const m = new RegExp(`^${POINTER.source}$`).exec(path);
    if (!m) throw new Error(`${path} is not a saved-source pointer (${DIR}/<sha256>.<ext>)`);
    const bytes = readFileSync(join(base, path));
    if (sha256(bytes) !== m[1]) throw new Error(`${path}: the file does not match its hash`);
    const url = objectUrl(m[1]);
    const response = await retrying(async () => {
      const answer = await s3.fetch(url, { method: "PUT", body: bytes, headers: { "if-none-match": "*", "content-type": TYPES[extname(path).toLowerCase()] ?? "application/octet-stream" } });
      if (!answer.ok && answer.status !== 412 && !transient(answer.status)) throw Object.assign(new Error(`${path}: storage refused the upload (${answer.status}): ${(await answer.text()).slice(0, 200)}`), { final: true });
      if (transient(answer.status)) throw new Error(`${path}: storage answered ${answer.status}`);
      return answer;
    });
    const check = await retrying(async () => {
      const answer = await s3.fetch(url, { headers: IDENTITY });
      if (!answer.ok) throw new Error(`${path}: reading the upload back answered ${answer.status}`);
      return Buffer.from(await answer.arrayBuffer());
    });
    if (sha256(check) !== m[1]) throw new Error(`${path}: the stored object does not match its hash${response.status === 412 ? " (it was there before this upload and was not replaced)" : ""}`);
    if (response.status === 412) already++;
    else stored++;
  }
  return { stored, already };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [command, ...paths] = process.argv.slice(2);
  try {
    if (command === "pull") console.log(JSON.stringify(await pull(paths.length ? paths : pointers())));
    else if (command === "put" && paths.length) console.log(JSON.stringify(await put(paths)));
    else { console.error("usage: sources-r2.mjs pull [<path>...] | put <path>..."); process.exitCode = 2; }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
