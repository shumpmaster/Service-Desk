// S-038 AC3, S-020 AC55: an opened record says "not recorded" only where no record holds it. What is taken from something the page reads
// apart from the list (its pull requests, its sessions, a file's text) reads "not read yet" till that is in. The Builder's own tests.
// Every record here is made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { overlayOf, pageModel } from '../../src/lib/tl-page.js';
import { dueOnce, headsThen, NOT_YET, NR, SHEET_WORDS } from '../../src/lib/tl-sheets.js';
import { readFileSync } from 'node:fs';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';

const R = 'you/desk'; const HO = 'docs/handoff/2026-12-09-chief-of-staff-p004-3.md'; const ASK = 'decisions/P-004/question-3.md'; const REVIEW = 'reviews/9/reviewer.md';
const E = (o) => ({ project: R, number: null, outcome: null, occurred_at: '2026-12-09T10:00:00Z', recorded_at: '2026-12-09T10:00:00Z', state: 'Merged', state_word: 'Merged', supported_by: [], links: [], session: NR, writer: NR, who: 'builder', plain_title: 'A step', title: 'A step', milestones: [], piece: null, rolls_into: null, waits_on_owner: false, ...o });
const pull = E({ id: `${R}/pull request/9`, kind: 'pull request', source: `https://github.com/${R}/pull/9`, session: { id: 'session_A' } });
const merge = E({ id: `${R}/merge/${'a'.repeat(40)}`, kind: 'merge', source: `https://github.com/${R}/pull/9` });
const handover = E({ id: `${R}/handover/${HO}`, kind: 'handover', source: HO, session: { id: 'session_A' } });
const ruled = E({ id: `${R}/decision/${ASK}`, kind: 'decision', source: ASK, who: 'the owner' });
const S = { session: 'session_A', name: 'A', role: 'Chief of Staff', started_at: '2026-12-09T08:00:00Z', ended_at: '2026-12-09T09:00:00Z', tokens: 1000, handover: HO, snapshot: [{ project: 'P-004', outlook: 'On plan', marks: [], idea: 'An idea', heading: 'On' }], projects: [{ project: 'P-004' }] };
const TEXT = '# Handoff, part 3\n\n## Got done\n- the freeze\n\n## You ruled\n- A\n\n## Still open\n- M7\n\n## Next starts with\n- the build\n';
const QUOTED = '# A ruling\n\n## The owner’s words, verbatim\n\n“Yes, do it.”\n';
const on = (sheet, o = {}) => pageModel({ now: Date.parse('2026-12-09T12:00:00Z'), project: R, url: 'x', events: [pull, merge, handover, ruled], levels: [], files: {}, sessions: [], sessionDue: (id) => id === 'session_A', runsActive: [], paths: [HO, ASK, REVIEW],
  read: { ok: '2026-12-09T11:00:00Z' }, unreadParts: { plan: true, records: true, branches: true }, asOf: { at: '2026-12-09T11:00:00Z' }, fileState: () => 'coming', pullHead: () => null, projects: [], waiting: [], ...(typeof sheet === 'string' ? { reader: sheet } : { sheet }), ...o });
const WHOLE = { unreadParts: null, sessionDue: () => false, asOf: null, fileState: () => null };
const said = (m) => textOf(overlayOf(m).node); const at = (e) => ({ kind: e.kind === 'handover' ? 'handover' : 'event', id: e.id }); const early = (...x) => ({ early: { ok: new Set(x.map((e) => e.id)), from: 0 } });

test('a pull request\'s branch and its merge\'s: not read yet till the page\'s list of them is in; as the check of the newest steps read it, at once', () => {
  for (const e of [pull, merge]) {
    assert.match(said(on(at(e))), /Its branch: not read yet/); assert.match(said(on(at(e), WHOLE)), /Its branch: not recorded/);
    assert.match(said(on(at(e), { ...early(e), earlyHeads: new Map([[9, 'work/nine']]) })), /Its branch: work\/nine/);
    assert.match(said(on(at(e), { ...WHOLE, pullHead: () => 'work/now', earlyHeads: new Map([[9, 'work/nine']]) })), /Its branch: work\/now/, 'the page\'s own list goes first');
  }
  assert.deepEqual([...headsThen({ part: [{ number: 9, head: 'work/old' }, { number: 8, head: 'work/eight' }], pulls: [{ number: 9, head: 'work/nine' }, { number: 7, head: null }] })], [[9, 'work/nine'], [8, 'work/eight']]); assert.equal(headsThen(null).size, 0);
});

