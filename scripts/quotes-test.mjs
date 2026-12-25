import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { locate } from '../src/lib/quotes.mjs';

const path = new URL('./fixtures/quotes.json', import.meta.url);
const cases = JSON.parse(readFileSync(path, 'utf8'));
const scripts = new URL('../skills/catch-record/scripts/', import.meta.url).pathname;
const python = spawnSync('python3', ['-c', `import json, sys
sys.path.insert(0, sys.argv[1])
from quotes import locate
hits = [locate(c["text"], c["quote"]) for c in json.load(open(sys.argv[2]))]
print(json.dumps([h and h[0] for h in hits]))`, scripts, path.pathname], { encoding: 'utf8' });

cases.forEach(({ name, text, quote, match }, i) => test(`a quote is found by the same rule in both languages: ${name}`, () => {
  assert.equal(locate(text, quote)?.[0] ?? null, match);
  assert.equal(python.status, 0, python.stderr);
  assert.equal(JSON.parse(python.stdout)[i], match);
}));
