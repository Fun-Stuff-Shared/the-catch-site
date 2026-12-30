import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

const source = readFileSync(new URL('../skills/catch-orchestrate/scripts/close-story.sh', import.meta.url), 'utf8');
const story = 'storms--2026-12-01-flood';
const generated = ['data/state/view.json', 'data/sources/news-state/a.json', 'src/data/news-records.json'];

function fixture(t, sessions) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'catch-close-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const site = join(root, 'site'), bin = join(root, 'bin'), log = join(root, 'log');
  const put = (path, text, mode) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text, { mode }); };
  const gitIn = (dir, ...args) => {
    const r = spawnSync('git', ['-C', dir, '-c', 'core.hooksPath=/dev/null', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  const git = (...args) => gitIn(site, ...args);
  for (const file of generated) put(join(site, file), 'committed\n');
  put(join(site, 'scripts/send-story-to-v2.py'), '');
  put(join(site, '.gitignore'), '.worktrees/\n');
  git('init', '-qb', 'main');
  git('add', '.');
  git('commit', '-qm', 'base');
  const wt = join(site, '.worktrees/flood');
  const write = (slug, id) => {
    const dir = join(site, '.worktrees', slug);
    git('worktree', 'add', '-q', dir, '-b', `author/${slug}`);
    put(join(dir, `checks/manifests/${id}.json`), JSON.stringify({ story_title: 'Storm floods the camp' }));
    gitIn(dir, 'add', '.');
    gitIn(dir, 'commit', '-qm', id);
    git('merge', '-q', '--no-ff', '-m', `publish ${id}`, `author/${slug}`);
    return dir;
  };
  write('flood', story);
  const other = write('fire', 'fires--2026-12-03-fire');
  put(join(wt, 'notes.txt'), 'kept');
  const listed = sessions.map((s) => ({ listed: true, status: 'idle', cwd: wt, ...s }));
  put(join(bin, 'agenthail'), `#!/bin/sh\nif [ "$1" = list ]; then cat <<'JSON'\n${JSON.stringify({ sessions: listed })}\nJSON\nelse printf '%s\\n' "$*" >> '${log}'; fi\n`, 0o755);
  put(join(root, 'preview.sh'), `print "preview $*" >> '${log}'\n`);
  put(join(root, 'close-story.sh'), source.replace('site=/Volumes/4/GitHub/the-catch-site', `site=${site}`));
  const run = (...args) => close(wt, ...args);
  const close = (dir, ...args) => spawnSync('zsh', ['-f', join(root, 'close-story.sh'), dir, ...args], {
    cwd: root, encoding: 'utf8', env: { ...process.env, CATCH_BASE: 'main', PATH: [bin, process.env.PATH].join(delimiter) },
  });
  return { wt, other, site, run, close, git: gitIn, put, log: () => (existsSync(log) ? readFileSync(log, 'utf8') : '') };
}

test('closing a published story archives its author, stops its preview, removes the worktree and tells marketing', (t) => {
  const f = fixture(t, [{ id: 'author' }, { id: 'elsewhere', cwd: '/tmp' }, { id: 'ended-read', listed: false, status: 'offline' }]);
  const r = f.run(story, '--social', 'The camp was warned', '--corrected', 'Nine people died, not eight.');
  assert.equal(r.status, 0, r.stderr);
  const log = f.log();
  assert.match(log, /^thread archive author$/m);
  assert.doesNotMatch(log, /archive (elsewhere|ended-read)/);
  assert.match(log, new RegExp(`^preview stop ${story}$`, 'm'));
  assert.match(log, /@the-catch-marketing-lead Published: Storm floods the camp\nhttps:\/\/thecatchengine\.com\/events\/storms\/2026-12-01-flood\/\nSocial headline: The camp was warned\nLines corrected since it was first published:\n- Nine people died, not eight\./);
  assert.ok(!existsSync(f.wt));
});

test('a story whose author is mid-turn is left alone', (t) => {
  const f = fixture(t, [{ id: 'author', alias: 'flood', status: 'busy' }]);
  const r = f.run(story);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /still working in .*flood/);
  assert.equal(f.log(), '');
  assert.ok(existsSync(f.wt));
});

test('an unpublished story is not closed', (t) => {
  const f = fixture(t, [{ id: 'author' }]);
  const r = f.run('storms--2026-12-02-other');
  assert.notEqual(r.status, 0);
  assert.equal(f.log(), '');
  assert.ok(existsSync(f.wt));
});

test('a worktree is closed only with a story written in it, and only when it is a worktree of the site', (t) => {
  const f = fixture(t, [{ id: 'author' }]);
  for (const [args, message] of [
    [[f.other, story], /storms--2026-12-01-flood was not written in .*fire: author\/fire has no commit to/],
    [[f.wt, story, 'fires--2026-12-03-fire'], /fires--2026-12-03-fire was not written in .*flood/],
    [[f.site], /no worktree of .* at /],
    [[join(f.site, 'checks')], /no worktree of .* at /],
  ]) {
    const r = f.close(...args);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, message);
  }
  assert.equal(f.log(), '');
  assert.ok(existsSync(f.wt) && existsSync(f.other));
});

