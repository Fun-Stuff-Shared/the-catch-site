import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const source = readFileSync(new URL('../skills/catch-orchestrate/scripts/publish.sh', import.meta.url), 'utf8');
function fixture(t, { reject = false, files = {}, editor = '', base = {}, adopted = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'catch-publish-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const site = join(root, 'site');
  const put = (path, text, mode) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text, { mode });
  };
  const bin = join(root, 'bin');
  mkdirSync(bin);
  for (const name of ['git', 'zsh', 'python3', 'rg']) {
    const resolved = spawnSync('/bin/sh', ['-c', `command -v ${name}`], { encoding: 'utf8' });
    assert.equal(resolved.status, 0, `fixture requires ${name}: ${resolved.stderr}`);
    const executable = resolved.stdout.trim();
    assert.ok(executable.startsWith('/'), `fixture requires an absolute ${name} path`);
    symlinkSync(executable, join(bin, name));
  }
  put(join(root, '.gitconfig'), '');
  const isolated = {
    HOME: root, ZDOTDIR: root, GIT_CONFIG_GLOBAL: join(root, '.gitconfig'),
    GIT_CONFIG_NOSYSTEM: '1', PATH: bin, LC_ALL: 'C',
    CATCH_BASE: 'main', CATCH_SOURCE_SCAN_ALLOW: '',
  };
  for (const name of ['npm', 'fd', 'node']) put(join(bin, name), '#!/bin/sh\nexit 0\n', 0o755);
  put(join(bin, 'date'), '#!/bin/sh\nprintf "20990101-000000\\n"\n', 0o755);
  const git = (...args) => {
    const r = spawnSync(join(bin, 'git'), ['-C', site, ...args], { encoding: 'utf8', env: isolated });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  mkdirSync(site);
  git('init', '-b', 'main');
  git('config', 'user.name', 'Publish test');
  git('config', 'user.email', 'publish@example.invalid');
  put(join(site, '.gitignore'), '.worktrees/\n');
  put(join(site, 'checks/manifests/test--story.json'), '{"v2":true,"figures":[{}]}');
  put(join(site, 'src/data/news-records.json'), '{}');
  put(join(site, 'skills/catch-record/scripts/claims.py'), '');
  put(join(site, 'skills/catch-story/scripts/editor_read.py'), editor);
  for (const name of ['deploy-wait', 'live-ready', 'live-audit']) put(join(site, `scripts/${name}.mjs`), '');
  put(join(site, 'data/sources/existing.txt'), 'ordinary source\n');
  for (const [path, text] of Object.entries(base)) put(join(site, path), text);
  git('add', '--all');
  git('commit', '-qm', 'base');
  const before = git('rev-parse', 'main');
  const origin = join(root, 'origin.git');
  assert.equal(spawnSync(join(bin, 'git'), ['init', '--bare', origin], { env: isolated }).status, 0);
  git('remote', 'add', 'origin', origin);
  git('push', '-q', 'origin', 'main');
  if (reject) put(join(origin, 'hooks/pre-receive'), '#!/bin/sh\necho "fixture rejects push" >&2\nexit 1\n', 0o755);
  git('switch', '-qc', 'story');
  put(join(site, 'story.txt'), 'story\n');
  for (const [path, text] of Object.entries(files)) put(join(site, path), text);
  git('add', '--all');
  git('commit', '-qm', 'story');
  if (adopted) {
    for (const path of Object.keys(files).filter((path) => path.startsWith('data/sources/'))) {
      git('rm', '-q', path);
      put(join(site, `${path}.sha256`), `${createHash('sha256').update(files[path]).digest('hex')} ${Buffer.byteLength(files[path])}\n`);
    }
    git('add', '--all');
    git('commit', '-qm', 'adopt sources');
  }
  git('switch', '-q', 'main');
  const script = join(root, 'publish.sh');
  const assignment = 'site=/Volumes/4/GitHub/the-catch-site';
  assert.equal(source.split(assignment).length, 2, 'fixture must replace exactly one production site assignment');
  const patched = source.replace(assignment, `site=${JSON.stringify(site)}`);
  assert.ok(!patched.includes('/Volumes/4/GitHub/the-catch-site'), 'fixture must never reference the production site');
  put(script, patched);
  put(join(root, 'fetch-pinned.sh'), 'exit 0\n');
  const run = (args = [], env = {}) => spawnSync(join(bin, 'zsh'), ['-f', script, '--merge', 'story', ...args, 'test--story'], {
    encoding: 'utf8', env: { ...isolated, ...env },
  });
  return { site, before, git, run, bin };
}

