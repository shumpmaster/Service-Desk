// Spec S-036 AC5: which row each check and deploy is folded into, the closed fold's words, and the key's line (tl-checks.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { placeChecks, foldWords, keyWords, runSheet, isRunId, CHECKS_WORDS } from '../../src/lib/tl-checks.js';
import { makeEvent } from '../../src/lib/eventbase.js';
import { CONFIG } from './helpers.mjs';
import { FIXED_AT, deskRead, fixedPulls, makeRepo } from './ready-records.mjs';

const P = 'acme/Desk';
const sha = (c) => c.repeat(40);
const s12 = (c) => c.repeat(12);
// a step in the reader's own form, so none carries a field the real ones lack
const ev = (kind, id, over = {}) => makeEvent({ project: P, step: (e) => e }, { kind, sourceId: id, source: `made/${id}`, state: 'done', word: 'Done', links: [], occurred_at: '2026-12-10T10:00:00Z', ...over });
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

test('a pull request open when the file was made and off the open list since: its line shows only where the merge says its newest commit is the one checked', async () => {
  // the steps are the page's own: a project's records read by the desk, its pull requests merged by hand, squashed and closed
  const dir = mkdtempSync(join(tmpdir(), 's036-checks-'));
  try {
    const SD = CONFIG.projects.find((x) => x.name === 'Service-Desk');
    const put = (on, minute, files, message, from) => ({ on, from, by: 'builder', at: `2026-10-06T10:${minute}:00Z`, message, files });
    const git = makeRepo(dir, [put('build/squashed', 10, { 'src/s.js': '1;\n' }, 'Squashed', 'main'), put('build/shut', 20, { 'src/c.js': '1;\n' }, 'Shut', 'main'), put('main', 30, { 'src/s.js': '1;\n' }, 'Squashed (#3)')]);
    const tip = (ref) => git(['rev-parse', ref]).trim();
    const pulls = fixedPulls(SD, git);
    const page = JSON.parse(pulls.pages[0]);
    const nodes = page.data.repository.pullRequests.nodes;
    const [open, merged] = nodes;
    nodes.unshift({ ...open, number: 4, title: 'Shut', state: 'CLOSED', headRefName: 'build/shut', createdAt: '2026-10-06T10:21:00Z', closedAt: '2026-10-06T10:40:00Z' },
      { ...merged, number: 3, title: 'Squashed', headRefName: 'build/squashed', createdAt: '2026-10-06T10:11:00Z', mergedAt: '2026-10-06T10:30:00Z', closedAt: '2026-10-06T10:30:00Z', mergeCommit: { oid: tip('main'), message: 'Squashed (#3)', author: { name: 'GitHub' } } });
    pulls.pages[0] = JSON.stringify(page);
    const { read } = await deskRead(SD, dir, pulls, Date.parse(FIXED_AT));
    const step = (n) => read.built.value.events.find((e) => e.id === `${SD.repo}/pull request/${n}`);
    assert.deepEqual([1, 2, 3, 4].map((n) => step(n).state_word), ['Merged', 'open', 'Merged', 'closed'], 'the setting');
    const shown = (n, checked, more = [], now = null) => placeChecks(file({ made_at: FIXED_AT, pulls: [[n, checked.slice(0, 12), 'passed', ...more]] }), { project: SD.repo, tipOf: () => now, rows: [{ event: step(n), rolled: [] }] }).by.size === 1;
    const was = [0, 0, 1]; // open when the file was made
    const newest = tip('build/times');
    const before = tip('build/times~1');
    assert.deepEqual([shown(2, tip('build/bell'), was, tip('build/bell')), shown(2, tip('main'), was, tip('build/bell'))], [true, false], 'open still: the newest commit as just read');
    assert.deepEqual([shown(1, newest, was), shown(1, before, was)], [true, false], 'merged: its newest commit, and an older one, though the newer was written before the file');
    assert.deepEqual([shown(3, tip('build/squashed'), was), shown(4, tip('build/shut'), was)], [false, false], 'squashed, or closed without a merge: which was its newest is on no record');
    // closed when the file was made: what was checked is its newest
    for (const more of [[], [7], [0, 5]]) assert.deepEqual([shown(1, newest, more), shown(3, tip('build/squashed'), more), shown(4, tip('build/shut'), more)], [true, true, true], String(more));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('an address holds the run\'s own number: with no file held, or the run not in it, the sheet says so and links to it', () => {
  assert.ok(isRunId(`${P}/check/123`) && isRunId(`${P}/deploy/123`) && !isRunId(`${P}/merge/${sha('a')}`));
  for (const checks of [null, placeChecks(file(), { project: P, rows: [] })]) {
    const r = runSheet(`${P}/deploy/123`, { checks, project: P, ...o, closeHref: '#/' });
    assert.ok(text(r.node).includes(CHECKS_WORDS.sheetNone));
    assert.ok(JSON.stringify(r.node).includes(`https://github.com/${P}/actions/runs/123`));
  }
});

test('the key\'s line: none held and none to be had; the first on its way; first of all, how many pull requests\' checks aren\'t read', () => {
  assert.equal(keyWords(null, 'cant', o), 'Checks and deploys couldn’t be read.');
  assert.equal(keyWords(null, 'waiting', o), 'Checks and deploys aren’t read yet.');
  assert.equal(keyWords(null, null, o), null, 'a project that has none');
  const left = (k) => keyWords(placeChecks(file({ left: k }), { project: P, rows: [] }), 'held', o);
  assert.match(left(20), /^The checks of 20 pull requests aren’t read yet\. Their rows don’t say so\. Shown: /);
  assert.match(left(1), /^The checks of 1 pull request aren’t read yet\. Its row doesn’t say so\. Shown: /);
  assert.match(left(0), /^Shown: /);
});
