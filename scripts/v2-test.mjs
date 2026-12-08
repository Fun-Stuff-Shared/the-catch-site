import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { openSnapshot, readSnapshot, readV2, spanReader, storySubjects, v1EventId, v2Manifests, valueText } from '../src/lib/v2.mjs';
import { fetchPinned, pullV2 } from './pull-v2.mjs';
import { pullState } from './pull-state.mjs';

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const TEXT = 'Intro 🗳️ then: Counties rejected 2.6% of ballots.';
const QUOTE = 'Counties rejected 2.6% of ballots.';
const STORY = 'ballots--2026-10-21-counties-reject-ballots';

function temp(t, prefix) {
  const root = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function snapshot(source, { label = 'Ballot rejections', quote = QUOTE, text = TEXT, subject = 'subject-a', span = undefined, stories = undefined, moved = {}, sourceAttributes = {}, format = 'sai-news-view/5', related = [], claim = {}, statementClaims = ['claim-a'], status = 'live' } = {}) {
  const textHash = sha256(TEXT);
  const start = Array.from(TEXT).indexOf('C');
  const view = {
    format, id: subject, kind: 'development', label,
    claims: [{ id: 'claim-a', attribute: 'rejection rate', kind: 'fact', state: 'established', level: 'reported', value: { type: 'quantity', amount: '2.6', unit: 'percent', dimension: 'share' }, as_of: '2026-10-20', statements: ['mention-a'], independent: 1, heads: ['mention-a'], basis: ['mention-a'], transitions: [{ kind: 'first_value', mention: 'mention-a', as_of: '2026-10-20' }], merged: [], ...claim }],
    statements: [{ id: 'mention-a', speaker: 'State Board', status, quote, span: span === undefined ? { text: textHash, start, end: start + Array.from(QUOTE).length } : span, claims: statementClaims, as_of: '2026-10-20' }],
    sources: [{ artifact: 'artifact-a', source: null, root: 'root-a', published_at: '2026-10-21', statements: 1, attributes: sourceAttributes }], related,
  };
  const viewBytes = JSON.stringify(view);
  const manifest = JSON.stringify({ format, moved, head: { seq: 1, sha: 'sha256:x' }, evaluated_at: '2026-11-02T00:00:00Z', policies: 'p', stories: stories === undefined ? { [STORY]: [subject] } : stories, views: { [subject]: { path: `views/${sha256(subject).slice(0, 24)}.json`, sha256: sha256(viewBytes) } }, texts: { [textHash]: `texts/${textHash}.txt` } });
  const id = sha256(manifest).slice(0, 24);
  const folder = join(source, 'snapshots', id);
  mkdirSync(join(folder, 'views'), { recursive: true });
  mkdirSync(join(folder, 'texts'), { recursive: true });
  writeFileSync(join(folder, 'views', `${sha256(subject).slice(0, 24)}.json`), viewBytes);
  writeFileSync(join(folder, `texts/${textHash}.txt`), text);
  writeFileSync(join(folder, 'manifest.json'), manifest);
  writeFileSync(join(source, 'CURRENT'), `${id}\n`);
  return id;
}

test('a pull copies the current snapshot, checks it whole, flips CURRENT and drops older snapshots', (t) => {
  const source = temp(t, 'v2-source-');
  const destination = temp(t, 'v2-site-');
  const first = snapshot(source);
  assert.deepEqual(pullV2({ source, destination }), { source, snapshot: first, views: 1 });
  const second = snapshot(source, { label: 'Ballot rejections, updated' });
  pullV2({ source, destination });
  assert.equal(readFileSync(join(destination, 'CURRENT'), 'utf8').trim(), second);
  assert.deepEqual(readdirSync(join(destination, 'snapshots')), [second]);
  assert.equal(readV2(destination).views.get('subject-a').label, 'Ballot rejections, updated');
  assert.deepEqual(pullV2({ destination }), { source: 'pinned', snapshot: second, views: 1 });
});

test('spans count code points, so a quote after an emoji still lands on its text', (t) => {
  const source = temp(t, 'v2-source-');
  const id = snapshot(source);
  assert.equal(readSnapshot(join(source, 'snapshots', id), id).views.get('subject-a').statements[0].quote, QUOTE);
});

test('a full read checks every text the manifest names, including one no statement quotes', (t) => {
  const source = temp(t, 'v2-texts-');
  const base = snapshot(source);
  const spare = 'A text no statement quotes.';
  for (const [bytes, path, message] of [['tampered', null, /text hash mismatch/], [spare, 'texts/elsewhere.txt', /text path differs from its hash: texts\/elsewhere.txt/], [spare, null, null]]) {
    const manifest = JSON.parse(readFileSync(join(source, 'snapshots', base, 'manifest.json')));
    manifest.texts[sha256(spare)] = path ?? `texts/${sha256(spare)}.txt`;
    const raw = JSON.stringify(manifest);
    const id = sha256(raw).slice(0, 24);
    const folder = join(source, 'snapshots', id);
    cpSync(join(source, 'snapshots', base), folder, { recursive: true });
    writeFileSync(join(folder, 'manifest.json'), raw);
    writeFileSync(join(folder, `texts/${sha256(spare)}.txt`), bytes);
    if (message) assert.throws(() => readSnapshot(folder, id), message);
    else assert.equal(readSnapshot(folder, id).views.get('subject-a').statements[0].quote, QUOTE);
  }
});

test('a pinned open reads only its manifest, while a full read and copy reject corrupted files', (t) => {
  const source = temp(t, 'v2-lazy-');
  const id = snapshot(source);
  const folder = join(source, 'snapshots', id);
  const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json')));
  writeFileSync(join(folder, manifest.views['subject-a'].path), 'not JSON');
  rmSync(join(folder, 'texts'), { recursive: true });
  const opened = openSnapshot(folder, id);
  assert.equal(opened.views.size, 1);
  assert.deepEqual([...opened.views.keys()], ['subject-a']);
  assert.deepEqual(storySubjects(opened, { story: STORY, subjects: ['subject-a'] }), ['subject-a']);
  assert.deepEqual(pullV2({ destination: source }), { source: 'pinned', snapshot: id, views: 1 });
  assert.throws(() => opened.views.get('subject-a'), /view hash mismatch: subject-a/);
  mkdirSync(join(folder, 'texts'));
  writeFileSync(join(folder, Object.values(manifest.texts)[0]), TEXT);
  assert.throws(() => readSnapshot(folder, id), /view hash mismatch/);
  assert.throws(() => pullV2({ source, destination: temp(t, 'v2-copy-') }), /view hash mismatch/);
});

test('lazy gets cache used views but scanning values does not retain unused views', (t) => {
  const source = temp(t, 'v2-lazy-');
  const id = snapshot(source);
  const folder = join(source, 'snapshots', id);
  const opened = readV2(source);
  assert.equal(opened.views.get('missing'), undefined);
  assert.equal(opened.views.has('missing'), false);
  const scanned = [...opened.views.values()][0];
  const view = opened.views.get('subject-a');
  assert.notEqual(view, scanned);
  assert.equal(view.label, 'Ballot rejections');
  const path = join(folder, opened.manifest.views['subject-a'].path);
  rmSync(path);
  assert.equal(opened.views.get('subject-a'), view);
  assert.equal([...opened.views.values()][0], view);
  assert.equal(readV2(source), opened);
});

test('lazy gets and iteration reject changed view bytes even when format and id still match', (t) => {
  const source = temp(t, 'v2-lazy-hash-');
  const id = snapshot(source);
  const folder = join(source, 'snapshots', id);
  const opened = openSnapshot(folder, id);
  const path = join(folder, opened.manifest.views['subject-a'].path);
  const view = JSON.parse(readFileSync(path));
  writeFileSync(path, JSON.stringify({ ...view, label: 'Changed label' }));
  assert.throws(() => opened.views.get('subject-a'), /v2 view hash mismatch: subject-a/);
  assert.throws(() => [...opened.views.values()], /v2 view hash mismatch: subject-a/);
});

test('span slices match code-point slices around astral characters and empty bounds', () => {
  for (const text of ['', 'plain text', 'a😀b🗳️c', '\ud800a😀']) {
    const read = spanReader(text);
    for (const start of [undefined, -20, -2, 0, 1, 2, 4, 20]) {
      for (const end of [undefined, -20, -1, 0, 1, 3, 5, 20]) {
        assert.equal(read(start, end), Array.from(text).slice(start, end).join(''));
      }
    }
  }
});

test('subject ids outside the basic plane do not disturb the snapshot id, which hashes manifest bytes', (t) => {
  for (const subject of ['\uE000-subject', '\u{10000}-subject']) {
    const source = temp(t, 'v2-source-');
    const destination = temp(t, 'v2-site-');
    const id = snapshot(source, { subject });
    assert.equal(pullV2({ source, destination }).snapshot, id);
    assert.ok(readV2(destination).views.has(subject));
  }
});

test('a bad snapshot is refused and the site keeps the snapshot it had', (t) => {
  const destination = temp(t, 'v2-site-');
  const good = temp(t, 'v2-source-');
  const kept = snapshot(good);
  pullV2({ source: good, destination });
  for (const [options, message] of [[{ label: 'b1', text: TEXT.replace('2.6', '9.9') }, /text hash mismatch/], [{ label: 'b2', quote: 'Counties rejected 9.9% of ballots.' }, /quote is not at its span/]]) {
    const source = temp(t, 'v2-bad-');
    snapshot(source, options);
    assert.throws(() => pullV2({ source, destination }), message);
    assert.equal(readFileSync(join(destination, 'CURRENT'), 'utf8').trim(), kept);
    assert.deepEqual(readdirSync(join(destination, 'snapshots')), [kept]);
  }
  const forged = temp(t, 'v2-forged-');
  const id = snapshot(forged, { label: 'b3' });
  const manifestPath = join(forged, 'snapshots', id, 'manifest.json');
  writeFileSync(manifestPath, readFileSync(manifestPath, 'utf8').replace('"seq":1', '"seq":2'));
  assert.throws(() => pullV2({ source: forged, destination }), /does not hash to its id/);
  const unanchored = temp(t, 'v2-unanchored-');
  snapshot(unanchored, { label: 'b4', span: null });
  assert.throws(() => pullV2({ source: unanchored, destination }), /has no text span: mention-a/);
  assert.equal(readFileSync(join(destination, 'CURRENT'), 'utf8').trim(), kept);
  assert.deepEqual(readdirSync(join(destination, 'snapshots')), [kept]);
});

test('a v2 story takes its subjects from its manifest, and its route maps to the v1 view it replaces', (t) => {
  const destination = temp(t, 'v2-site-');
  const source = temp(t, 'v2-source-');
  snapshot(source);
  pullV2({ source, destination });
  const manifests = temp(t, 'v2-manifests-');
  const route = '/events/ballots/2026-10-21-counties-reject-ballots/';
  writeFileSync(join(manifests, `${STORY}.json`), JSON.stringify({ story: route, v2: true, v2_subjects: ['subject-a'] }));
  const subjects = (where) => storySubjects(readV2(destination), v2Manifests(where).find((row) => row.route === route));
  assert.deepEqual(subjects(manifests), ['subject-a']);
  assert.equal(v1EventId(route), 'event-ballots-2026-10-21-counties-reject-ballots');
  rmSync(join(manifests, `${STORY}.json`));
  writeFileSync(join(manifests, 'other--2026-10-21-elsewhere.json'), JSON.stringify({ story: route, v2: true }));
  assert.throws(() => subjects(manifests), /v2_subjects must list its subjects/);
  writeFileSync(join(manifests, 'other--2026-10-21-elsewhere.json'), JSON.stringify({ story: route, v2: true, v2_subjects: ['subject-gone'] }));
  assert.throws(() => subjects(manifests), /lacks subjects of story other--2026-10-21-elsewhere: subject-gone/);
  writeFileSync(join(manifests, 'other--2026-10-21-elsewhere.json'), JSON.stringify({ story: route, v2: true, state_event_id: 'event-x' }));
  assert.throws(() => subjects(manifests), /either v1 state or v2/);
  writeFileSync(join(manifests, 'other--2026-10-21-elsewhere.json'), JSON.stringify({ story: route, v2: ['subject-a'] }));
  assert.throws(() => subjects(manifests), /v2 must be true/);
});

test('a snapshot whose story index leaves a view out, repeats a subject within a story or invents one is refused', (t) => {
  for (const [stories, message] of [[{}, /view is under no story: subject-a/], [{ a: ['subject-a', 'subject-a'] }, /lists a subject twice: a/], [{ a: ['subject-a', 'subject-b'] }, /lacks: a subject-b/], [{ a: [] }, /lists no subjects: a/], [null, /no story index/]]) {
    const source = temp(t, 'v2-stories-');
    snapshot(source, { stories });
    assert.throws(() => readV2(source), message);
  }
});

test('a view holds its claims whole: statements name only held claims, heads and basis are among the claim\'s statements, and merged names only folded ids', (t) => {
  const ok = temp(t, 'v2-claims-');
  snapshot(ok, { claim: { merged: ['claim-folded'] } });
  assert.deepEqual(readV2(ok).views.get('subject-a').claims[0].merged, ['claim-folded']);
  for (const [options, message] of [
    [{ statementClaims: ['claim-a', 'claim-folded'] }, /statement names a claim the view does not hold: mention-a/],
    [{ claim: { heads: ['mention-b'] } }, /heads or basis are not among its statements: claim-a/],
    [{ claim: { basis: ['mention-x'] } }, /heads or basis are not among its statements: claim-a/],
    [{ claim: { merged: ['claim-a'] } }, /merged claims are not folded ids: claim-a/],
    [{ claim: { merged: undefined } }, /merged claims are not folded ids: claim-a/],
    [{ claim: { statements: [], heads: [], basis: [] } }, /statements are not the live statements that name it: claim-a/],
    [{ statementClaims: [], claim: { heads: [], basis: [] } }, /statements are not the live statements that name it: claim-a/],
    [{ status: 'withdrawn', claim: { heads: [], basis: [] } }, /statements are not the live statements that name it: claim-a/],
    [{ claim: { statements: ['mention-a', 'mention-a'] } }, /statements are not the live statements that name it: claim-a/],
  ]) {
    const source = temp(t, 'v2-claims-bad-');
    const id = snapshot(source, options);
    assert.throws(() => readSnapshot(join(source, 'snapshots', id), id), message);
    assert.throws(() => pullV2({ source, destination: temp(t, 'v2-claims-site-') }), message);
  }
  const withdrawn = temp(t, 'v2-claims-withdrawn-');
  snapshot(withdrawn, { status: 'withdrawn', claim: { statements: [], heads: [], basis: [] } });
  assert.deepEqual(readV2(withdrawn).views.get('subject-a').claims[0].statements, []);
});

test('a development may be indexed under several stories', (t) => {
  const source = temp(t, 'v2-stories-');
  snapshot(source, { stories: { a: ['subject-a'], b: ['subject-a'] } });
  assert.deepEqual(readV2(source).manifest.stories, { a: ['subject-a'], b: ['subject-a'] });
});

test('only format 5 reads, and its related ops are (op, target, other) triples', (t) => {
  const ok = temp(t, 'v2-related-');
  snapshot(ok, { related: [['merge', 'subject-a', 'subject-b'], ['restore', 'subject-a', 'subject-b']] });
  assert.equal(readV2(ok).views.get('subject-a').related.length, 2);
  for (const [options, message] of [[{ format: 'sai-news-view/4' }, /Unknown v2 snapshot format: sai-news-view\/4/], [{ related: [['merge', 'subject-a']] }, /related is not a list of \(op, target, other\)/], [{ related: [{ op: 'merge' }] }, /related is not/], [{ related: null }, /related is not/], [{ related: [['merge', '', 'subject-b']] }, /related is not/]]) {
    const source = temp(t, 'v2-related-bad-');
    const id = snapshot(source, options);
    assert.throws(() => readSnapshot(join(source, 'snapshots', id), id), message);
  }
});

test('the committed v1 views hold no story or chain view of a v2 story, nor the v1 events published under them', (t) => {
  const destination = temp(t, 'v1-site-');
  const manifests = temp(t, 'v1-manifests-');
  const route = '/events/ballots/2026-10-21-counties-reject-ballots/';
  writeFileSync(join(manifests, `${STORY}.json`), JSON.stringify({ story: route, v2: true, v2_subjects: ['subject-a'] }));
  const event = { id: 'event-kept', label: 'event-kept', period: '2026-10', status: 'published' };
  writeFileSync(join(destination, 'event-kept.json'), JSON.stringify({ event, status: 'published', root_id: 'event-kept', edges: [], evidence: [] }));
  writeFileSync(join(destination, 'chain-event-kept.json'), JSON.stringify({ id: 'event-kept', root: event, events: [{ ...event, slots: [] }], outlet_count: 1, tracked: [] }));
  assert.deepEqual(pullState({ destination, manifests }), { source: 'committed', events: 1, chains: 1 });
  const later = (id, extra) => writeFileSync(join(destination, `${id}.json`), JSON.stringify({ event: { id, label: id, period: '2026-10', status: 'published' }, status: 'published', root_id: v1EventId(route), edges: [], evidence: [], ...extra }));
  later('event-under-v2');
  later('event-after-it', { root_id: 'event-elsewhere', follows: 'event-under-v2' });
  writeFileSync(join(destination, 'event-folded.json'), JSON.stringify({ event: { id: 'event-folded', label: 'event-folded', period: '2026-10', status: 'merged' }, status: 'merged', survivor: 'event-under-v2', edges: [], evidence: [] }));
  const under = ['event-after-it.json', 'event-folded.json', 'event-under-v2.json'];
  assert.throws(() => pullState({ destination, manifests }), (error) => under.every((name) => error.message.includes(name)));
  for (const name of under) rmSync(join(destination, name));
  writeFileSync(join(destination, `${v1EventId(route)}.json`), '{}');
  assert.throws(() => pullState({ destination, manifests }), /Committed v1 views remain for v2 stories/);
});

test('a snapshot written by the sai-core renderer reads and checks in the site', () => {
  const { views } = readV2(join(process.cwd(), 'scripts/fixtures/v2-rendered'));
  assert.ok(views.size >= 1);
});

function pageSite(t, id, dist) {
  const write = (path, html) => { mkdirSync(join(dist, path), { recursive: true }); writeFileSync(join(dist, path, 'index.html'), html); };
  const statementHtml = `<li data-v2-statement="mention-a"><blockquote>${QUOTE}</blockquote></li>`;
  return {
    write, statementHtml,
    story: (subject, home, { shown = subject, extra = '', statements = statementHtml, link = home.claim({ id: 'claim-a' }) } = {}) => `<details data-v2-snapshot="${id}"><section data-v2-subject="${shown}"><section data-v2-attribute="rejection rate"><article data-v2-claim="claim-a">${statements}<a data-v2-claim-link="claim-a" href="${link}">1 statement</a></article></section>${extra}<a data-v2-claims-link href="${home.claims}">All</a><li data-v2-source="artifact-a">root-a</li></section></details>`,
    claimsPage: (subject, claims = '<article data-v2-claim="claim-a"></article>') => `<main data-v2-claims-page="${id}" data-v2-subject="${subject}"><section data-v2-attribute="rejection rate">${claims}</section></main>`,
    homePage: (subject) => `<main data-v2-development="${subject}"></main>`,
    claimPage: (subject, statements = statementHtml) => `<main data-v2-claim-page="${id}" data-v2-subject="${subject}" data-v2-claim="claim-a">${statements}</main>`,
  };
}

test('subject homes are plain ids where they can be and otherwise readable and distinct', async () => {
  const { subjectSlug } = await import('../src/lib/v2-brief.mjs');
  assert.equal(subjectSlug('development-doj-california-voter-list-analysis'), 'development-doj-california-voter-list-analysis');
  const spaced = subjectSlug('development-ncse absentee-ballot-guidance-2026-09-04');
  assert.match(spaced, /^development-ncse-absentee-ballot-guidance-2026-09-04-[0-9a-f]{8}$/);
  assert.notEqual(subjectSlug('A b'), subjectSlug('a-b'));
  assert.notEqual(subjectSlug('a b'), subjectSlug('a_b'));
  assert.equal(subjectSlug('a b'), subjectSlug('a b'));
  assert.match(subjectSlug('\u{10000}'), /^subject-[0-9a-f]{8}$/);
});

test('the brief ranks disputed claims first, then unjudged ones, then by independent sources, then by recency, and picks one statement per root first', async () => {
  const { bestStatements, claimSlug, competingValues, rankClaims, sourceLabel } = await import('../src/lib/v2-brief.mjs');
  const claim = (id, state, independent, as_of, statements = [], heads = []) => ({ id, state, independent, as_of, statements, heads, basis: heads, transitions: [] });
  const statement = (id, artifact, as_of, value = null) => ({ id, artifact, as_of, value, claims: [], quote: id, speaker: 's', status: 'live' });
  const view = {
    claims: [claim('old-two', 'established', 2, '2026-10-01'), claim('new-one', 'established', 1, '2026-10-20'), claim('disputed', 'disputed', 1, '2026-09-01', ['m1', 'm2', 'm3'], ['m1', 'm3']), claim('new-two', 'established', 2, '2026-10-10'), claim('unjudged', 'unjudged', 3, '2026-10-30')],
    statements: [statement('m1', 'a1', '2026-09-01', { type: 'enum', value: 'open' }), statement('m2', 'a2', '2026-09-03'), statement('m3', 'a3', '2026-09-02', { type: 'enum', value: 'closed' })],
    sources: [{ artifact: 'a1', root: 'r1' }, { artifact: 'a2', root: 'r1' }, { artifact: 'a3', root: 'r2' }],
  };
  assert.deepEqual(rankClaims(view).map((c) => c.id), ['disputed', 'unjudged', 'new-two', 'old-two', 'new-one']);
  assert.deepEqual(bestStatements(view, view.claims[2]).map((s) => s.id), ['m3', 'm1']);
  assert.deepEqual(bestStatements(view, view.claims[2], 3).map((s) => s.id), ['m3', 'm1', 'm2']);
  assert.deepEqual(competingValues(view, view.claims[2]).map((s) => s.value.value), ['open', 'closed']);
  assert.equal(claimSlug('claim-6d59f6f7'), 'claim-6d59f6f7');
  assert.match(claimSlug('claim with space'), /^h-[0-9a-f]{24}$/);
  assert.deepEqual(sourceLabel({ artifact: 'artifact-a', attributes: {} }), { publisher: null, title: null, fallback: true, text: 'artifact-a' });
  assert.equal(sourceLabel({ artifact: 'artifact-a', publisher: 'AP', title: 'Counties reject ballots', attributes: {} }).text, 'AP, Counties reject ballots');
  assert.equal(sourceLabel({ artifact: 'artifact-a', title: 'Counties reject ballots', attributes: {} }).fallback, false);
});

test('claims are grouped by attribute within their priority band, in the order each group first ranks', async () => {
  const { attributeGroups, briefGroups, rankClaims } = await import('../src/lib/v2-brief.mjs');
  const claim = (id, attribute, state, independent) => ({ id, attribute, state, independent, as_of: '2026-10-01', statements: [], heads: [], basis: [], transitions: [] });
  const view = { claims: [claim('rate-settled', 'rate', 'established', 3), claim('rate-disputed', 'rate', 'disputed', 1), claim('count-unjudged', 'count', 'unjudged', 1), claim('date-two', 'date', 'established', 2), claim('rate-one', 'rate', 'established', 1)], statements: [], sources: [] };
  const shape = (groups) => groups.map(([attribute, claims]) => [attribute, claims.map((c) => c.id)]);
  assert.deepEqual(shape(attributeGroups(view)), [['rate', ['rate-disputed']], ['count', ['count-unjudged']], ['rate', ['rate-settled', 'rate-one']], ['date', ['date-two']]]);
  const band = (id) => ({ d: 2, u: 1 })[view.claims.find((c) => c.id === id).state[0]] ?? 0;
  const flat = attributeGroups(view).flatMap(([, claims]) => claims.map((c) => c.id));
  assert.deepEqual(flat.map(band), rankClaims(view).map((c) => band(c.id)));
  assert.deepEqual(shape(briefGroups(view)), shape(attributeGroups(view)));
});

test('a quantity renders as a point or as a range between its bounds', () => {
  assert.equal(valueText({ type: 'quantity', amount: '2.6', unit: 'percent', dimension: 'share' }), '2.6 percent');
  assert.equal(valueText({ type: 'quantity', amount: '91', unit: 'percent', dimension: 'metric=somali-population-citizenship-us' }), '91 percent (somali population citizenship us)');
  assert.equal(valueText({ type: 'quantity', amount: '17000', unit: 'property owners', dimension: 'organization=nyc-department-of-finance;date=july;metric=recipients-of-initial-determination-notices' }), '17,000 property owners (recipients of initial determination notices)');
  assert.equal(valueText({ type: 'quantity', amount: '4', unit: 'individuals', dimension: 'organization=department-of-justice;date=2026-05-01' }), '4 individuals');
  assert.equal(valueText({ type: 'quantity', amount: '3.50', upper: '3.75', unit: 'percent', dimension: 'rate' }), '3.50–3.75 percent');
  assert.equal(valueText({ type: 'forecast', outcome: { type: 'quantity', amount: '1', upper: '2', unit: 'cuts', dimension: 'n' }, horizon: { at: '2026-12-31' } }), '1–2 cuts by December 31, 2026');
});

const packedFixture = (t, options = {}) => {
  const source = temp(t, 'v2-source-');
  const id = snapshot(source, options);
  const archive = join(temp(t, 'v2-store-'), `${id}.tgz`);
  execFileSync('tar', ['-czf', archive, '-C', join(source, 'snapshots', id), 'manifest.json', 'views', 'texts']);
  return { id, archive, store: dirname(archive) };
};

async function serve(t, store) {
  const server = createServer((request, response) => {
    const path = join(store, request.url);
    if (!existsSync(path)) { response.writeHead(404); response.end(); return; }
    response.writeHead(200); response.end(readFileSync(path));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

function siteFixture(destination, id, overrides = {}) {
  const bytes = Buffer.from(JSON.stringify({ format: 'sai-news-view/5', id, views: ['subject-a'], moved: { folded: 'subject-a' }, ...overrides }));
  mkdirSync(join(destination, 'site'), { recursive: true });
  writeFileSync(join(destination, 'site', `${id}.json`), bytes);
  writeFileSync(join(destination, 'CURRENT'), `${id}\n`);
  writeFileSync(join(destination, 'SITE_CURRENT'), `${id} ${sha256(bytes)}\n`);
  return bytes;
}

test('the producer site artifact and full snapshot give the same gate result for a moved story subject', async (t) => {
  const { checkV2Pages } = await import('./check-v2-pages.mjs');
  const source = temp(t, 'v2-moved-source-');
  const id = snapshot(source, { moved: { folded: 'subject-a' } });
  const archive = join(temp(t, 'v2-moved-archive-'), `${id}.tgz`);
  execFileSync('tar', ['-czf', archive, '-C', join(source, 'snapshots', id), 'manifest.json', 'views', 'texts']);
  const destination = temp(t, 'v2-moved-site-');
  execFileSync('python3', ['-c', `
import importlib.util
import sys
from pathlib import Path
spec = importlib.util.spec_from_file_location('refresh', 'scripts/refresh-v2-pin.py')
refresh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refresh)
data, pin = refresh.site_artifact(Path(sys.argv[1]))
destination = Path(sys.argv[2])
snapshot = pin.split()[0]
(destination / 'site').mkdir()
(destination / 'site' / f'{snapshot}.json').write_bytes(data)
(destination / 'SITE_CURRENT').write_text(pin)
(destination / 'CURRENT').write_text(snapshot + '\\n')
`, archive, destination]);
  const manifests = temp(t, 'v2-moved-manifests-');
  const dist = temp(t, 'v2-moved-dist-');
  const route = '/events/ballots/2026-10-21-counties-reject-ballots/';
  const story = { story: route, v2: true, v2_subjects: ['folded'] };
  const manifestPath = join(manifests, `${STORY}.json`);
  writeFileSync(manifestPath, JSON.stringify(story));
  pageSite(t, id, dist).write(route, '<main>The story</main>');
  assert.deepEqual(storySubjects(readV2(destination), { story: STORY, subjects: ['folded'] }), ['subject-a']);
  const full = checkV2Pages(dist, source, manifests);
  assert.deepEqual(full.failures, []);
  assert.deepEqual(checkV2Pages(dist, destination, manifests), full);
  writeFileSync(manifestPath, JSON.stringify({ ...story, v2_subjects: ['unknown'] }));
  const missing = checkV2Pages(dist, source, manifests);
  assert.match(missing.failures[0], /lacks subjects/);
  assert.deepEqual(checkV2Pages(dist, destination, manifests), missing);
});

test('a site-only snapshot resolves subjects, refuses bodies, and rechecks both pins and bytes on every open', (t) => {
  const destination = temp(t, 'v2-site-only-');
  const id = 'a'.repeat(24);
  const bytes = siteFixture(destination, id);
  const opened = readV2(destination);
  assert.equal(opened.views.size, 1);
  assert.deepEqual([...opened.views.keys()], ['subject-a']);
  assert.deepEqual(storySubjects(opened, { story: STORY, subjects: ['folded', 'subject-a'] }), ['subject-a']);
  assert.throws(() => opened.views.get('subject-a'), /view bodies require the full snapshot/);
  assert.throws(() => opened.views.values(), /view bodies require the full snapshot/);
  assert.deepEqual(pullV2({ destination }), { source: 'pinned', snapshot: id, views: 1 });
  writeFileSync(join(destination, 'site', `${id}.json`), 'corrupted');
  assert.throws(() => readV2(destination), /site hash mismatch/);
  writeFileSync(join(destination, 'site', `${id}.json`), bytes);
  writeFileSync(join(destination, 'SITE_CURRENT'), `${'b'.repeat(24)} ${sha256(bytes)}\n`);
  assert.throws(() => readV2(destination), /site pointer id does not match CURRENT/);
  siteFixture(destination, id, { id: 'b'.repeat(24) });
  assert.throws(() => readV2(destination), /site id does not match CURRENT/);
  siteFixture(destination, id, { views: [] });
  assert.equal(readV2(destination).views.size, 0);
  assert.throws(() => storySubjects(readV2(destination), { story: STORY, subjects: ['subject-a'] }), /lacks subjects/);
  process.env.CATCH_DEVELOPMENTS = '1';
  try { assert.throws(() => readV2(destination), /CATCH_DEVELOPMENTS=1 requires the full snapshot/); }
  finally { delete process.env.CATCH_DEVELOPMENTS; }
});

test('a production pull fetches only the pinned site artifact and refuses invalid downloads', async (t) => {
  const store = temp(t, 'v2-site-store-');
  const destination = temp(t, 'v2-site-only-');
  const id = 'a'.repeat(24);
  const bytes = siteFixture(store, id);
  writeFileSync(join(destination, 'CURRENT'), `${id}\n`);
  copyFileSync(join(store, 'SITE_CURRENT'), join(destination, 'SITE_CURRENT'));
  const options = { destination, store: await serve(t, store), accessKeyId: undefined };
  writeFileSync(join(store, 'site', `${id}.json`), 'corrupted');
  await assert.rejects(fetchPinned(options), /site hash mismatch/);
  assert.equal(existsSync(join(destination, 'site', `${id}.json`)), false);
  writeFileSync(join(store, 'site', `${id}.json`), bytes);
  await fetchPinned(options);
  assert.equal(existsSync(join(destination, 'snapshots')), false);
  assert.equal(readV2(destination).views.size, 1);
  await fetchPinned({ destination, accessKeyId: undefined });
});

test('developments still fetch the full archive when a site pointer exists, and prefer the full snapshot', async (t) => {
  const { id, store } = packedFixture(t);
  const destination = temp(t, 'v2-site-only-');
  siteFixture(destination, id);
  process.env.CATCH_DEVELOPMENTS = '1';
  try {
    await fetchPinned({ destination, store: await serve(t, store), accessKeyId: undefined });
    assert.equal(readV2(destination).views.get('subject-a').label, 'Ballot rejections');
  } finally { delete process.env.CATCH_DEVELOPMENTS; }
});

test('author tooling can request the full archive with a site pointer and developments off', async (t) => {
  const { id, store } = packedFixture(t);
  const destination = temp(t, 'v2-author-');
  siteFixture(destination, id);
  const previous = process.env.CATCH_FULL_SNAPSHOT;
  process.env.CATCH_FULL_SNAPSHOT = '1';
  try {
    await fetchPinned({ destination, store: await serve(t, store), accessKeyId: undefined });
    assert.ok(existsSync(join(destination, 'snapshots', id, 'manifest.json')));
    assert.equal(readV2(destination).views.get('subject-a').label, 'Ballot rejections');
  } finally {
    if (previous === undefined) delete process.env.CATCH_FULL_SNAPSHOT;
    else process.env.CATCH_FULL_SNAPSHOT = previous;
  }
});

test('the candidate command fetches full view bodies after a site-only fetch', async (t) => {
  const { id, store } = packedFixture(t, { claim: { independent: 3 } });
  const worktree = temp(t, 'v2-candidates-');
  const destination = join(worktree, 'data/v2');
  mkdirSync(destination, { recursive: true });
  mkdirSync(join(worktree, 'checks/manifests'), { recursive: true });
  siteFixture(destination, id);
  assert.equal(existsSync(join(destination, 'snapshots')), false);
  const url = await serve(t, store);
  const script = join(process.cwd(), 'scripts/v2-candidates.mjs');
  const output = await new Promise((resolve, reject) => {
    execFile(process.execPath, [script, '--days', '36500'], {
      cwd: worktree,
      env: { ...process.env, SAI_SNAPSHOTS_URL: url, SAI_SNAPSHOTS_ACCESS_KEY: '', SAI_SNAPSHOTS_SECRET_KEY: '' },
    }, (error, stdout, stderr) => error ? reject(new Error(`${error.message}\n${stderr}`)) : resolve(stdout));
  });
  assert.match(output, /subject-a\n  Ballot rejections/);
  assert.match(output, /most independent sources behind a claim: 3/);
  assert.ok(existsSync(join(destination, 'snapshots', id, 'manifest.json')));
});

test('a build fetches the snapshot git pins, checks it against the pin and keeps only it', async (t) => {
  const { id, store } = packedFixture(t);
  const destination = temp(t, 'v2-site-');
  writeFileSync(join(destination, 'CURRENT'), `${id}\n`);
  mkdirSync(join(destination, 'snapshots', 'older'), { recursive: true });
  await fetchPinned({ destination, store: await serve(t, store), accessKeyId: undefined });
  assert.deepEqual(readdirSync(join(destination, 'snapshots')), [id]);
  assert.equal(readV2(destination).views.get('subject-a').label, 'Ballot rejections');
  await fetchPinned({ destination, store: 'http://127.0.0.1:1', accessKeyId: undefined });
});

test('a pin with no snapshot, an unset store or an archive of other bytes fails and leaves nothing behind', async (t) => {
  const { id, archive, store } = packedFixture(t);
  const destination = temp(t, 'v2-site-');
  writeFileSync(join(destination, 'CURRENT'), `${id}\n`);
  await assert.rejects(fetchPinned({ destination, store: undefined, accessKeyId: undefined }), /SAI_SNAPSHOTS_URL is not set/);
  const url = await serve(t, store);
  const other = temp(t, 'v2-other-');
  const otherId = snapshot(other, { label: 'Other bytes' });
  const swapped = temp(t, 'v2-swapped-');
  cpSync(join(other, 'snapshots', otherId), join(swapped, 'snapshots', id), { recursive: true });
  execFileSync('tar', ['-czf', archive, '-C', join(swapped, 'snapshots', id), 'manifest.json', 'views', 'texts']);
  await assert.rejects(fetchPinned({ destination, store: url, accessKeyId: undefined }));
  assert.deepEqual(readdirSync(join(destination, 'snapshots')), []);
  rmSync(archive);
  await assert.rejects(fetchPinned({ destination, store: url, accessKeyId: undefined }), /answered 404/);
  assert.deepEqual(readdirSync(join(destination, 'snapshots')), []);
});

test('a source is named by its site when it carries no publisher or title, and by its artifact only when it has nothing else', async () => {
  const { sourceLabel } = await import('../src/lib/v2-brief.mjs');
  assert.deepEqual(sourceLabel({ artifact: 'a1', root: 'www.foxnews.com', attributes: { custody: 'missing' } }), { publisher: 'foxnews.com', title: null, fallback: false, text: 'foxnews.com' });
  assert.equal(sourceLabel({ artifact: 'a1', root: 'www.bls.gov', attributes: { source_title: 'Employment Situation' } }).text, 'bls.gov, Employment Situation');
  assert.equal(sourceLabel({ artifact: 'a1', root: 'x.com', publisher: 'BLS', title: 'Jobs', attributes: {} }).text, 'BLS, Jobs');
  assert.equal(sourceLabel({ artifact: 'a1', root: 'a'.repeat(64), uri: 'https://www.propublica.org/x', attributes: { source_title: 'From teacher to senator' } }).text, 'propublica.org, From teacher to senator');
  assert.equal(sourceLabel({ artifact: 'a1', root: 'a'.repeat(64), uri: 'custody:abc', attributes: { source_name: 'ProPublica' } }).text, 'ProPublica');
  assert.deepEqual(sourceLabel({ artifact: 'a1', root: null, attributes: {} }), { publisher: null, title: null, fallback: true, text: 'a1' });
});

test('a date reads at the precision its source gave it', () => {
  assert.equal(valueText({ type: 'date', at: { at: '2027-01-01', precision: 'year' } }), '2027');
  assert.equal(valueText({ type: 'date', at: { at: '2026-10-01', precision: 'month' } }), 'October 2026');
  assert.equal(valueText({ type: 'date', at: { at: '2026-10-09', precision: 'day' } }), 'October 9, 2026');
});

test('a development publishes on three independent sources behind a claim with a value, newest first', async () => {
  const { developmentEntry, rankClaims, selectedDevelopments } = await import('../src/lib/v2-brief.mjs');
  const claim = (id, independent, state = 'established') => ({ id, attribute: 'count', state, independent, statements: [], heads: [], basis: [] });
  const view = (id, published_at, claims) => ({ id, label: id, claims, statements: [], sources: [{ artifact: id, published_at }] });
  const views = [view('older', '2026-10-01T00:00:00Z', [claim('a', 3)]), view('newer', '2026-11-01T00:00:00Z', [claim('b', 4), claim('c', 1, 'disputed')]), view('thin', '2026-11-02T00:00:00Z', [claim('d', 2)]), view('emptied', '2026-11-02T00:00:00Z', [claim('e', 9, 'empty')])];
  const selected = selectedDevelopments({ views: new Map(views.map((item) => [item.id, item])) });
  assert.deepEqual(selected.map((item) => item.id), ['newer', 'older']);
  assert.deepEqual(rankClaims(views[3]), []);
  assert.deepEqual(developmentEntry(views[1]), { href: '/developments/newer/', title: 'newer', date: '2026-11-01', summary: '2 claims from 1 source; sources differ on 1' });
});

test('with development pages on, the page gate requires a selected development to have its home and its place on the list', async (t) => {
  process.env.CATCH_DEVELOPMENTS = '1';
  t.after(() => { delete process.env.CATCH_DEVELOPMENTS; });
  const { checkV2Pages } = await import('./check-v2-pages.mjs');
  const { subjectPaths } = await import('../src/lib/v2-brief.mjs');
  const source = temp(t, 'v2-source-');
  const destination = temp(t, 'v2-site-');
  const id = snapshot(source, { claim: { independent: 3 } });
  pullV2({ source, destination });
  const manifests = temp(t, 'v2-manifests-');
  const dist = temp(t, 'v2-dist-');
  const site = pageSite(t, id, dist);
  const home = subjectPaths('subject-a');
  site.write(home.claims, site.claimsPage('subject-a'));
  site.write(home.claim({ id: 'claim-a' }), site.claimPage('subject-a'));
  assert.deepEqual(checkV2Pages(dist, destination, manifests).failures, ['subject-a: development page missing at /developments/subject-a/', 'developments list page missing: /developments/']);
  site.write(home.home, site.homePage('subject-a'));
  site.write('/developments/', '<a data-v2-development-link href="/developments/other/"></a>');
  assert.match(checkV2Pages(dist, destination, manifests).failures[0], /\/developments\/: lists 1 developments, not the selection's page in order/);
  site.write('/developments/', `<a data-v2-development-link href="${home.home}"></a>`);
  assert.deepEqual(checkV2Pages(dist, destination, manifests).failures, []);
});

test('a story naming a subject that folded into another shows the survivor once', async () => {
  const { storySubjects } = await import('../src/lib/v2.mjs');
  const snapshot = { id: 's', views: new Map([['kept', {}]]), manifest: { moved: { middle: 'kept', first: 'kept', orphan: 'gone' } } };
  assert.deepEqual(storySubjects(snapshot, { story: 'a', subjects: ['kept', 'middle', 'first'] }), ['kept']);
  assert.throws(() => storySubjects(snapshot, { story: 'a', subjects: ['gone', 'orphan'] }), /lacks subjects of story a: gone, orphan/);
});

test('amounts group their thousands, including a range and a decimal', () => {
  assert.equal(valueText({ type: 'quantity', amount: '20000', unit: 'ballots' }), '20,000 ballots');
  assert.equal(valueText({ type: 'quantity', amount: '1250000.5', upper: '2000000', unit: 'dollars' }), '1,250,000.5–2,000,000 dollars');
  assert.equal(valueText({ type: 'quantity', amount: '950', unit: 'people' }), '950 people');
});

test('a source speaking in its own voice has no speaker on the page, and attributes read as headings', async () => {
  const { attributeHeading, statedBy } = await import('../src/lib/v2-brief.mjs');
  assert.equal(statedBy({ speaker: "outlet's own" }), null);
  assert.equal(statedBy({ speaker: 'Liz Landers' }), 'Liz Landers');
  assert.equal(attributeHeading('poll_result'), 'Poll results');
  assert.equal(attributeHeading('new_thing'), 'New thing');
});

test('development pages are off unless the build asks, and the gate refuses one that appears anyway', async (t) => {
  const { checkV2Pages } = await import('./check-v2-pages.mjs');
  const { publishedDevelopments, subjectPaths } = await import('../src/lib/v2-brief.mjs');
  const source = temp(t, 'v2-source-');
  const destination = temp(t, 'v2-site-');
  const id = snapshot(source, { claim: { independent: 3 } });
  pullV2({ source, destination });
  const read = readV2(destination);
  assert.deepEqual(publishedDevelopments(read, {}), []);
  assert.equal(publishedDevelopments(read, { CATCH_DEVELOPMENTS: '1' }).length, 1);
  const manifests = temp(t, 'v2-manifests-');
  const dist = temp(t, 'v2-dist-');
  const site = pageSite(t, id, dist);
  const route = '/events/ballots/2026-10-21-counties-reject-ballots/';
  writeFileSync(join(manifests, `${STORY}.json`), JSON.stringify({ story: route, v2: true, v2_subjects: ['subject-a'] }));
  site.write(route, '<main>The story</main>');
  assert.deepEqual(checkV2Pages(dist, destination, manifests).failures, []);
  site.write(route, `<details data-v2-snapshot="${id}"></details>`);
  assert.deepEqual(checkV2Pages(dist, destination, manifests).failures, [`${route}: an authored page shows a machine brief`]);
  site.write(route, '<main>The story</main>');
  writeFileSync(join(manifests, `${STORY}.json`), JSON.stringify({ story: route, v2: true, v2_subjects: ['subject-gone'] }));
  assert.match(checkV2Pages(dist, destination, manifests).failures[0], /lacks subjects of story .*subject-gone/);
  writeFileSync(join(manifests, `${STORY}.json`), JSON.stringify({ story: route, v2: true, v2_subjects: ['subject-a'] }));
  site.write(subjectPaths('subject-a').home, site.homePage('subject-a'));
  site.write('/developments/', '');
  const failures = checkV2Pages(dist, destination, manifests).failures;
  assert.ok(failures.some((failure) => failure.includes('list page exists with development pages off')));
  site.write('/', '<div data-latest-developments></div>');
  writeFileSync(join(dist, 'search-index.json'), JSON.stringify([{ href: '/developments/subject-a/' }]));
  const shown = checkV2Pages(dist, destination, manifests).failures;
  assert.ok(shown.some((failure) => failure.includes('home page lists developments')));
  assert.ok(shown.some((failure) => failure.includes('search-index.json: lists developments')));
});
