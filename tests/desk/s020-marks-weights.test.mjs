// How heavy each event is, whose decision it was, and who wrote its record (S-020 AC3, AC4, AC5, AC8; M7). The Builder's
// own tests. Every record here is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode, doneSheet, stepOf, NR } from '../../src/lib/tl-page.js';
import { eventSheet, handoverCard, ownerMark, ownerWordsOf, OWNER_WORDS } from '../../src/lib/tl-sheets.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { writerOfRole } from '../../src/lib/eventbase.js';
import { readTimeline } from '../../src/lib/eventreader.js';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const at = (k) => new Date(Date.parse('2026-12-10T08:00:00Z') + k * 60_000).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/${over.kind || 'commit'}/${k}`, project: REPO, kind: 'commit', kind_name: null, title: `Event ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at(k), recorded_at: at(k),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const FILE = 'decisions/questions/P-001-scope.md';
const ruled = (over = {}) => ev(7, { kind: 'decision', title: 'Ruling: A', who: 'owner', writer: 'agent chief-of-staff', source: `${FILE}@${'a'.repeat(40)}`, ...over });
const page = (events, files = {}) => pageNode(pageModel({ now: NOW, project: REPO, events, levels: [], files, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [] }));
const all = (node, pred, out = []) => {
  if (Array.isArray(node)) { for (const c of node) all(c, pred, out); return out; }
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const cls = (x) => String((x.attrs && x.attrs.class) || '').split(' ');
const rowOf = (e, files) => all(page([e], files), (x) => x.attrs['data-event'] === e.id && cls(x).includes('tl-ev'))[0];
const has = (node, c) => all(node, (x) => cls(x).includes(c)).map(textOf);
const by = (node) => all(node, (x) => x.attrs['data-k'] === 'tl-recorded-by').map(textOf);
const ctx = (files = {}) => ({ now: NOW, tz: 'UTC', closeHref: '#', files, project: REPO, sessions: [], events: [], pullChecks: () => null });

test('AC4: three weights: turning points, checks between, and a commit as one quiet line', () => {
  const weight = (over) => ['turn', 'routine'].find((c) => cls(rowOf(ev(1, over))).includes(c)) || 'check';
  for (const kind of ['stop', 'decision', 'gate', 'merge']) assert.equal(weight({ kind }), 'turn', kind);
  for (const kind of ['check', 'review', 'research', 'branch', 'deploy', 'pull request']) assert.equal(weight({ kind }), 'check', kind);
  assert.equal(weight({}), 'routine');
  assert.equal(weight({ kind: 'pull request', state: 'waiting on you', state_word: 'Waiting on you', waits_on_owner: true }), 'turn', 'anything that waits on the owner');
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-ev\.turn a\.t \{ font-weight: 600; \}/);
  assert.match(css, /\.tl-ev\.routine a\.t \{ color: var\(--text-2\); \}/);
  const pad = (c) => Number(new RegExp(`\\n\\.tl-ev${c} \\{[^}]*padding: (\\d+)px`).exec(css)[1]);
  assert.ok(pad('.turn') > pad('') && pad('') > pad('.routine'), 'and the room each takes');
});

test('AC4: a plain state joins the small line; one that needs a look is a tag before the title', () => {
  const done = rowOf(ev(1, { kind: 'check', state: 'passed', state_word: 'Passed' }));
  assert.deepEqual(has(done, 'tl-state'), []);
  assert.ok(has(done, 'num')[0].includes('Passed'));
  const failed = rowOf(ev(1, { kind: 'check', state: 'failed', state_word: 'Failed' }));
  assert.deepEqual(has(failed, 'tl-state'), ['Failed']);
  assert.ok(!has(failed, 'num')[0].includes('Failed'), 'said once');
  const order = all(failed, (x) => /^(num|st|t|oc)$/.test(cls(x)[0])).map((x) => cls(x)[0]);
  assert.deepEqual(order, ['num', 'st', 't', 'oc']);
  assert.ok(has(rowOf(ruled()), 'num')[0].includes('Done'), 'a decision keeps its event\'s own word (J3)');
});

