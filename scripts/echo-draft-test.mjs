import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const scripts = new URL('../skills/catch-story/scripts/', import.meta.url).pathname;
const story = 'storms--2026-12-01-flood';

test('two drafts asked for at once send one request, and a dry run sends none', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'echo-draft-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ['checks/records', 'checks/claims', 'out']) mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, 'WRITING.md'), 'Write plainly.');
  writeFileSync(join(root, `checks/records/${story}.md`), '# Brief\n\n## The story\n\nIt flooded.\n\n## The plan\n\nOne section.\n');
  writeFileSync(join(root, `checks/claims/${story}.json`), JSON.stringify({ claims: [{ id: 'rain', says: 'It rained.', status: 'fact' }] }));
  const run = (...args) => new Promise((done) => {
    const child = spawn('python3', ['-c', `import io, json, pathlib, sys, time, types
sys.path.insert(0, ${JSON.stringify(scripts)})
import echo_draft as e
e.OUT = pathlib.Path("out")
def key(*a, **k):
    time.sleep(0.6)
    return types.SimpleNamespace(stdout="fixture-key")
def send(request, timeout):
    with open("sent", "a") as f:
        f.write("sent\\n")
    return io.BytesIO(json.dumps({"choices": [{"message": {"content": "A draft."}, "finish_reason": "stop"}]}).encode())
e.subprocess.run, e.urllib.request.urlopen = key, send
e.main()`, story, ...args], { cwd: root });
    let err = '';
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', (status) => done({ status, err }));
  });
  assert.equal((await run('--dry-run')).status, 0);
  assert.ok(!existsSync(join(root, 'sent')));
  const results = await Promise.all([run(), run(), run()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [0, 1, 1], JSON.stringify(results));
  assert.equal(results.filter((r) => /Echo already has this story/.test(r.err)).length, 2);
  assert.equal(readFileSync(join(root, 'sent'), 'utf8'), 'sent\n');
  assert.equal(readFileSync(join(root, `out/${story}/draft.md`), 'utf8'), 'A draft.');
});