test('a revision that leaves its manifest alone is closed by the story it changed, and by no other', (t) => {
  for (const file of ['src/pages/events/storms/2026-12-01-flood.astro', `checks/claims/${story}.json`, 'src/data/storms-flood.mjs']) {
    const f = fixture(t, [{ id: 'author' }]);
    f.put(join(f.site, 'src/pages/events/storms/2026-12-01-flood.astro'), 'import { event } from "../../../data/storms-flood.mjs";');
    f.git(f.site, 'add', 'src');
    f.git(f.site, 'commit', '-qm', 'page');
    const revision = join(f.site, '.worktrees/revision');
    f.git(f.site, 'worktree', 'add', '-q', revision, '-b', 'author/revision');
    f.put(join(revision, file), 'import { event } from "../../../data/storms-flood.mjs"; // revised');
    f.git(revision, 'add', '.');
    f.git(revision, 'commit', '-qm', 'revise');
    const other = f.close(revision, 'fires--2026-12-03-fire');
    assert.notEqual(other.status, 0);
    assert.equal(f.log(), '');
    assert.ok(existsSync(revision));
    const r = f.close(revision, story);
    assert.equal(r.status, 0, `${file}: ${r.stderr}`);
    assert.ok(!existsSync(revision));
    assert.match(f.log(), /Published: Storm floods the camp/);
  }
});

test('a worktree whose commits are on no branch is left alone', (t) => {
  const f = fixture(t, [{ id: 'author' }]);
  f.git(f.wt, 'checkout', '-q', '--detach');
  f.git(f.wt, 'commit', '-q', '--allow-empty', '-m', 'loose');
  const r = f.run();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /commits on no branch/);
  assert.equal(f.log(), '');
  assert.ok(existsSync(f.wt));
});

test('every uncommitted change can be put back from what closing saves', (t) => {
  const f = fixture(t, []);
  for (const file of generated) f.put(join(f.wt, file), `edited ${file}\n`);
  f.put(join(f.wt, 'data/state/new.json'), 'new view');
  const bytes = Buffer.from([0, 255, 10, 13, 0, 7]);
  f.put(join(f.wt, 'shot.png'), bytes);
  symlinkSync('nowhere/at-all', join(f.wt, 'dangling'));
  symlinkSync('.', join(f.wt, 'loop'));
  f.put(join(f.wt, 'scripts/send-story-to-v2.py'), '# staged\n');
  f.git(f.wt, 'add', 'scripts/send-story-to-v2.py');
  f.put(join(f.wt, 'scripts/send-story-to-v2.py'), '# then edited\n');
  const r = f.run();
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!existsSync(f.wt));
  const [name] = readdirSync(join(f.site, '.worktrees/.closed'));
  const left = join(f.site, '.worktrees/.closed', name);
  assert.equal(readFileSync(join(left, 'data/state/new.json'), 'utf8'), 'new view');
  assert.deepEqual(readFileSync(join(left, 'shot.png')), bytes);
  assert.ok(lstatSync(join(left, 'dangling')).isSymbolicLink());
  assert.equal(readlinkSync(join(left, 'loop')), '.');
  const back = join(f.site, '.worktrees/back');
  f.git(f.site, 'worktree', 'add', '-q', back, 'author/flood');
  f.git(back, 'apply', join(left, 'staged.diff'));
  assert.equal(readFileSync(join(back, 'scripts/send-story-to-v2.py'), 'utf8'), '# staged\n');
  f.git(back, 'checkout', '-q', '--', '.');
  f.git(back, 'apply', join(left, 'uncommitted.diff'));
  assert.equal(readFileSync(join(back, 'scripts/send-story-to-v2.py'), 'utf8'), '# then edited\n');
  for (const file of generated) assert.equal(readFileSync(join(back, file), 'utf8'), `edited ${file}\n`);
});