test('AC3: a ruling reads "Your decision"; the Chief of Staff is only its writer', () => {
  const row = rowOf(ruled());
  assert.deepEqual(has(row, 'tl-you'), ['Your decision']);
  assert.ok(has(row, 'num')[0].includes('written by the Chief of Staff'));
  const mark = (over) => ownerMark(ruled(over));
  assert.equal(mark({ who: 'chief-of-staff', on_behalf_of: 'owner' }).words, 'Decided for you');
  assert.equal(mark({ who: NR }).words, 'Who decided: not recorded');
  assert.equal(mark({ who: NR, waits_on_owner: true, state: 'waiting on you' }).words, 'Waiting for your decision');
  for (const kind of ['gate', 'stop']) assert.equal(mark({ kind }).words, 'Your decision', kind);
  assert.equal(ownerMark(ev(1, { kind: 'merge', who: 'orchestrator', on_behalf_of: 'owner' })), null, 'an agent\'s merge is never a decision made for the owner');
  assert.equal(has(rowOf(ev(1, { who: 'owner', writer: NR })), 'tl-you').length, 0, 'nor is the owner\'s own commit');
});

test('AC3: the owner\'s words are quoted only where their whole part is one quotation; never from the Proxy or Recorded line', () => {
  const words = (text, over) => { const w = ownerWordsOf(ruled(over), { [FILE]: text }); return w && `${w.said} ${w.words}`; };
  const head = 'Ruling: A\n\n## The owner\'s words, verbatim\n';
  assert.equal(words(`${head}"Pause it (Recommended)"\n\n## Next\n"not this"`), 'You chose: Pause it (Recommended)');
  assert.equal(words('Decision: resubmit\nProxy: done at the owner\'s request (the owner replied, verbatim: "You can act for me there.")\n'), null, 'a standing permission on line 2');
  assert.equal(words('Ruling: A\nRecorded: the owner\'s own answer (answered, verbatim: "Go with it")\n'), null);
  assert.equal(words(`${head}"Keep it"\n\nAnd in chat, later: "but not on Mondays"\n`), null, 'a second statement under the first');
  assert.equal(words(`${head}"Keep it"\n\nThe second half was put again.\n\n## Next\n`), null);
  assert.equal(words(`${head}Put as: "Which?" Answer: "A"\n`), null, 'the question comes first');
  assert.equal(words(`${head}"A" and then "B"\n`), null, 'two answers');
  assert.equal(words('Ruling: A\n'), null);
  assert.equal(words(`${head}"Yes"\n`, { who: NR }), null, 'a record that does not say who decided');
  assert.equal(words(`${head}"Yes"\n`, { who: 'chief-of-staff', on_behalf_of: 'owner' }), `${OWNER_WORDS.said_proxy} Yes`);
  const files = { [FILE]: `${head}"Pause it"\n` };
  assert.deepEqual(has(rowOf(ruled(), files), 'say'), ['You chose: Pause it']);
  assert.deepEqual(has(eventSheet(ruled(), ctx(files)).node, 'say'), ['You chose: Pause it']);
});

test('AC3: every event sheet says who acted beside who wrote the record, and an agent\'s own account is never GitHub\'s', () => {
  const said = (e) => by(eventSheet(e, ctx()).node);
  assert.deepEqual(said(ev(1)), ['Done by: the builder · Record written by: the builder']);
  assert.deepEqual(said(ev(1, { who: 'owner', writer: NR })), ['Done by: you · Record written by: not recorded']);
  assert.deepEqual(said(ev(1, { kind: 'merge', who: NR, writer: 'GitHub' })), ['Done by: not recorded · Record written by: GitHub']);
  assert.deepEqual(said(ev(1, { kind: 'review', who: 'reviewer', writer: 'the Orchestrator' })), ['Done by: the reviewer · Record written by: the scheduler']);
  assert.deepEqual(said(ruled()), ['Decided by: you · Record written by: the Chief of Staff']);
  assert.equal(by(handoverCard(ev(2, { kind: 'handover', who: 'chief-of-staff', writer: 'agent chief-of-staff', source: `docs/handoff/x-1.md@${'a'.repeat(40)}` }), ctx()).node).length, 1);
});

