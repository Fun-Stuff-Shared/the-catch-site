import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

const source = readFileSync(new URL('../skills/catch-orchestrate/scripts/close-story.sh', import.meta.url), 'utf8');
const story = 'storms--2026-12-01-flood';

function fixture(t, sessions) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'catch-close-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const site = join(root, 'site'), bin = join(root, 'bin'), log = join(root, 'log');
  const put = (path, text, mode) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text, { mode }); };
  const git = (...args) => assert.equal(spawnSync('git', ['-C', site, '-c', 'core.hooksPath=/dev/null', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args]).status, 0);
  put(join(site, `checks/manifests/${story}.json`), JSON.stringify({ story_title: 'Storm floods the camp' }));
  put(join(site, 'scripts/send-story-to-v2.py'), '');
  put(join(site, '.gitignore'), '.worktrees/\n');
  git('init', '-qb', 'main');
  git('add', '.');
  git('commit', '-qm', 'base');
  const wt = join(site, '.worktrees/flood');
  git('worktree', 'add', '-q', wt, '-b', 'author/flood');
  put(join(wt, 'notes.txt'), 'kept');
  const listed = sessions.map((s) => ({ listed: true, status: 'idle', cwd: wt, ...s }));
  put(join(bin, 'agenthail'), `#!/bin/sh\nif [ "$1" = list ]; then cat <<'JSON'\n${JSON.stringify({ sessions: listed })}\nJSON\nelse printf '%s\\n' "$*" >> '${log}'; fi\n`, 0o755);
  put(join(root, 'preview.sh'), `print "preview $*" >> '${log}'\n`);
  put(join(root, 'close-story.sh'), source.replace('site=/Volumes/4/GitHub/the-catch-site', `site=${site}`));
  const run = (...args) => spawnSync('zsh', ['-f', join(root, 'close-story.sh'), wt, ...args], {
    cwd: root, encoding: 'utf8', env: { ...process.env, CATCH_BASE: 'main', PATH: [bin, process.env.PATH].join(delimiter) },
  });
  return { wt, site, run, log: () => (existsSync(log) ? readFileSync(log, 'utf8') : '') };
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