test('a rejected push restores main and preserves the publish commit for retry', (t) => {
  const f = fixture(t, { reject: true });
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /fixture rejects push/);
  assert.equal(f.git('rev-parse', 'main'), f.before);
  assert.equal(f.git('rev-parse', 'origin/main'), f.before);
  assert.equal(f.git('status', '--porcelain'), '');
  assert.match(r.stderr, /Retry after resolving the push rejection/);
  assert.match(r.stderr, /zsh .*publish.sh --merge publish-/);
});

test('a rejected push with origin unchanged does not rebuild', (t) => {
  const f = fixture(t, { reject: true });
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.doesNotMatch(r.stderr, /rebuilding on it once/);
  assert.match(r.stderr, /Publish commit \w+ is preserved/);
});

test('local main behind origin is brought up to origin before building', (t) => {
  const f = fixture(t);
  f.git('switch', '-qc', 'other');
  f.git('commit', '-q', '--allow-empty', '-m', 'pushed elsewhere');
  const other = f.git('rev-parse', 'HEAD');
  f.git('push', '-q', 'origin', 'other:main');
  f.git('switch', '-q', 'main');
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(f.git('rev-parse', 'main'), f.git('rev-parse', 'origin/main'));
  f.git('merge-base', '--is-ancestor', other, 'main');
});

test('local main with commits not on origin stops before building', (t) => {
  const f = fixture(t);
  f.git('commit', '-q', '--allow-empty', '-m', 'local only');
  const local = f.git('rev-parse', 'main');
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /commits that are not on origin\/main/);
  assert.equal(f.git('rev-parse', 'main'), local);
  assert.equal(f.git('branch', '--list', 'publish-*'), '');
});

test('origin moving during the build triggers one rebuild on the new origin', (t) => {
  const f = fixture(t);
  f.git('switch', '-qc', 'other');
  f.git('commit', '-q', '--allow-empty', '-m', 'refresh during build');
  const other = f.git('rev-parse', 'HEAD');
  f.git('switch', '-q', 'main');
  const marker = join(f.bin, '..', 'moved');
  writeFileSync(join(f.bin, 'npm'), `#!/bin/sh\n[ -f ${marker} ] || { : > ${marker}; ${join(f.bin, 'git')} -C ${f.site} push -q origin other:main; }\nexit 0\n`, { mode: 0o755 });
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /rebuilding on it once/);
  assert.equal(f.git('rev-parse', 'main'), f.git('rev-parse', 'origin/main'));
  f.git('merge-base', '--is-ancestor', other, 'main');
});

test('a successful publish pushes main', (t) => {
  const f = fixture(t);
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.notEqual(f.git('rev-parse', 'main'), f.before);
  assert.equal(f.git('rev-parse', 'main'), f.git('rev-parse', 'origin/main'));
});

test('--no-push keeps the local fast-forward without pushing', (t) => {
  const f = fixture(t, { reject: true });
  const r = f.run(['--no-push']);
  assert.equal(r.status, 0, r.stderr);
  assert.notEqual(f.git('rev-parse', 'main'), f.before);
  assert.equal(f.git('rev-parse', 'origin/main'), f.before);
});

