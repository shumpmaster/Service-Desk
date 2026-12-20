// The sweep, piece 15 of M7 (S-020; docs/briefs/P-005-S-020-builder-sweep.md). The Builder's own tests. Every record
// here is MADE UP.
//  - section 1, the words: the phase pill's menu never says the pill's own word twice ("Checking Checking", piece 10's
//    N5) and takes piece 14's words with no plan; At work now and the sessions sheet name the sessions the list's own
//    commits carry, never "No AI session has worked here" beside them; "Nothing open matches" says where the cut's rows
//    are (in folded milestones only where a folded heading holds one).
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, sessionsNode, pageLabelPhase, NR } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const at = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: at(k), recorded_at: at(k), offset_known: true, piece: NR, milestones: NR, session: NR, number: null,
  source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false,
  follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build · sprints: PR #10\n- Ship it (M2) · done when it ships · phase: Build\n\n## 4. Next\n' };
const SPRINTS = [{ code: 'PR #10', milestone: 'M1', pull: '10', holds: (e) => e.links.some((l) => /\/pull\/10$/.test(l)) }];
const pr = (k) => [`https://github.com/${REPO}/pull/${k}`];
const withLevels = (events, files) => { const levels = []; if (!events) return levels; numberEvents(events, () => files, () => (files === PLAN ? SPRINTS : []), levels); return levels; };
const base = (events, files = PLAN, over = {}) => ({ now: NOW, project: REPO, events, levels: withLevels(events, files), files, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [], ...over });
const find = (node, f) => {
  if (!node || typeof node === 'string') return null;
  if (f(node)) return node;
  for (const c of node.children || []) { const x = find(c, f); if (x) return x; }
  return null;
};
const byK = (k) => (x) => x.attrs && x.attrs['data-k'] === k;
const planned = () => [
  ev(1, { milestones: ['M1'], links: pr(10) }),
  ev(2, { milestones: ['M1'], links: pr(10), kind: 'review', id: `${REPO}/review/2`, title: 'Spec review, round 1', state: 'failed', state_word: 'Failed' }),
  ev(3, { milestones: ['M1'], links: pr(10), kind: 'merge', id: `${REPO}/merge/3`, title: 'First spec', state_word: 'Merged' }),
];

// ---------- the phase pill's menu ----------
test('the phase pill says "Checking" once: its menu says in its own words that the phases are being read (piece 10, N5)', () => {
  const reading = pageNode(pageModel(base(null)));
  const pill = find(reading, (x) => x.tag === 'details' && /tl-pill phase/.test(x.attrs.class || ''));
  assert.equal((textOf(pill).match(/Checking/g) || []).length, 1, textOf(pill));
  assert.ok(!/Checking\s*Checking/.test(textOf(reading)), 'nowhere on the page');
});

test('with no plan, the pill says "No phases yet" and its menu takes About\'s words; with a plan and no work in a phase, it names the plan\'s first phase', () => {
  const none = textOf(pageNode(pageModel(base([ev(1)], {}))));
  assert.ok(none.includes('No phases yet') && none.includes('When a plan is on record, its phases and gates show here.'), none);
  assert.ok(!none.includes('None is on record'), 'the old words are gone');
  const plan = textOf(pageNode(pageModel(base([], PLAN))));
  assert.ok(plan.includes('the plan begins with Build'), plan);
});

// ---------- the sessions the list's own commits carry ----------
test('At work now and the sessions sheet name the last session the list\'s commits carry, never "No AI session has worked here" beside them', () => {
  const events = [ev(1, { session: { id: 'session_A', from: 'trailer' } }), ev(2, { session: { id: 'session_B', from: 'trailer' }, writer: 'agent chief-of-staff' }), ev(3)];
  const m = pageModel(base(events, {}, { sheet: { kind: 'sessions', id: 'x' } }));
  const page = textOf(pageNode(m));
  assert.ok(page.includes('At work now · no AI session here'), page);
  assert.ok(page.includes('The last: a session of the Chief of Staff, its last commit'), page);
  assert.ok(!page.includes('No AI session has worked here'), page);
  const sheet = textOf(sessionsNode(m));
  assert.ok(sheet.includes('The list’s commits name 2 AI sessions; the last, a session of the Chief of Staff, made its last commit'), sheet);
  assert.ok(!sheet.includes('No AI session has worked here'), sheet);
  // with no commit carrying a session, the words stand
  const bare = pageModel(base([ev(1), ev(2)], {}, { sheet: { kind: 'sessions', id: 'x' } }));
  assert.ok(textOf(pageNode(bare)).includes('No AI session has worked here in the records read'));
  assert.ok(textOf(sessionsNode(bare)).includes('No AI session has worked here in the records read.'));
});

// ---------- "Nothing open matches" ----------
test('"Nothing open matches" says the rows sit in folded milestones only where a folded heading holds one; else that nothing read matches', () => {
  const folded = pageModel(base(planned(), PLAN, { view: { closed: new Set(['3.1']), map: { cut: 'review' } } }));
  const f = textOf(find(pageNode(folded), byK('tl-map-empty')) || { tag: 'p', attrs: {}, children: [''] });
  assert.match(f, /sits in folded milestones: open one/, f);
  const nothing = pageModel(base(planned(), PLAN, { view: { open: 'all', map: { cut: 'review', off: new Set(['main', '3.1.1']) } } }));
  const t = textOf(find(pageNode(nothing), byK('tl-map-empty')));
  assert.match(t, /^Nothing open matches “Reviews and checks · 2 branches hidden”\. Nothing in Desk’s records read matches it; clear the cut to see everything\.$/, t);
  assert.ok(!/folded milestones/.test(t), t);
});

test('"Nothing open matches" on a project with no milestones, whose only match is earlier than the list draws, says so', () => {
  const events = Array.from({ length: 25 }, (_, i) => ev(i + 1, i === 0 ? { kind: 'review', id: `${REPO}/review/1`, title: 'A review', state: 'failed', state_word: 'Failed' } : {}));
  const m = pageModel(base(events, {}, { view: { map: { cut: 'review' } } }));
  const t = textOf(find(pageNode(m), byK('tl-map-empty')));
  assert.match(t, /is earlier than the list shows/, t);
  assert.ok(!/folded milestones/.test(t), t);
});

// ---------- L-0097: the page label's phase ----------
test('L-0097: pageLabelPhase gives the phase the page\'s own pill names, and none while the list is unread', () => {
  const input = base(planned(), PLAN);
  assert.deepEqual(pageLabelPhase(input), { current: pageModel(input).phase.current });
  assert.equal(pageLabelPhase(base(null)), null);
  assert.equal(pageLabelPhase(base([ev(1)], {})), null);
});