const previewSh = new URL('../skills/catch-orchestrate/scripts/preview.sh', import.meta.url).pathname;
function preview(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'catch-preview-')));
  const calls = join(root, 'calls'), serving = join(root, 'serving.json'), home = join(root, 'previews', story);
  mkdirSync(join(root, 'bin'), { recursive: true });
  mkdirSync(join(root, 'wt/dist/events/storms/2026-12-01-flood'), { recursive: true });
  writeFileSync(join(root, 'wt/dist/events/storms/2026-12-01-flood/index.html'), 'the page');
  writeFileSync(join(root, 'bin/tailscale'), `#!/bin/sh\nif [ "$1" = status ]; then echo '{"Self":{"DNSName":"fixture.invalid."}}'
elif [ "$*" = "serve status --json" ]; then cat '${serving}'
else echo "$*" >> '${calls}'; fi\n`, { mode: 0o755 });
  writeFileSync(join(root, 'bin/curl'), `#!/bin/sh\nfor url; do :; done\nexec /usr/bin/curl -fsS -o /dev/null --retry 10 --retry-all-errors "http://127.0.0.1:$(printf %s "$url" | sed 's/.*invalid://')"\n`, { mode: 0o755 });
  const serve = (port, Proxy) => writeFileSync(serving, JSON.stringify(port ? { TCP: { [port]: { HTTPS: true } }, Web: { [`fixture.invalid:${port}`]: { Handlers: { '/': { Proxy } } } } } : {}));
  serve();
  const run = (...args) => spawnSync('zsh', ['-f', previewSh, ...args], { encoding: 'utf8', env: { ...process.env, CATCH_PREVIEWS: join(root, 'previews'), CATCH_TAILSCALE: join(root, 'bin/tailscale'), PATH: [join(root, 'bin'), process.env.PATH].join(delimiter) } });
  t.after(() => { run('stop', story); rmSync(root, { recursive: true, force: true }); });
  return { root, home, run, serve, calls: () => (existsSync(calls) ? readFileSync(calls, 'utf8') : ''), server: () => readFileSync(join(home, 'server'), 'utf8').trim().split(' ').map(Number) };
}

test('a preview serves its copy and stopping it ends the server and its address', (t) => {
  const p = preview(t);
  const r = p.run(join(p.root, 'wt'), story);
  assert.equal(r.status, 0, r.stderr);
  const [port, pid] = p.server();
  assert.equal(r.stdout.trim(), `https://fixture.invalid:${port}/events/storms/2026-12-01-flood/`);
  p.serve(port, `http://127.0.0.1:${port}`);
  assert.equal(p.run('stop', story).status, 0);
  assert.match(p.calls(), new RegExp(`^serve --https=${port} off$`, 'm'));
  assert.notEqual(spawnSync('ps', ['-p', String(pid), '-o', 'stat=']).stdout.toString().trim().replace(/^Z.*/, ''), 'S');
  assert.ok(!existsSync(p.home));
});

test("stopping a preview whose port another service has taken leaves that service's address alone", async (t) => {
  const p = preview(t);
  const taken = createServer().listen(0, '127.0.0.1');
  await once(taken, 'listening');
  t.after(() => taken.close());
  const { port } = taken.address();
  mkdirSync(p.home, { recursive: true });
  writeFileSync(join(p.home, 'server'), `${port} ${process.pid}\n`);
  p.serve(port, `http://127.0.0.1:${port}`);
  assert.equal(p.run('stop', story).status, 0);
  assert.equal(p.calls(), '');
  assert.ok(taken.listening);
  assert.ok(!existsSync(p.home));
});

test("stopping a preview leaves its port's address alone once it leads somewhere else", (t) => {
  const p = preview(t);
  for (const target of ['unix:/tmp/other.sock', 'http://127.0.0.1:1', undefined]) {
    mkdirSync(p.home, { recursive: true });
    writeFileSync(join(p.home, 'server'), `61999 ${process.pid}\n`);
    p.serve('61999', target);
    const r = p.run('stop', story);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(p.calls(), '');
    assert.ok(!existsSync(p.home));
  }
});

test('a dead preview whose address still leads to its port has it taken down', (t) => {
  const p = preview(t);
  mkdirSync(p.home, { recursive: true });
  writeFileSync(join(p.home, 'server'), `61999 ${process.pid}\n`);
  p.serve('61999', 'http://127.0.0.1:61999');
  assert.equal(p.run('stop', story).status, 0);
  assert.equal(p.calls(), 'serve --https=61999 off\n');
});

test('a preview takes no port that already has a tailnet address', (t) => {
  const p = preview(t);
  const ports = Array.from({ length: 65536 - 49152 }, (_, i) => String(49152 + i));
  const free = ports.splice(ports.length >> 1, 2000);
  writeFileSync(join(p.root, 'serving.json'), JSON.stringify({ TCP: Object.fromEntries(ports.map((port) => [port, { HTTPS: true }])) }));
  const r = p.run(join(p.root, 'wt'), story);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(free.includes(String(p.server()[0])), String(p.server()[0]));
});