const patterns = [
  ['Mapbox', 'pk.' + 'a'.repeat(30) + '.' + 'b'.repeat(22)],
  ['Mapbox', 'sk.' + 'a'.repeat(30) + '.' + 'b'.repeat(22)],
  ['AWS', 'AKIA' + 'A'.repeat(16)],
  ['GitHub', 'ghp_' + 'a'.repeat(36)],
  ['GitHub', 'github_pat_' + 'a'.repeat(40)],
  ['Slack', 'xoxb-' + '1234567890-'.repeat(2) + 'a'.repeat(24)],
  ['Google', 'AIza' + 'a'.repeat(35)],
  ['Stripe', 'sk_live_' + 'a'.repeat(24)],
  ['private key', '-----BEGIN RSA PRIVATE KEY-----'],
];

for (const [pattern, token] of patterns) {
  test(`source scan blocks ${pattern} before merging without logging source bytes`, (t) => {
    const f = fixture(t, { files: { 'data/sources/capture file.txt': `source\n${token}\n` } });
    const r = f.run();
    assert.notEqual(r.status, 0);
    assert.equal(f.git('rev-parse', 'main'), f.before);
    assert.equal(f.git('branch', '--list', 'publish-*'), '');
    assert.match(r.stderr, /data\/sources\/capture file.txt:2:/);
    assert.ok(r.stderr.includes(pattern), r.stderr);
    assert.ok(!r.stderr.includes(token), r.stderr);
    assert.match(r.stderr, /CATCH_SOURCE_SCAN_ALLOW=1/);
  });
}

test('source scan override reports modified capture and preserves exact bytes', (t) => {
  const capture = `first\n${patterns[0][1]}\r\n`;
  const f = fixture(t, { files: { 'data/sources/existing.txt': capture }, adopted: true });
  const r = f.run([], { CATCH_SOURCE_SCAN_ALLOW: '1' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /data\/sources\/existing.txt:2: Mapbox/);
  assert.equal(spawnSync(join(f.bin, 'git'), ['-C', f.site, 'show', 'story~1:data/sources/existing.txt'], { encoding: 'utf8' }).stdout, capture);
});

test('source scan ignores files outside sources and accepts clean changed captures', (t) => {
  const f = fixture(t, { files: { 'outside.txt': patterns[0][1], 'data/sources/clean.txt': 'ordinary text\n' }, adopted: true });
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
});

test('source scan catches a key removed from the branch tip and deduplicates findings', (t) => {
  const token = patterns[0][1];
  const f = fixture(t, { files: { 'data/sources/existing.txt': `source\n${token}\n` } });
  const introduced = f.git('rev-parse', '--short', 'story');
  f.git('switch', '-q', 'story');
  writeFileSync(join(f.site, 'data/sources/existing.txt'), `source\n${token}\nextra line\n`);
  f.git('commit', '-qam', 'change capture with same token');
  writeFileSync(join(f.site, 'data/sources/existing.txt'), 'ordinary source\n');
  f.git('commit', '-qam', 'remove token');
  f.git('switch', '-q', 'main');
  const r = f.run(['--merge', 'story']);
  assert.notEqual(r.status, 0);
  assert.equal(f.git('rev-parse', 'main'), f.before);
  assert.equal(f.git('branch', '--list', 'publish-*'), '');
  const findings = r.stderr.split('\n').filter((line) => line.includes('data/sources/existing.txt:2: Mapbox'));
  assert.equal(findings.length, 1, r.stderr);
  assert.ok(findings[0].includes(`commit ${introduced}`), r.stderr);
  assert.ok(!r.stderr.includes(token), r.stderr);
});

test('merging main into a story does not rescan captures already on main', (t) => {
  const f = fixture(t, { files: { 'data/sources/clean.txt': 'ordinary source\n' }, adopted: true });
  writeFileSync(join(f.site, 'data/sources/existing.txt'), `${patterns[0][1]}\n`);
  f.git('commit', '-qam', 'capture already on main');
  f.git('push', '-q', 'origin', 'main');
  const before = f.git('rev-parse', 'main');
  f.git('switch', '-q', 'story');
  f.git('merge', '-q', '--no-ff', '-m', 'merge main into story', 'main');
  f.git('switch', '-q', 'main');
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!r.stderr.includes('Mapbox'), r.stderr);
  assert.notEqual(f.git('rev-parse', 'main'), before);
  assert.equal(f.git('rev-parse', 'main'), f.git('rev-parse', 'origin/main'));
});

