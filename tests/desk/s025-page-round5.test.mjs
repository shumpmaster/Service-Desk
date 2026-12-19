// A project's page, round 5 (S-025, S-026; docs/briefs/P-005-S-020-builder-page-5.md). The Builder's own tests.
// Every record here is MADE UP.
//  - F1: Now names the as-of time of the read the list is drawn from, never the time the page was opened;
//  - F2: a ledger ruling is tied to the first version on main's first-parent line holding it, where the read holds the
//    ledger's versions (S-025 AC1, S-022 AC11 and AC12), whatever its message or date say;
//  - F4, F5: "Checking <project>…" once on a later open; At work now's being-read row has the grey dot, never the green;
//  - B1: a commit-list page, branches page or compare failing three times is the page reader's stuck part until read;
//  - B2: the desk's reserve prices the pulls read's pages to come and the next poll's parts with no ETag held.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, NR } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { createPageReader, pageFileClass, STRIKES, createDesk } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  recorded_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const levelsOf = (events) => { const levels = []; numberEvents(events, () => PLAN, () => [], levels); return levels; };
const base = (events, over = {}) => ({ now: NOW, project: REPO, events, levels: events ? levelsOf(events) : [], files: PLAN, sessions: [],
  runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
const ALL_UNREAD = { plan: true, records: true, branches: true };
const find = (node, pred) => {
  if (!node || typeof node !== 'object') return null;
  if (pred(node)) return node;
  for (const c of node.children || []) { const f = find(c, pred); if (f) return f; }
  return null;
};
const atWorkDot = (m) => find(find(pageNode(m), (x) => x.attrs && x.attrs['data-k'] === 'tl-at-work'), (x) => x.tag === 'i').attrs.class;
const checkings = (m) => (textOf(pageNode(m)).match(/Checking Desk…/g) || []).length;

// ---------- F4, F5 ----------
test('F4 (S-025 AC6): a later open, the kept list greyed and the runs at work unread: "Checking Desk…" once, At work now with no words', () => {
  const events = [ev(1, { milestones: ['M2'] }), ev(2, { milestones: ['M2'] })];
  const m = pageModel(base(events, { unreadParts: ALL_UNREAD, runsActive: null, unfinished: true }));
  assert.equal(m.state, 'checking');
  assert.equal(checkings(m), 1, 'the page says "Checking <project>…" once');
  assert.equal(atWorkDot(m), 'd reading', 'At work now is its being-read row: the pulsing grey dot');
});

test('F4 (S-025 AC6): the list read and the runs at work unread: At work now says "Checking Desk…", the only such line, with the grey dot', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const m = pageModel(base(events, { runsActive: null }));
  assert.equal(m.state, 'checking');
  assert.equal(m.line, false, 'no ProjectStates line once the list is read');
  assert.equal(checkings(m), 1);
  assert.match(textOf(find(pageNode(m), (x) => x.attrs && x.attrs['data-k'] === 'tl-at-work')), /Checking Desk…/);
  assert.equal(atWorkDot(m), 'd reading');
});

test('F5 (S-025 AC6): a first open, the list unread: At work now has the pulsing grey dot, never the green "at work" one', () => {
  const m = pageModel(base(null, { unreadParts: ALL_UNREAD, runsActive: null }));
  assert.equal(atWorkDot(m), 'd reading');
  assert.equal(checkings(m), 1);
  // with a session or a run known at work, the green dot stays
  const r = pageModel(base([ev(1)], { runsActive: [{ name: 'CI', status: 'in_progress', run_started_at: NOW }] }));
  assert.equal(atWorkDot(r), 'd');
});

// ---------- F1 ----------
test('F1 (S-025 AC11, AC5): Now names the time of the read the list is drawn from, not the minute it is drawn', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const kept = '2026-12-09T03:04:00Z';
  const m = pageModel(base(events, { now: '2026-12-10T03:30:00Z', listAt: kept, unreadParts: ALL_UNREAD, runsActive: null, unfinished: true }));
  const now = textOf(find(pageNode(m), (x) => x.attrs && x.attrs['data-k'] === 'tl-now'));
  assert.match(now, /Now · 8 Dec, 9:04 pm/, now); // 03:04 UTC, the owner's evening before
});

