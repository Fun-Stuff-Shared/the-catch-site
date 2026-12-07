import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { adopt, pointers, pull, readPointer, store, transient } from "./sources-r2.mjs";

const hex = (bytes) => createHash("sha256").update(bytes).digest("hex");
const pdf = Buffer.from("%PDF-1.7 stored source\n");
const text = Buffer.from("Whether the Second and Fourteenth Amendments guarantee the right.\n");
const pdfPath = "data/sources/ar-15-bans/qp.pdf";
const textPath = "data/sources/ar-15-bans/qp.txt";

const pointer = (bytes) => `${hex(bytes)} ${bytes.length}\n`;
const write = (base, path, bytes) => { mkdirSync(dirname(join(base, path)), { recursive: true }); writeFileSync(join(base, path), bytes); };

function site(t) {
  const base = mkdtempSync(join(tmpdir(), "sources-r2-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  return base;
}

function pointed(base) {
  write(base, `${pdfPath}.sha256`, pointer(pdf));
  write(base, `${textPath}.sha256`, pointer(text));
  return base;
}

async function storage(t, objects = new Map()) {
  const log = [];
  const server = createServer((request, response) => {
    log.push(`${request.method} ${request.url}`);
    const key = request.url.replace(/^\/bucket\/sha256\//, "");
    if (request.method === "PUT") {
      const chunks = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => {
        if (request.headers["if-none-match"] === "*" && objects.has(key)) { response.statusCode = 412; response.end(); return; }
        objects.set(key, Buffer.concat(chunks));
        log.push(`WRITE ${key}`);
        response.end();
      });
      return;
    }
    const body = objects.get(key);
    if (!body) { response.statusCode = 404; response.end(); return; }
    response.end(body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const cache = mkdtempSync(join(tmpdir(), "sources-cache-"));
  t.after(() => rmSync(cache, { recursive: true, force: true }));
  const saved = { ...process.env };
  Object.assign(process.env, {
    CATCH_SOURCES_URL: `http://127.0.0.1:${server.address().port}/bucket`, CATCH_SOURCES_CACHE: cache,
    CATCH_SOURCES_ACCESS_KEY: "read", CATCH_SOURCES_SECRET_KEY: "read",
    CATCH_SOURCES_WRITE_ACCESS_KEY: "write", CATCH_SOURCES_WRITE_SECRET_KEY: "write",
  });
  t.after(() => { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); });
  return { objects, log, cache, gets: () => log.filter((line) => line.startsWith("GET")).length, writes: () => log.filter((line) => line.startsWith("WRITE")).length };
}

test("pointers are the .sha256 files under data/sources, named by the path they belong at", (t) => {
  const base = pointed(site(t));
  write(base, "data/sources/ar-15-bans/raw.html", "<p>");
  assert.deepEqual(pointers(base), [pdfPath, textPath]);
  assert.deepEqual(readPointer(pdfPath, base), { hex: hex(pdf), size: pdf.length });
  write(base, `${pdfPath}.sha256`, `${hex(pdf)}\n`);
  assert.throws(() => readPointer(pdfPath, base), /does not hold a sha256 and a size/);
  assert.throws(() => readPointer("data/sources/../package.json", base), /not a saved source path/);
});

test("pull puts each file back at its path, checked, and fills the shared cache", async (t) => {
  const base = pointed(site(t));
  const s = await storage(t, new Map([[hex(pdf), pdf], [hex(text), text]]));
  assert.deepEqual(await pull(pointers(base), { base }), { pointers: 2, present: 0, cached: 0, fetched: 2, replaced: 0 });
  assert.deepEqual(readFileSync(join(base, pdfPath)), pdf);
  assert.deepEqual(readFileSync(join(s.cache, "sha256", hex(pdf))), pdf);
  assert.deepEqual(await pull(pointers(base), { base }), { pointers: 2, present: 2, cached: 0, fetched: 0, replaced: 0 });
  assert.equal(s.gets(), 2);
});

test("a new worktree fills from the cache without going to storage, and a bad cache copy is refetched", async (t) => {
  const first = pointed(site(t));
  const s = await storage(t, new Map([[hex(pdf), pdf], [hex(text), text]]));
  await pull(pointers(first), { base: first });
  const second = pointed(site(t));
  assert.deepEqual(await pull(pointers(second), { base: second }), { pointers: 2, present: 0, cached: 2, fetched: 0, replaced: 0 });
  assert.deepEqual(readFileSync(join(second, textPath)), text);
  assert.equal(s.gets(), 2);
  writeFileSync(join(s.cache, "sha256", hex(pdf)), "corrupt");
  const third = pointed(site(t));
  assert.equal((await pull([pdfPath], { base: third })).fetched, 1);
  assert.deepEqual(readFileSync(join(third, pdfPath)), pdf);
});

test("the build's pull leaves out media, which pages show by the size in the pointer", async (t) => {
  const base = pointed(site(t));
  const s = await storage(t, new Map([[hex(pdf), pdf], [hex(text), text]]));
  assert.deepEqual(await pull(pointers(base), { base, skipMedia: true }), { pointers: 1, skipped: 1, present: 0, cached: 0, fetched: 1, replaced: 0 });
  assert.ok(!existsSync(join(base, pdfPath)));
  assert.equal(s.gets(), 1);
  const { savedText } = await import("../src/lib/saved-text.mjs");
  const saved = savedText({ pinned_path: pdfPath, text_path: textPath }, base);
  assert.equal(saved.text, text.toString());
  assert.match(saved.note, new RegExp(`PDF document of ${(pdf.length / 1e6).toFixed(1).replace(/\.0$/, "")} MB`));
  write(base, pdfPath, "an older, longer capture of the same document");
  assert.deepEqual(savedText({ pinned_path: pdfPath, text_path: textPath }, base), saved, "a stale skipped file never sets the size");
  await pull([pdfPath], { base });
  assert.deepEqual(savedText({ pinned_path: pdfPath, text_path: textPath }, base), saved);
});

test("a file an updated pointer left stale is replaced", async (t) => {
  const base = pointed(site(t));
  await storage(t, new Map([[hex(pdf), pdf]]));
  write(base, pdfPath, "an older capture");
  assert.equal((await pull([pdfPath], { base })).replaced, 1);
  assert.deepEqual(readFileSync(join(base, pdfPath)), pdf);
});

test("pull refuses a stored copy that does not match its pointer and writes nothing", async (t) => {
  const base = pointed(site(t));
  const s = await storage(t, new Map([[hex(pdf), Buffer.from("%PDF-1.7 altered\n")]]));
  await assert.rejects(pull([pdfPath], { base }), /does not match its pointer/);
  assert.ok(!existsSync(join(base, pdfPath)));
  assert.ok(!existsSync(join(s.cache, "sha256", hex(pdf))));
});

test("pull names a missing object and a path with no pointer", async (t) => {
  const base = pointed(site(t));
  await storage(t);
  await assert.rejects(pull([pdfPath], { base }), /storage answered 404/);
  await assert.rejects(pull(["data/sources/ar-15-bans/none.pdf"], { base }), /has no pointer/);
});

test("store uploads once, writes the pointer, and a rerun does nothing", async (t) => {
  const base = site(t);
  const s = await storage(t);
  write(base, pdfPath, pdf);
  assert.deepEqual(await store([pdfPath], { base }), { stored: 1, already: 0, current: 0 });
  assert.equal(readFileSync(join(base, `${pdfPath}.sha256`), "utf8"), pointer(pdf));
  assert.deepEqual(s.objects.get(hex(pdf)), pdf);
  assert.deepEqual(await store([pdfPath], { base }), { stored: 0, already: 0, current: 1 });
  assert.equal(s.writes(), 1);
});

test("store never replaces an existing object, and leaves no pointer when what is stored does not match", async (t) => {
  for (const wrong of [Buffer.from("short"), Buffer.alloc(pdf.length, 0x41)]) {
    const base = site(t);
    const s = await storage(t, new Map([[hex(pdf), wrong]]));
    write(base, pdfPath, pdf);
    await assert.rejects(store([pdfPath], { base }), /stored object does not match its hash \(it was there before/);
    assert.deepEqual(s.objects.get(hex(pdf)), wrong);
    assert.ok(!existsSync(join(base, `${pdfPath}.sha256`)));
  }
});

test("two writers of the same bytes store them once", async (t) => {
  const base = site(t);
  const s = await storage(t);
  write(base, pdfPath, pdf);
  write(base, "data/sources/coverage/same.pdf", pdf);
  const results = await Promise.all([store([pdfPath], { base }), store(["data/sources/coverage/same.pdf"], { base })]);
  assert.equal(results.reduce((n, r) => n + r.stored, 0), 1);
  assert.equal(results.reduce((n, r) => n + r.already, 0), 1);
  assert.equal(s.writes(), 1);
});

test("adopt turns tracked source files into pointers, keeps the files as cache, and resumes", async (t) => {
  const base = site(t);
  const s = await storage(t);
  const git = (...args) => execFileSync("git", ["-C", base, ...args], { encoding: "utf8" });
  git("init", "-q");
  write(base, ".gitignore", "data/sources/**\n!data/sources/**/\n!data/sources/**/*.sha256\n");
  write(base, pdfPath, pdf);
  write(base, textPath, text);
  git("add", "-f", ".gitignore", pdfPath, textPath);
  write(base, `${pdfPath}.sha256`, pointer(pdf));
  assert.deepEqual(await adopt({ base, log: () => {} }), { tracked: 2, stored: 1, already: 0, current: 1 });
  assert.deepEqual(git("ls-files", "data/sources").trim().split("\n"), [`${pdfPath}.sha256`, `${textPath}.sha256`]);
  assert.deepEqual(readFileSync(join(base, pdfPath)), pdf);
  assert.ok(!s.objects.has(hex(pdf)), "a file whose pointer already named it is not uploaded again");
  assert.deepEqual(await adopt({ base, log: () => {} }), { tracked: 0 });
});

test("rate limits and server errors are retried; other refusals are not", () => {
  assert.deepEqual([429, 500, 503].map(transient), [true, true, true]);
  assert.deepEqual([403, 404, 412].map(transient), [false, false, false]);
});

test("adopt interrupted after staging pointers but before untracking the files finishes on rerun", async (t) => {
  const base = site(t);
  await storage(t);
  const git = (...args) => execFileSync("git", ["-C", base, ...args], { encoding: "utf8" });
  git("init", "-q");
  write(base, ".gitignore", "data/sources/**\n!data/sources/**/\n!data/sources/**/*.sha256\n");
  write(base, pdfPath, pdf);
  git("add", "-f", ".gitignore", pdfPath);
  await store([pdfPath], { base });
  git("add", "-f", `${pdfPath}.sha256`);
  assert.deepEqual(git("ls-files", "data/sources").trim().split("\n"), [pdfPath, `${pdfPath}.sha256`]);
  assert.deepEqual(await adopt({ base, log: () => {} }), { tracked: 1, stored: 0, already: 0, current: 1 });
  assert.deepEqual(git("ls-files", "data/sources").trim().split("\n"), [`${pdfPath}.sha256`]);
});
