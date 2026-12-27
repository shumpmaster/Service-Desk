// S-035: the list's rows in cards, one order in every step, and a review with no title named from its own record. The
// Builder's own tests, on made-up records; the locked checks (tests/acceptance/S-035/) hold the rule on the three real lists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, pullOf, cardsOf, stepOf } from '../../src/lib/tl-page.js';
import { toHtml } from '../../src/lib/tl-shell.js';
import { eventSheet, plainMarks, titleOf, GLOSSARY } from '../../src/lib/tl-sheets.js';

const REPO = 'shumpmaster/Service-Desk';
const NR = 'not recorded';
const URL_ = `https://github.com/${REPO}`;
const sha = (k) => String(k).padStart(40, 'a');
const pull = (k) => `${URL_}/pull/${k}`;
const commit = (k) => `${URL_}/commit/${sha(k)}`;
const at = (k) => new Date(Date.parse('2026-12-20T00:00:00Z') + k * 3_600_000).toISOString();
let n = 0;
const ev = (kind, o = {}) => { n += 1; return { id: `${REPO}/${kind}/${n}`, project: REPO, kind, state: 'done', state_word: 'done', title: `Work ${n}`, plain_title: NR, outcome: NR, writer: 'GitHub', who: NR, source: `${URL_}/x/${n}`, links: [],
  occurred_at: at(n), recorded_at: at(n), number: String(n), milestones: [], waits_on_owner: false, ...o }; };
const pr = (k, o = {}) => ev('pull request', { source: pull(k), title: `Pull ${k}`, ...o });
const merge = (k, links, o = {}) => ev('merge', { source: commit(k), links, ...o });
const review = (path, o = {}) => ev('review', { id: `${REPO}/review/reviews/${path}`, title: NR, ...o });
const html = (events, { view = {}, waiting = [], offMain = [] } = {}) => toHtml(pageNode(pageModel({ now: at(n + 3), project: REPO, events, levels: [], files: {}, sessions: [], runsActive: [], offMain, read: { ok: at(n + 3), failed: null }, projects: [], waiting, view: { pages: 9, ...view } })));
/** The list as drawn: each heading, and each row's id with its part of a card. */
const drawn = (h) => [...h.matchAll(/<(?:p|div) class="(tl-chd|tl-ev|tl-rolls)([^"]*)"(?:[^>]*?data-event="([^"]*)")?[^>]*>(?:<b>([^<]*)<\/b><span>([^<]*)<\/span>)?/g)]
  .map((x) => ({ what: x[1], part: ['cd', 'cd1', 'cdn', 'cdw'].filter((c) => x[2].split(' ').includes(c)).join(' '), id: x[3], words: x[4] && `${x[4]} ${x[5]}` }));

// join-test: S-035/J1
test('S-035 J1: a row belongs to a pull request only where its own record says so', () => {
  const m630 = merge(1, [pull(630), commit(9)]);
  const both = merge(2, [pull(630), pull(631)]);
  const events = [pr(630), m630, both];
  const of = (e) => pullOf(e, events);
  assert.equal(of(pr(630)), '630', 'the pull request itself');
  assert.equal(of(review('630/reviewer.md')), '630', 'a review filed under it');
  assert.equal(of(review('S-024/plan.md')), null, 'a review filed under a spec');
  assert.equal(of(m630), '630', 'a merge whose record links to it');
  assert.equal(of(both), null, 'two pull requests linked');
  assert.equal(of(ev('branch', { links: [pull(77)] })), '77', 'a branch, whether the list holds its pull request or not');
  assert.equal(of(ev('branch', { links: [pull(630), pull(630)] })), '630', 'one pull request, linked twice');
  assert.equal(of(ev('other', { links: [commit(1), commit(8)] })), '630', 'a record that links to its merge');
  assert.equal(of(ev('other', { links: [commit(2)] })), null, 'a merge of two');
  assert.equal(of(ev('other', { links: [], supported_by: [commit(1), pull(630)] })), null, 'what supports a record is no link of it');
  assert.equal(of(ev('commit', { source: commit(9), title: 'Merge #630' })), null, 'nothing from a title');
  for (const kind of ['session start', 'handover']) assert.equal(of(ev(kind, { links: [pull(630)] })), null, kind);
});

