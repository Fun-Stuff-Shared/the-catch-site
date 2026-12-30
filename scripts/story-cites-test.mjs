import test from "node:test";
import assert from "node:assert/strict";
import { writeFile, mkdtemp, mkdir, copyFile, symlink, rm, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { parseFragment } from "parse5";
import { mergeCites } from "./merge-cites.mjs";

function elements(node, tag) {
  return [...(node.tagName === tag ? [node] : []), ...(node.childNodes ?? []).flatMap((child) => elements(child, tag))];
}

test("story components render and validate citations without restructuring blocks", async (t) => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const project = await mkdtemp(join(tmpdir(), "story-cites-"));
  t.after(async () => {
    await rm(project, {recursive: true, force: true});
    await assert.rejects(access(project), {code: "ENOENT"});
  });
  const fixture = join(project, "src/pages/cites-test.ts");
  const claim = {id: "reported-count", says: "Reported count.", evidence: [{record: "test-record", passage: "Exact passage"}, {record: "second-record", passage: "More evidence"}]};
  const second = {id: "second-count", says: "Second count.", evidence: [{record: "second-record", passage: "Second passage"}]};
  const finding = {id: "counts-differ", status: "finding", says: "The counts differ.", rests_on: [claim.id, second.id]};
  const ledger = {story: "test--story", claims: [claim, second, finding]};
  const record = {id: "test-record", date: "2026-01-07"};
  const expectedDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${record.date}T12:00:00Z`));
  const event = ledger.story.replace("--", "/");
  for (const dir of ["src/pages", "src/components/story", "src/lib", "src/data", "checks/claims", "checks/manifests"]) await mkdir(join(project, dir), {recursive: true});
  for (const file of ["src/components/story/OutletCheck.astro", "src/components/story/KpiStrip.astro", "src/components/Cite.astro", "src/components/Facts.astro", "src/lib/claims.mjs", "src/lib/record-manifests.mjs"]) await copyFile(join(root, file), join(project, file));
  await symlink(join(root, "node_modules"), join(project, "node_modules"), "dir");
  await writeFile(join(project, "package.json"), JSON.stringify({type: "module"}));
  await writeFile(join(project, "src/data/news-records.json"), JSON.stringify({records: []}));
  await writeFile(join(project, "checks/claims/test--story.json"), JSON.stringify(ledger));
  await writeFile(join(project, "checks/manifests/test--story.json"), JSON.stringify({event, records: [record, {id: "undated-record", date: "undated"}, {id: "second-record"}], story_sources: [{id: record.id, group: "primary"}, {id: "undated-record", group: "primary"}, {id: "second-record", group: "primary"}]}));
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close((error) => error ? reject(error) : resolve()));
  const endpoint = `http://localhost:${port}/cites-test`;
  await writeFile(fixture, `
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import OutletCheck from '../components/story/OutletCheck.astro';
import KpiStrip from '../components/story/KpiStrip.astro';
import Facts from '../components/Facts.astro';
export const prerender = false;
export async function GET({ request }) {
  const q = new URL(request.url).searchParams;
  const cites = q.has('empty') ? [] : q.has('omit') ? undefined : q.has('source') ? [{s: q.has('undated') ? 'undated-record' : ${JSON.stringify(claim.evidence[0].record)}, passage: 'Exact passage'}] : [{c: q.has('invalid') ? 'missing-test-claim' : ${JSON.stringify(claim.id)}}];
  const container = await AstroContainer.create();
  if (q.has('facts')) return new Response(await container.renderToString(Facts, {props: {c: q.get('facts')}, request: new Request('http://localhost/events/${event}/')}));
  const props = q.has('kpi') ? { kpis: [{value: '0', label: 'Count', cites}] } : {outlet: 'Test outlet', claim: 'Reported claim.', verdict: q.has('claim-only') ? undefined : q.has('record') ? 'The verdict. The record.' : 'The record.', folded: q.has('folded'), cites};
  try {
    const html = await container.renderToString(q.has('kpi') ? KpiStrip : OutletCheck, {props, slots: q.has('slot') ? {default: '<sup class="src-ref"><a href="#src-2" data-record-href="/records/undated-record/">2</a></sup>'} : {}, request: new Request('http://localhost/' + (q.has('source') ? 'fixture' : ${JSON.stringify(`events/${event}/`)}))});
    return new Response(html);
  } catch (error) {
    return new Response(error.message, {status: 500});
  }
}
`);
  const server = spawn(process.execPath, [join(root, "node_modules/astro/bin/astro.mjs"), "dev", "--port", String(port)], { cwd: project, stdio: "pipe" });
  let logs = "";
  server.stdout.on("data", (data) => { logs += data; });
  server.stderr.on("data", (data) => { logs += data; });
  try {
    for (let i = 0; !logs.includes(`localhost:${port}`) && server.exitCode === null && i < 600; i++) await new Promise((resolve) => setTimeout(resolve, 100));
    assert.ok(logs.includes(`localhost:${port}`), logs);
    await t.test("a finding in Just the facts is listed as the claims under it, once each", async () => {
      const html = await fetch(`${endpoint}?facts=${finding.id}+${claim.id}`).then((r) => r.text());
      const rows = elements(parseFragment(html), "li");
      assert.deepEqual(rows.map((row) => row.childNodes.find((n) => n.nodeName === "#text").value), [claim.says, second.says]);
      assert.deepEqual(rows.map((row) => elements(row, "a").map((a) => a.attrs.find((x) => x.name === "data-claim").value)), [[claim.id, claim.id], [second.id]]);
      assert.doesNotMatch(html, /The counts differ/);
    });
    for (const variant of ["", "folded&", "kpi&"]) {
      await t.test(variant || "card", async () => {
        const response = await fetch(`${endpoint}?${variant}`);
        const html = await response.text();
        assert.equal(response.status, 200, html);
        assert.ok(html.includes(`data-claim="${claim.id}"`), html);
        assert.ok(html.includes(`data-record-href="/records/${claim.evidence[0].record}/"`), html);
        if (variant !== "kpi&") assert.ok(html.includes(expectedDate), html);
        assert.equal(elements(parseFragment(html), "sup").length, 2);
        assert.equal((mergeCites(html).match(/src-ref-more/g) ?? []).length, 1);
        if (variant === "folded&") {
          const slotted = await fetch(`${endpoint}?folded&slot`).then((r) => r.text());
          assert.equal((mergeCites(slotted).match(/src-ref-more/g) ?? []).length, 2);
        }
        if (variant !== "kpi&" && variant !== "folded&") {
          for (const [query, className] of [["", "oc-verdict"], ["record", "oc-record"], ["claim-only", "oc-claim"]]) {
            for (const slotted of ["", "&slot"]) {
              const layout = parseFragment(await fetch(`${endpoint}?${query}${slotted}`).then((r) => r.text()));
              const paragraphs = elements(layout, "p");
              const target = paragraphs.find((p) => p.attrs.some((attr) => attr.name === "class" && attr.value === className));
              assert.equal(elements(target, "sup").length, 2, `${query}: citations belong in the last text paragraph`);
              const sources = paragraphs.find((p) => p.attrs.some((attr) => attr.name === "class" && attr.value === "oc-sources"));
              assert.equal(sources ? elements(sources, "sup").length : 0, slotted ? 1 : 0);
            }
          }
        }
        const blocks = JSON.parse(execFileSync("python3", ["-c", `import runpy,json,sys; m=runpy.run_path('skills/catch-record/scripts/claims.py'); p=m['Blocks'](); p.feed('<main>'+sys.stdin.read()+'</main>'); print(json.dumps(p.blocks))`], {input: html, encoding: "utf8"}));
        for (const [text, ids] of blocks.filter(([text]) => /Reported claim|The record|Count/.test(text))) {
          assert.ok(ids.includes(claim.id), text);
        }
        for (const empty of ['empty', 'omit']) {
          const plain = await fetch(`${endpoint}?${variant}${empty}`).then((r) => r.text());
          assert.doesNotMatch(plain, /src-ref/);
          assert.doesNotMatch(plain, /<\/span>\s*0/);
        }
        const source = await fetch(`${endpoint}?${variant}source`).then((r) => r.text());
        assert.match(source, /data-passage="Exact passage"/);
        if (variant !== "kpi&") assert.ok(source.includes(expectedDate), source);
        if (variant !== "kpi&") {
          const undated = await fetch(`${endpoint}?${variant}source&undated`);
          const undatedHtml = await undated.text();
          assert.equal(undated.status, 200, undatedHtml);
          assert.doesNotMatch(undatedHtml, /Invalid Date|January/);
        }
        const invalid = await fetch(`${endpoint}?${variant}invalid`);
        assert.equal(invalid.status, 500);
        assert.match(await invalid.text(), /claim_unknown/);
      });
    }
  } finally {
    if (server.exitCode === null) {
      server.kill();
      await once(server, "exit");
    }
  }
});
