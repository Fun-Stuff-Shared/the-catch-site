import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const lint = new URL('../skills/catch-story/scripts/quote_lint.mjs', import.meta.url).pathname;

test('a quotation is looked for in the records its citations name, a finding\'s included, by the shared rule', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'quote-lint-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const put = (file, text) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
  put('checks/manifests/storms--flood.json', JSON.stringify({ records: [{ id: 'gauge', text_path: 'gauge.txt' }, { id: 'log', text_path: 'log.txt' }] }));
  put('gauge.txt', 'The gauge read forty milli-\nmetres of rain\u0085by dawn.');
  put('log.txt', 'Gates opened at four in the morning.');
  put('checks/claims/storms--flood.json', JSON.stringify({ claims: [
    { id: 'rain', status: 'fact', evidence: [{ record: 'gauge', passage: 'forty millimetres' }] },
    { id: 'dam', status: 'fact', evidence: [{ record: 'log', passage: 'Gates opened' }] },
    { id: 'rain-does-not-fit', status: 'finding', rests_on: ['rain', 'dam'] },
  ] }));
  const run = (body) => {
    put('src/pages/events/storms/flood.astro', body);
    return spawnSync(process.execPath, [lint, 'src/pages/events/storms/flood.astro'], { cwd: root, encoding: 'utf8' });
  };
  const ok = run('<p>It read "forty millimetres of rain by dawn," then "gates opened at four."<Cite c="rain-does-not-fit" /></p>');
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const bad = run('<p>The log says "forty millimetres of rain."<Cite c="dam" /></p>');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /quoted span absent from cited records log/);
});