test('S-035 J1: neighbours of one pull request share a card; anything else ends it', () => {
  const [a, b, c, d] = [pr(1), merge(1, [pull(1)]), ev('commit'), ev('branch', { links: [pull(1)] })];
  const items = (...xs) => xs.map((event) => (event ? { event } : { node: 'a line' }));
  const cards = (...xs) => cardsOf(items(...xs), [a, b, c, d]).map((x) => `${x.pull}:${x.items.length}`);
  assert.deepEqual(cards(a, b, d), ['1:3']);
  assert.deepEqual(cards(a, c, b, d), ['1:1', 'null:1', '1:2']);
  assert.deepEqual(cards(a, null, b), ['1:1', 'null:1', '1:1']);
  assert.deepEqual(cards(c, c), ['null:1', 'null:1']);
});

test('S-035 AC1: a card of two or more has a heading, of one its number on the row; no row moves, and none is lost', () => {
  const xs = [pr(1), merge(1, [pull(1)]), ev('commit'), pr(2), ev('decision'), ev('branch', { links: [pull(9)] }), ev('deploy', { links: [pull(9)] })];
  const h = html(xs);
  const l = drawn(h);
  assert.deepEqual(l.filter((x) => x.what === 'tl-ev').map((x) => x.id), xs.map((e) => e.id));
  assert.deepEqual(l.map((x) => x.words || x.part), ['Pull 1 #1', 'cd', 'cd cdn', '', 'cd cd1 cdn', '', 'Pull request #9', 'cd', 'cd cdn']);
  assert.deepEqual([...h.matchAll(/class="prn">([^<]*)<\/span><span class="tm">/g)].map((x) => x[1]), ['#2'], 'just before the time');
  assert.match(h, /class="tl-chd cd cd1"[^>]*role="heading" aria-level="4" aria-label="Pull request 1, Pull 1"/);
  assert.doesNotMatch(h.match(/<p class="tl-chd[^>]*>/)[0], /data-row|data-event/);
  assert.match(h, /aria-label="Pull request 9"/, 'with no title held, the number is all there is to say');
});

test('S-035 AC1: a filter that hides the row between two of one pull request leaves one card; steps brought back stand in their row\'s', () => {
  const xs = [review('1/reviewer.md'), ev('research'), review('1/owner.md')];
  assert.equal(drawn(html(xs)).filter((x) => x.what === 'tl-chd').length, 0);
  assert.deepEqual(drawn(html(xs, { view: { map: { cut: 'review', off: new Set() } } })).map((x) => x.what + (x.part ? ` ${x.part}` : '')), ['tl-chd cd cd1', 'tl-ev cd', 'tl-ev cd cdn']);
  const [a, b] = [pr(1), merge(1, [pull(1)])];
  const r = ev('commit', { rolls_into: b.id });
  assert.deepEqual(drawn(html([a, r, b], { view: { rolls: new Map([[b.id, 1]]) } })).map((x) => x.what + (x.part ? ` ${x.part}` : '')), ['tl-chd cd cd1', 'tl-ev cd', 'tl-ev cd', 'tl-rolls cd cdn', 'tl-ev']);
});

test('S-035 AC4: the card of a row that waits on the owner says so on every part, and no other card does', () => {
  const l = drawn(html([pr(1, { state: 'waiting on you', state_word: 'waiting on you', waits_on_owner: true }), ev('branch', { links: [pull(1)] }), ev('commit'), pr(2)]));
  assert.deepEqual(l.map((x) => x.part), ['cd cd1 cdw', 'cd cdw', 'cd cdn cdw', '', 'cd cd1 cdn']);
});

test('S-035 AC3: every step reads what and state, time last; title; details; who and number; then the action', () => {
  const m = merge(1, [pull(1)], { outcome: 'A sentence that is long enough to be cut at three lines on a phone, so it has the button that opens it.', reconstructed: true });
  const h = html([ev('commit', { rolls_into: m.id }), m]);
  const order = ['class="num ln1"', '>Merge<', 'class="tl-state', 'class="prn"', 'class="tm"', '<a class="t"', 'class="oc', 'class="who"', 'class="code"', 'reconstructed', 'data-whole=', 'class="tl-roll"'];
  const places = order.map((x) => h.indexOf(x, h.indexOf(`data-event="${m.id}"`)));
  assert.ok(places.every((x, i) => x > (i ? places[i - 1] : 0)), JSON.stringify(places));
  const main = (x, o) => / mg[ "]/.test(html([x], o).match(/class="tl-ev[^>]*/)[0]);
  assert.deepEqual([main(m), main(m, { offMain: [m.id] }), main(pr(3))], [true, false, false], 'only a merge into main is larger');
});

test('S-035 AC6: a review with no title is named from its own record, on its row and its sheet; one filed under neither is not', () => {
  const t = (path, who, o = {}) => titleOf(review(path, { who, ...o }));
  assert.equal(t('632/reviewer.md', 'reviewer'), 'Review of #632 by the reviewer');
  assert.equal(t('632/design-reviewer.md', 'design-reviewer'), 'Review of #632 by the design reviewer');
  assert.equal(t('632/owner.md', 'owner'), 'Your verdict on #632');
  assert.equal(t('S-024/plan.md', 'critic'), 'Review of S-024 by the Critic');
  assert.equal(t('632/reviewer.md', NR), 'Review of #632');
  assert.equal(t('S-024/critic-r2.md', 'critic'), 'Review of S-024 by the Critic, round 2');
  assert.equal(t('S-024/plan-round12.md', 'critic'), 'Review of S-024 by the Critic, round 12');
  assert.equal(t('P-005/_build-gate-1-critic.md', 'critic'), NR);
  assert.equal(t('632/reviewer.md', 'reviewer', { title: 'Its own' }), 'Its own');
  assert.equal(titleOf(pr(3, { title: NR })), NR, 'only a review');
  const r = review('632/reviewer.md', { who: 'reviewer' });
  assert.ok(html([r]).includes('>Review of #632 by the reviewer</a>'));
  assert.ok(toHtml(eventSheet(r, { now: at(n), closeHref: '#' }).node).includes('Review of #632 by the reviewer'));
});

test('S-035 AC6: `**` round words goes, in a path it stays', () => {
  for (const [a, b] of [['**Three things fall short.** Phone', 'Three things fall short. Phone'], ['and your PASS accepts **both.** First', 'and your PASS accepts both. First'], ['(**both**)', '(both)'], ['**a** and **b**', 'a and b'],
    ['tests/acceptance/**', null], ['checks (tests/acceptance/** and checks/**)', null], ['**/*.js and **/*.css', null], ['**/node_modules and dist/**', null], ['see **/x.js or tests/**, both', null], ['src/public/**, by **one** word', 'src/public/**, by one word'], ['2 ** 3 ** 4', null], [NR, null]]) assert.equal(plainMarks(a), b ?? a);
  const h = html([pr(1, { outcome: '**Nothing** fell short in docs/**' })]);
  assert.ok(h.includes('Nothing fell short in docs/**<') && !h.includes('**Nothing'));
  const step = stepOf('wait', 'pr:4', { project: REPO, paths: new Set(), files: {}, events: [pr(4, { title: '**Four** words' })] });
  assert.equal(step.title, 'Four words', 'and on a pull request\'s own waiting sheet');
});

test('S-035 AC6: the Words sheet says what the small dots on the map are', () => {
  const words = GLOSSARY.flatMap(([, es]) => es).find(([w]) => w === 'Small dots on the map');
  assert.equal(words[1], 'Steps whose rows are not on the screen just now. A dot turns into its icon when its row is on the screen.');
});
