import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { locate } from '../src/lib/quotes.mjs';

const path = new URL('./fixtures/quotes.json', import.meta.url);
// {n} in a case stands for n numbered words, so a long quote needn't be written out.
const cases = JSON.parse(readFileSync(path, 'utf8').replace(/\{(\d+)\}/g, (_, n) => Array.from({ length: n }, (_, i) => `word${i} `).join('')));
const scripts = new URL('../skills/catch-record/scripts/', import.meta.url).pathname;
const python = spawnSync('python3', ['-c', `import json, re, sys
sys.path.insert(0, sys.argv[1])
from quotes import locate
hits = [locate(c["text"], c["quote"], re.IGNORECASE if c.get("ignoreCase") else 0) for c in json.load(sys.stdin)]
print(json.dumps([h and h[0] for h in hits]))`, scripts], { encoding: 'utf8', input: JSON.stringify(cases) });

cases.forEach(({ name, text, quote, ignoreCase, match }, i) => test(`a quote is found by the same rule in both languages: ${name}`, () => {
  assert.equal(locate(text, quote, ignoreCase ? 'i' : '')?.[0] ?? null, match);
  assert.equal(python.status, 0, python.stderr);
  assert.equal(JSON.parse(python.stdout)[i], match);
}));