test('what a step\'s session took: not read yet while main holds the session\'s lines and they aren\'t read; not recorded where there are none', () => {
  assert.match(said(on(at(pull))), /It took: not read yet/); assert.equal(overlayOf(on(at(pull))).places['session bubble'], NOT_YET); assert.match(said(on(at(pull), WHOLE)), /It took: not recorded/);
  assert.match(said(on(at(pull), { sessionDue: () => false })), /It took: not recorded/, 'no file of it on main: nothing is to come, whatever else is unread');
  assert.match(said(on(at(pull), { sessions: [S] })), /It took: 1 h 00 min · 1,000 tokens/); assert.match(said(on(at(merge))), /The session that started it: not recorded/, 'the list itself says that it names none');
});

test('a handover\'s card: its four lines are not read yet till its text is in, and what it took till the sessions are', () => {
  const p = overlayOf(on(at(handover))).places; for (const k of ['got done', 'you ruled', 'still open', 'next starts with', 'it took']) assert.equal(p[k], NOT_YET, k);
  const q = overlayOf(on(at(handover), WHOLE)).places; for (const k of ['got done', 'you ruled', 'still open', 'next starts with', 'it took']) assert.equal(q[k], NR, k);
  const r = overlayOf(on(at(handover), { files: { [HO]: '# Handoff\n\n## Got done\n- the freeze\n' }, sessions: [S] })).places; assert.deepEqual([r['got done'], r['you ruled']], ['the freeze', NR], 'its text is here, and has no such part');
});

test('a line still to come is in the grey of what is being read: a pull request\'s and the owner\'s words by their place, a handover\'s by a class of its own', () => {
  const html = (m) => toHtml(overlayOf(m).node); const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\nhtml\.tl-page \.tl \.ln\.due \{ color: var\(--text-2-on-field\); \}/); assert.match(css, /\.tl-sheet \.by[^{]*\{[^}]*color: var\(--text-2-on-field\)/);
  assert.equal(html(on(at(handover))).match(/class="ln due"/g).length, 5); assert.doesNotMatch(html(on(at(handover), WHOLE)), /ln due/); assert.match(html(on(at(pull))), /<p class="by">Its branch: not read yet/);
});

test('the reader on a handover: the parts its session gives are not read yet till the sessions are in; and who wrote a file, till the list is', () => {
  const words = said(on(HO, { files: { [HO]: TEXT } })); assert.match(words, /The idea: not read yet/); assert.match(words, /Got done: the freeze/); assert.match(words, /What it took: not read yet/);
  assert.doesNotMatch(said(on(HO, { ...WHOLE, files: { [HO]: TEXT } })), /The idea:/); assert.match(said(on(HO, { files: { [HO]: TEXT }, sessions: [S] })), /The idea: An idea/);
  const files = { [REVIEW]: '# Review 9\n\nIt passes.\n' }; assert.match(said(on(REVIEW, { files })), /Who wrote it: not read yet/); assert.match(said(on(REVIEW, { ...WHOLE, files })), /Who wrote it: not recorded/);
});

test('the owner\'s words on a ruling: said to be not read yet till its text is in, and quoted then', () => {
  assert.ok(said(on(at(ruled))).includes(SHEET_WORDS.wordsNotRead)); assert.ok(!said(on(at(ruled), WHOLE)).includes(SHEET_WORDS.wordsNotRead)); assert.ok(!said(on(at(pull))).includes(SHEET_WORDS.wordsNotRead));
  const words = said(on(at(ruled), { files: { [ASK]: QUOTED } })); assert.match(words, /Yes, do it\./); assert.ok(!words.includes(SHEET_WORDS.wordsNotRead));
});

test('a read that failed is not a record that says nothing: a handover\'s text and a decision\'s that couldn\'t be read are not read yet', () => {
  const failed = { ...WHOLE, fileState: () => 'failed' };
  const p = overlayOf(on(at(handover), failed)).places; for (const k of ['got done', 'you ruled', 'still open', 'next starts with']) assert.equal(p[k], NOT_YET, k);
  assert.ok(said(on(at(ruled), failed)).includes(SHEET_WORDS.wordsNotRead)); assert.equal(overlayOf(on(at(handover), WHOLE)).places['got done'], NR, 'no file of it on main');
});

test('the pull requests couldn\'t be read, all else is in: a branch the desk has no word of is not read yet, and one it has stands', () => {
  for (const e of [pull, merge]) for (const pullsFailed of [true, '2026-12-09T11:30:00Z']) {
    assert.match(said(on(at(e), { ...WHOLE, pullsFailed })), /Its branch: not read yet/); assert.match(said(on(at(e), { ...WHOLE, pullsFailed, pullHead: () => 'work/now' })), /Its branch: work\/now/);
  }
});

test('which sessions are unread is worked out once in a draw, however many handovers ask, and not at all where none does', () => {
  let n = 0; const due = dueOnce(() => { n += 1; return ['docs/sessions/session_A.jsonl']; }); assert.equal(n, 0);
  assert.deepEqual(['session_A', 'session_B', 'A', 'session_A'].map(due), [true, false, false, true]); assert.equal(n, 1); assert.equal(dueOnce(() => null)('session_A'), false);
});