// ---------- F2 ----------
const hex = (n) => n.toString(16).padStart(40, '0');
let seq = 0;
function commit({ parent = null, name = 'orchestrator', date, message = 'Records', files = [] }) {
  return { sha: hex(seq += 1), parents: parent ? [{ sha: parent }] : [], commit: { author: { name, email: `${name}@agents.invalid`, date }, committer: { name, email: `${name}@agents.invalid`, date }, message: `${message}\n\nAgent-Session: session_01X` },
    files: files.map((f) => (typeof f === 'string' ? { filename: f, status: 'added' } : f)) };
}
test('F2 (S-025 AC1; S-022 AC11, AC12): a ledger ruling is tied to the first first-parent version holding it, from the versions read', () => {
  const v1 = '# Ledger\n\n## L-0001 — Founded\ndate: 2026-09-24\ntype: ruling\ndecided_by: owner\n';
  const v2 = `${v1}\n## L-0002 — A rule\ndate: 2026-10-01\ntype: ruling\ndecided_by: owner\n`;
  const v3 = `${v2}\n## L-0003 — Another, dated a day its commit was not\ndate: 2026-10-02\ntype: ruling\ndecided_by: owner\n`;
  const c1 = commit({ date: '2026-09-24T17:07:34Z', message: 'Found it', files: ['docs/LEDGER.md'] });
  const c2 = commit({ parent: c1.sha, date: '2026-10-05T10:00:00Z', message: 'Two rulings', files: [{ filename: 'docs/LEDGER.md', status: 'modified' }] });
  const c3 = commit({ parent: c2.sha, date: '2026-10-09T10:00:00Z', message: 'Records', files: [{ filename: 'docs/LEDGER.md', status: 'modified' }] });
  const project = { project: 'o/Personal-Org-Operating-Model', main: c3.sha, commits: [c1, c2, c3], files: { 'docs/LEDGER.md': v3 },
    files_at: { [c1.sha]: { 'docs/LEDGER.md': v1 }, [c2.sha]: { 'docs/LEDGER.md': v2 }, [c3.sha]: { 'docs/LEDGER.md': v3 } } };
  const events = readTimeline({ now: '2026-12-02T00:00:00Z', projects: [project] }).events;
  const by = (id) => events.find((e) => e.id.endsWith(`#${id}`));
  assert.equal(by('L-0001').recorded_at, '2026-09-24T17:07:34Z');
  assert.equal(by('L-0002').recorded_at, '2026-10-05T10:00:00Z', 'its date and the commit\'s message do not name it; the version does');
  assert.equal(by('L-0003').recorded_at, '2026-10-09T10:00:00Z');
  assert.ok(by('L-0003').source.endsWith(`@${c3.sha}`));
  // with no version held, the rule of the date and message stands: an entry it cannot tie is not recorded
  const none = readTimeline({ now: '2026-12-02T00:00:00Z', projects: [{ ...project, files_at: {} }] }).events;
  assert.equal(none.find((e) => e.id.endsWith('#L-0003')).recorded_at, NR);
});

// ---------- B1 ----------
test('B1 (S-025 AC3): the commit list failing is the reader\'s stuck part from its third failure until it is read', () => {
  let t = Date.parse(NOW);
  const r = createPageReader({ classOf: pageFileClass, now: () => t });
  const head = hex(900);
  r.head(head);
  const first = t;
  for (let cycle = 1; cycle <= STRIKES; cycle++) {
    assert.equal(r.stuck(), null, `before failure ${cycle}`);
    const items = r.plan(25, { cycle, head, tree: new Map() });
    const list = items.filter((it) => it.k === 'list');
    assert.equal(list.length, 1, 'the commit list is asked again at each cycle');
    r.apply(items, items.map((it) => (it.k === 'list' ? { ok: false, status: 502 } : null)), cycle);
    t += 60_000;
  }
  assert.equal(r.stuck(), first, 'stuck from the third failure, since the first');
  const items = r.plan(25, { cycle: STRIKES + 1, head, tree: new Map() });
  r.apply(items, items.map((it) => (it.k === 'list' ? { ok: true, last: 1, commits: [{ sha: head, parents: [], commit: {} }] } : null)), STRIKES + 1);
  assert.equal(r.stuck(), null, 'read: no longer stuck');
});

// ---------- B2 ----------
test('B2 (S-026 AC1): before its first poll a project\'s reserve prices the poll\'s parts with no ETag held: the branch, the open pull requests and the runs, 3 pages each', () => {
  const clock = fakeClock(Date.parse(NOW));
  const desk = createDesk({ config: { ...CONFIG, projects: [CONFIG.projects[0]] }, call: () => new Promise(() => {}), clock, store: createStore(null), isVisible: () => true, onChange: () => {} });
  const p = desk.ownPrice(CONFIG.projects[0].name);
  assert.equal(p.poll, 1 + 3 + 2 * 3);
  assert.equal(p.total, p.poll);
});
