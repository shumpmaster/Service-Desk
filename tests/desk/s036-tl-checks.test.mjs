// Spec S-036 AC5: which row each check and deploy is folded into, the closed fold's words, and the key's line (tl-checks.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeChecks, foldWords, keyWords, runSheet, isRunId, CHECKS_WORDS } from '../../src/lib/tl-checks.js';

const P = 'acme/Desk';
const sha = (c) => c.repeat(40);
const s12 = (c) => c.repeat(12);
const ev = (kind, id, over = {}) => ({ project: P, kind, id: `${P}/${kind}/${id}`, links: [], occurred_at: '2026-12-10T10:00:00Z', ...over });
const at = Date.parse('2026-12-10T11:00:00Z') / 1000;
const file = (over = {}) => ({ project: P, run: '9', made_at: '2026-12-10T12:00:00Z', pulls: [], main: [], deploys: [], left: 0, ...over });
const fail = (run, c, word = 'failed') => ({ run, commit: s12(c), flow: 'governance', word, ended: at });
const deploy = (run, c, word) => ({ run, commit: s12(c), env: 'production', word, at, by: null, approved: null, ended: at });
const DEPLOY = { failed: 'failed' };
const o = { now: '2026-12-10T12:05:00Z', tz: 'America/Chicago' };
const text = (n) => (typeof n === 'string' ? n : Array.isArray(n) ? n.map(text).join(' ') : n ? text(n.children) : '');

test('a check of main stands in the merge it ran on, or in the row that commit is folded into; one with no such row is counted', () => {
  const rows = [{ event: ev('merge', sha('a')), rolled: [ev('commit', sha('b'))] }, { event: ev('commit', sha('c')), rolled: [] }];
  const r = placeChecks(file({ main: [fail('1', 'a'), fail('2', 'b'), fail('3', 'c'), fail('4', 'd')], deploys: [deploy('5', 'e', 'failed')] }), { project: P, rows });
  assert.deepEqual([...r.by].map(([k, l]) => [k, l.length]), [[rows[0].event.id, 2], [rows[1].event.id, 1]]);
  assert.equal(r.left, 2);
  assert.match(keyWords(r, 'held', o), /^Shown: .* Checks and deploys as read at 6:00 am\. They have no number .* 2 more can’t be placed on this list\.$/);
});

test('the closed fold says what failed first, red; then the rest', () => {
  const rows = [{ event: ev('merge', sha('a')), rolled: [] }];
  const w = (f) => foldWords(placeChecks(file(f), { project: P, rows }).by.get(rows[0].event.id));
  assert.deepEqual(w({ main: [fail('1', 'a'), fail('2', 'a')], deploys: [deploy('5', 'a', DEPLOY.failed)] }), [{ words: '2 checks of main failed', state: 'failed' }, { words: '1 deploy failed', state: 'failed' }]);
});

test('a pull request\'s line goes once its newest commit is another than the one it is about', () => {
  const rows = [{ event: ev('pull request', 5), rolled: [] }];
  const f = file({ pulls: [[5, s12('a'), 'failed', at, at]] });
  const by = (tip) => placeChecks(f, { project: P, rows, tipOf: () => tip }).by.size;
  assert.deepEqual([by(sha('a')), by(sha('b')), by(null)], [1, 0, 1]);
  // a merged one's newest commit is the list's own: rebased since the file was made, it was written before and recorded after
  const own = (recorded_at) => placeChecks(f, { project: P, rows: [{ event: ev('pull request', 5, { links: [`https://github.com/${P}/commit/${sha('b')}`] }), rolled: [ev('commit', sha('b'), { recorded_at })] }] }).by.size;
  assert.deepEqual(['2026-12-10T12:30:00Z', '2026-12-10T11:30:00Z', 'not recorded'].map(own), [0, 1, 1]);
});

test('a pull request open when the file was made and off the open list since: its line shows only where the merge says its newest commit is the one checked', () => {
  const say = (line, over, tip = null) => placeChecks(file({ pulls: [line] }), { project: P, tipOf: () => tip, rows: [{ event: ev('pull request', 5, over), rolled: [ev('commit', sha('a')), ev('commit', sha('b'), { recorded_at: '2026-12-10T11:30:00Z' })] }] }).by.size;
  const open = [5, s12('a'), 'passed', 0, at, 1];
  const link = (c) => ({ links: [`https://github.com/${P}/commit/${sha(c)}`] });
  assert.deepEqual([say(open, {}, sha('a')), say(open, {}, sha('b'))], [1, 0], 'open still: the newest commit as just read');
  assert.deepEqual([say(open, { word: 'CLOSED' }), say(open, { word: 'CLOSED', ...link('a') })], [0, 0], 'closed without a merge: which was its newest is on no record');
  assert.deepEqual([say(open, { word: 'Merged', ...link('a') }), say(open, { word: 'Merged', ...link('b') }), say(open, { word: 'Merged' })], [1, 0, 0], 'merged: made before the file and pushed after it, too');
  // closed when the file was made: what was checked is its newest
  for (const line of [[5, s12('a'), 'passed'], [5, s12('a'), 'passed', at], [5, s12('a'), 'passed', 0, at]]) assert.deepEqual([say(line, { word: 'CLOSED' }), say(line, { word: 'Merged', ...link('a') })], [1, 1]);
});

test('an address holds the run\'s own number: with no file held, or the run not in it, the sheet says so and links to it', () => {
  assert.ok(isRunId(`${P}/check/123`) && isRunId(`${P}/deploy/123`) && !isRunId(`${P}/merge/${sha('a')}`));
  for (const checks of [null, placeChecks(file(), { project: P, rows: [] })]) {
    const r = runSheet(`${P}/deploy/123`, { checks, project: P, ...o, closeHref: '#/' });
    assert.ok(text(r.node).includes(CHECKS_WORDS.sheetNone));
    assert.ok(JSON.stringify(r.node).includes(`https://github.com/${P}/actions/runs/123`));
  }
});

test('the key\'s line: none held and none to be had; nothing yet while the first is on its way; what GitHub refused', () => {
  assert.equal(keyWords(null, 'cant', o), 'Checks and deploys couldn’t be read.');
  assert.equal(keyWords(null, 'waiting', o), null);
  assert.match(keyWords(placeChecks(file({ left: 2 }), { project: P, rows: [] }), 'held', o), /The checks of 2 pull requests couldn’t be read yet\.$/);
});