test('AC3: an answered step\'s sheet says whose decision it was, and who wrote it down', () => {
  const files = { [FILE]: 'Ruling: A\n\n## The owner\'s words, verbatim\n"A"\n' };
  const step = stepOf('question', 'question:P-001-scope', { project: REPO, paths: new Set([FILE]), files, events: [ruled()] });
  const { node } = doneSheet(step, ctx(files));
  assert.deepEqual(has(node, 'tl-you'), ['Your decision']);
  assert.deepEqual(has(node, 'say'), ['You chose: A']);
  assert.deepEqual(by(node), ['Decided by: you · Record written by: the Chief of Staff']);
});

test('AC8: a step still waiting reads "Waiting for your decision" once; a gate\'s sheet, "Your decision to make"', () => {
  const e = ruled({ kind: 'gate', who: NR, state: 'waiting on you', state_word: 'Waiting on you', waits_on_owner: true });
  const row = rowOf(e);
  assert.deepEqual([has(row, 'tl-you'), has(row, 'tl-state')], [['Waiting for your decision'], []]);
  const { node } = eventSheet(e, ctx());
  assert.deepEqual(has(node, 'tl-you'), ['Your decision to make']);
  assert.ok(textOf(node).includes('Waiting on you'));
  assert.deepEqual(by(node), ['Decided by: not decided yet · Record written by: the Chief of Staff']);
  assert.ok(by(eventSheet(ruled({ who: NR }), ctx()).node)[0].startsWith('Decided by: not recorded'), 'one that is settled and does not say');
});

test('AC8, open question 37: a pull request on the waiting list says so on its own row and sheet; another does not', () => {
  const pull = (k) => ev(k, { kind: 'pull request', id: `${REPO}/pull/${k}`, state: 'other', state_word: 'open', source: `https://github.com/${REPO}/pull/${k}` });
  const input = { now: NOW, project: REPO, events: [pull(12), pull(1)], levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null },
    waiting: [{ id: 'pr:12', project: REPO, kind: 'pull request', name: 'Pull request', title: 'Event 12' }] };
  const tree = pageNode(pageModel(input));
  const row = (k) => all(tree, (x) => x.attrs['data-event'] === `${REPO}/pull/${k}` && cls(x).includes('tl-ev'))[0];
  assert.deepEqual(has(row(12), 'tl-you'), ['Waiting for your decision']);
  assert.equal(all(row(12), (x) => cls(x).includes('mk') && cls(x).includes('wait')).length, 1, 'the hourglass on its icon');
  assert.ok(cls(row(12)).includes('turn') && !has(row(12), 'num')[0].includes('open'));
  assert.deepEqual([has(row(1), 'tl-you'), has(row(1), 'num')[0].includes('open')], [[], true]);
  const sheet = pageNode(pageModel({ ...input, sheet: { kind: 'event', id: `${REPO}/pull/12` } }));
  assert.ok(all(sheet, (x) => cls(x).includes('tl-sheet')).map(textOf).join(' ').includes('Waiting on you'));
});

test('AC3: a commit\'s author name that is no role is no writer: "not recorded", on the row and the sheet alike', () => {
  assert.equal(writerOfRole('Claude'), NR);
  assert.deepEqual(['builder', 'agent critic', 'tools-builder', 'orchestrator'].map(writerOfRole), ['agent builder', 'agent critic', 'agent tools-builder', 'the Orchestrator']);
  const sha = (x) => x.repeat(40);
  const by_ = (name) => ({ author: { name, email: 'x@example.com', date: NOW }, committer: { name, email: 'x@example.com', date: NOW } });
  const c = (id, name, parents) => ({ sha: sha(id), parents: parents.map((p) => ({ sha: sha(p) })), files: [], commit: { ...by_(name), message: `Merge ${id}\n\nAgent-Session: session_1\n` } });
  const { events } = readTimeline({ now: NOW, projects: [{ project: REPO, main: sha('c'), files: {}, commits: [c('c', 'Claude', ['a', 'b']), c('b', 'builder', ['a']), c('a', 'builder', [])] }] });
  const e = events.find((x) => x.kind === 'merge');
  assert.equal(e.writer, NR);
  const sheet = by(eventSheet({ ...e, number: null }, ctx()).node)[0];
  assert.ok(sheet.endsWith('Record written by: not recorded'));
  assert.ok(!/the Claude/.test(textOf(rowOf({ ...e, number: null }))));
});