for (const hostile of ['shell', 'git']) test(`publish fixtures ignore hostile user ${hostile} configuration`, (t) => {
  const home = mkdtempSync(join(tmpdir(), 'catch-hostile-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  writeFileSync(join(home, '.zshenv'), hostile === 'shell' ? 'exit 1\n' : '');
  mkdirSync(join(home, 'hooks'));
  writeFileSync(join(home, 'hooks/pre-commit'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  writeFileSync(join(home, '.gitconfig'), hostile === 'git' ? `[core]\n hooksPath = ${home}/hooks\n` : '');
  const r = spawnSync(process.execPath, ['--test', '--test-name-pattern=^a successful publish pushes main$', new URL(import.meta.url).pathname], {
    encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined, HOME: home, ZDOTDIR: home, GIT_CONFIG_GLOBAL: join(home, '.gitconfig') },
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /pass 1/);
});

test('an otherwise silent failing step reports its command, line and exit status', (t) => {
  const f = fixture(t);
  writeFileSync(join(f.bin, 'npm'), '#!/bin/sh\nexit 23\n', { mode: 0o755 });
  const r = f.run();
  assert.equal(r.status, 23);
  assert.match(r.stderr, /publish\.sh:\d+:.*status 23.*npm ci/);
  assert.equal(f.git('rev-parse', 'main'), f.before);
});

test('a story whose editor read does not cover the page stops before main moves', (t) => {
  const f = fixture(t, { editor: 'import sys\nsys.exit("the page changed after editor read r1")\n' });
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /no editor read covers the page as it reads now/);
  assert.equal(f.git('rev-parse', 'main'), f.before);
  assert.equal(f.git('rev-parse', 'origin/main'), f.before);
});

test('a merge that changes a story not named for publishing is refused', (t) => {
  const f = fixture(t, { files: {
    'src/pages/events/other/2026-12-01-thing.astro': 'page\n',
    'checks/manifests/other--2026-12-01-thing.json': '{}',
  } });
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /change stories not named for publishing.*other--2026-12-01-thing/);
  assert.equal(f.git('rev-parse', 'main'), f.before);
});

test('a merge that changes only the data module or claim ledger of an unnamed story is refused', (t) => {
  for (const [path, text] of [['src/data/other202612.mjs', 'export const event = {dek: "new"};\n'], ['checks/claims/other--2026-12-01-thing.json', '{}']]) {
    const f = fixture(t, { base: {
      'src/pages/events/other/2026-12-01-thing.astro': 'import { event } from "../../../data/other202612.mjs";\n',
      'src/pages/events/other/index.astro': 'import { event } from "../../../data/other202612.mjs";\n',
      'src/data/other202612.mjs': 'export const event = {dek: "old"};\n',
    }, files: { [path]: text } });
    const r = f.run();
    assert.notEqual(r.status, 0, path);
    assert.match(r.stderr, /so their checks would not run: other--2026-12-01-thing\. Name/, path);
    assert.equal(f.git('rev-parse', 'main'), f.before);
  }
});

test('a branch that commits saved sources as files is refused before merging, naming adopt', (t) => {
  const f = fixture(t, { files: { 'data/sources/story/new.pdf': '%PDF-1.7\n', 'data/sources/story/kept.txt.sha256': `${'a'.repeat(64)} 4\n` } });
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.equal(f.git('rev-parse', 'main'), f.before);
  assert.equal(f.git('branch', '--list', 'publish-*'), '');
  assert.match(r.stderr, /data\/sources\/story\/new.pdf/);
  assert.ok(!r.stderr.includes('kept.txt.sha256'), r.stderr);
  assert.match(r.stderr, /sources-r2.mjs adopt/);
});
