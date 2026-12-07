import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { isPointer, pointers, pull, put, transient } from "./sources-r2.mjs";

const hex = (bytes) => createHash("sha256").update(bytes).digest("hex");
const pdf = Buffer.from("%PDF-1.7 stored source\n");
const text = Buffer.from("Whether the Second and Fourteenth Amendments guarantee the right.\n");
const pdfPath = `data/sources/r2/${hex(pdf)}.pdf`;
const textPath = `data/sources/r2/${hex(text)}.txt`;

function site(t) {
  const base = mkdtempSync(join(tmpdir(), "sources-r2-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  mkdirSync(join(base, "checks/manifests"), { recursive: true });
  mkdirSync(join(base, "src/data/officials"), { recursive: true });
  writeFileSync(join(base, "checks/manifests/s--2026-12-07-x.json"), JSON.stringify({ records: [{ pinned_path: pdfPath, text_path: textPath }, { pinned_path: "data/sources/s/old.pdf" }] }));
  writeFileSync(join(base, "src/data/officials/ledger.json"), JSON.stringify({ pinned_path: pdfPath }));
  return base;
}

async function store(t, objects, { log = [] } = {}) {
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
    response.setHeader("content-length", body.length);
    response.end(request.method === "HEAD" ? undefined : body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const saved = { ...process.env };
  Object.assign(process.env, {
    CATCH_SOURCES_URL: `http://127.0.0.1:${server.address().port}/bucket`,
    CATCH_SOURCES_ACCESS_KEY: "read", CATCH_SOURCES_SECRET_KEY: "read",
    CATCH_SOURCES_WRITE_ACCESS_KEY: "write", CATCH_SOURCES_WRITE_SECRET_KEY: "write",
  });
  t.after(() => { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); });
  return log;
}

test("a pointer is the r2 folder, a sha256 and an extension", () => {
  assert.ok(isPointer(pdfPath));
  assert.ok(!isPointer("data/sources/ar-15-bans/x.pdf"));
  assert.ok(!isPointer(`data/sources/r2/${hex(pdf).slice(1)}.pdf`));
  assert.ok(!isPointer(`data/sources/r2/../${hex(pdf)}.pdf`));
});

test("pointers are found in manifests and data modules, and in-git paths are not", (t) => {
  assert.deepEqual(pointers(site(t)), [pdfPath, textPath].sort());
});

test("pull fetches a missing file by hash and leaves it in place", async (t) => {
  const base = site(t);
  const log = await store(t, new Map([[hex(pdf), pdf], [hex(text), text]]));
  assert.deepEqual(await pull(pointers(base), { base }), { pointers: 2, present: 0, fetched: 2 });
  assert.deepEqual(readFileSync(join(base, pdfPath)), pdf);
  assert.deepEqual(await pull(pointers(base), { base }), { pointers: 2, present: 2, fetched: 0 });
  assert.equal(log.filter((line) => line.startsWith("GET")).length, 2);
});

test("pull refuses a stored copy that does not match its hash and writes nothing", async (t) => {
  const base = site(t);
  await store(t, new Map([[hex(pdf), Buffer.from("%PDF-1.7 altered\n")]]));
  await assert.rejects(pull([pdfPath], { base }), /does not match its hash/);
  assert.ok(!existsSync(join(base, pdfPath)));
});

test("pull refuses a local copy that does not match its hash", async (t) => {
  const base = site(t);
  mkdirSync(join(base, "data/sources/r2"), { recursive: true });
  writeFileSync(join(base, pdfPath), "edited");
  await assert.rejects(pull([pdfPath], { base }), /local copy does not match/);
});

test("pull names a missing object", async (t) => {
  const base = site(t);
  await store(t, new Map());
  await assert.rejects(pull([pdfPath], { base }), /storage answered 404/);
});

test("put stores a file once and skips it when already stored", async (t) => {
  const base = site(t);
  const objects = new Map();
  const log = await store(t, objects);
  mkdirSync(join(base, "data/sources/r2"), { recursive: true });
  writeFileSync(join(base, pdfPath), pdf);
  assert.deepEqual(await put([pdfPath], { base }), { stored: 1, already: 0 });
  assert.deepEqual(objects.get(hex(pdf)), pdf);
  assert.deepEqual(await put([pdfPath], { base }), { stored: 0, already: 1 });
  assert.equal(log.filter((line) => line.startsWith("WRITE")).length, 1);
});

test("put refuses a file whose bytes do not match its name", async (t) => {
  const base = site(t);
  await store(t, new Map());
  mkdirSync(join(base, "data/sources/r2"), { recursive: true });
  writeFileSync(join(base, pdfPath), "other bytes");
  await assert.rejects(put([pdfPath], { base }), /does not match its hash/);
});

test("put never replaces an existing object, and fails when what is stored does not match", async (t) => {
  const base = site(t);
  for (const wrong of [Buffer.from("short"), Buffer.alloc(pdf.length, 0x41)]) {
    const objects = new Map([[hex(pdf), wrong]]);
    await store(t, objects);
    mkdirSync(join(base, "data/sources/r2"), { recursive: true });
    writeFileSync(join(base, pdfPath), pdf);
    await assert.rejects(put([pdfPath], { base }), /stored object does not match its hash \(it was there before/);
    assert.deepEqual(objects.get(hex(pdf)), wrong);
  }
});

test("two writers of the same file store it once", async (t) => {
  const base = site(t);
  const objects = new Map();
  const log = await store(t, objects);
  mkdirSync(join(base, "data/sources/r2"), { recursive: true });
  writeFileSync(join(base, pdfPath), pdf);
  const results = await Promise.all([put([pdfPath], { base }), put([pdfPath], { base })]);
  assert.deepEqual(results.map((r) => r.stored + r.already), [1, 1]);
  assert.equal(results.reduce((n, r) => n + r.stored, 0), 1);
  assert.deepEqual(objects.get(hex(pdf)), pdf);
  assert.equal(log.filter((line) => line.startsWith("WRITE")).length, 1);
});

test("rate limits and server errors are retried; other refusals are not", () => {
  assert.deepEqual([429, 500, 503].map(transient), [true, true, true]);
  assert.deepEqual([403, 404, 412].map(transient), [false, false, false]);
});
