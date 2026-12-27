// S-020's joins already built at M7, each exercised end to end through the real code (no stub of the reader, the numbers
// or the page): J1 (the records → the event reader), J3 (event records → the desk's screens) and S-022 J1 (event records
// → the list's numbers and order). The Builder's own tests (brief docs/briefs/P-005-S-020-builder-join-markers.md). The
// session lines are the locked case S018-D2-session-batch1's, only read; every GitHub record beside them is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readTimeline } from '../../src/lib/eventreader.js';
import { pageModel, pageNode, drawnRows, NR } from '../../src/lib/tl-page.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { STATES } from '../../src/lib/states.js';

const B1 = JSON.parse(readFileSync(new URL('../acceptance/S-018/cases/d2/S018-D2-session-batch1.json', import.meta.url), 'utf8'));

// J1's event record, its fields in J1's order (specs/S-020.md:552).
const J1_FIELDS = ['id', 'project', 'kind', 'kind_name', 'title', 'plain_title', 'outcome', 'state', 'state_word', 'who', 'on_behalf_of',
  'writer', 'occurred_at', 'recorded_at', 'offset_known', 'piece', 'milestones', 'session', 'number', 'source', 'links', 'reconstructed',
  'supported_by', 'kept', 'waits_on_owner', 'follows', 'rolls_into'];
const J1_KINDS = ['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy', 'gate', 'decision', 'research', 'stop',
  'session start', 'handover', 'other'];
// J16's session, its fields in J16's order (specs/S-020.md:720), and S-036 J1's two after its end.
const J16_FIELDS = ['session', 'role', 'started_at', 'ended_at', 'sittings', 'last_work_at', 'doing', 'name', 'projects', 'started_from', 'handover', 'handover_needed',
  'context_share', 'tokens', 'helpers'];

// join-test: S-020/J1 join-test: S-020/J16
test('J1, J16: a read\'s records, those it got and one it did not, become J1\'s event records and J16\'s sessions, in their exact forms, as JSON', () => {
  const data = JSON.parse(JSON.stringify(B1));
  const p = data.projects[0];
  const P = p.project;
  const head = p.commits[0].sha;
  // beside the case's real commits and session lines: a run on its first commit, and a commit status naming a run the read did not get
  p.runs = [{ id: 41, name: 'ci', path: '.github/workflows/ci.yml', head_sha: head, status: 'completed', conclusion: 'failure', run_attempt: 1,
    created_at: '2026-12-03T10:00:00Z', run_started_at: '2026-12-03T10:00:00Z', updated_at: '2026-12-03T10:05:00Z' }];
  p.statuses = { [head]: [{ id: 77, state: 'success', context: 'c', description: 'd', target_url: `https://github.com/${P}/actions/runs/123`,
    created_at: '2026-12-03T10:06:00Z' }] };
  p.not_got = [...(p.not_got || []), { key: `GET /repos/${P}/actions/runs/123`, status: 410 }];
  const { events, sessions } = readTimeline(data);
  const kinds = new Set(events.map((e) => e.kind));
  for (const k of ['commit', 'check', 'session start', 'handover']) assert.ok(kinds.has(k), `the read makes a ${k} event`);
  for (const e of events) {
    assert.deepEqual(Object.keys(e), J1_FIELDS, e.id);
    assert.equal(e.project, P);
    assert.ok(J1_KINDS.includes(e.kind), `${e.id}: ${e.kind}`);
    assert.ok(e.id.startsWith(`${P}/${e.kind}/`), `${e.id}: <project>/<kind>/<source id>`);
    assert.ok(STATES.includes(e.state), `${e.id}: ${e.state} is J2's`);
    assert.deepEqual(JSON.parse(JSON.stringify(e)), e, `${e.id} is JSON as handed on`);
  }
  // a run the read did not get, named by a record it did get: "no longer kept", never a failure (J1, AC7)
  const gone = events.find((e) => e.kind === 'check' && String(e.source).includes('/runs/123'));
  assert.deepEqual([gone.kept, gone.state], ['no longer kept', 'unknown']);
  assert.equal(events.find((e) => e.kind === 'check' && String(e.source).includes('/runs/41')).state, 'failed');
  // J16: each session in its form, read from the session lines and handovers on main
  assert.equal(sessions.length, 1);
  const s = sessions[0];
  assert.deepEqual(Object.keys(s).slice(0, J16_FIELDS.length), J16_FIELDS);
  assert.equal(s.role, 'Chief of Staff');
  assert.equal(s.handover, 'docs/handoff/2026-12-03-chief-of-staff-p005-35.md');
  assert.ok(Array.isArray(s.helpers) && s.helpers.length > 0, 'its helpers as their lines record them');
  // the same records give the same list (the reader reads no clock)
  assert.deepEqual(readTimeline(data), { events, sessions });
});

// ---------- J3: the screens draw only what the records hand them ----------
const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Design\n- The second thing (M2) · done when it is · phase: Build\n- The third thing (M3) · done when it is · phase: Launch\n\n## 4. Next\n' };
const at = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 3600_000).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at(k),
  recorded_at: at(k), offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const pageOf = (events, files = PLAN) => {
  const levels = [];
  numberEvents(events, () => files, () => [], levels);
  return pageModel({ now: NOW, project: REPO, events, levels, files, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [],
    view: { open: 'all' } });
};

// join-test: S-020/J3
test('J3: each row takes its title, number, state word, writer, marks and icon from its record, works out none, and reads oldest first', () => {
  const events = [
    ev(1, { plain_title: 'The plain title', title: 'its own subject' }),
    ev(2, { kind: 'merge', state: 'passed', state_word: 'Merged', reconstructed: true, writer: 'the Orchestrator' }),
    ev(3, { kept: 'no longer kept', state: 'unknown', state_word: 'Unknown', kind: 'check', writer: 'GitHub' }),
    ev(4, { kept: 'from a kept copy' }),
    ev(5, { occurred_at: NR }), // placed by recorded_at, marked "recorded at"
  ];
  const lost = ev(6, { occurred_at: NR, recorded_at: NR, follows: [events[1].id] }); // placed after the event it follows
  const all = [lost, ...events];
  const m = pageOf(all);
  const rows = drawnRows(m).filter((x) => x.item === 'event');
  const byId = new Map(rows.map((r) => [r.event, r]));
  for (const e of all) {
    const r = byId.get(e.id);
    assert.ok(r, `${e.id} is drawn`);
    assert.equal(r.number, e.number, 'the number is the record\'s');
    assert.equal(r.state_word, e.state_word, 'the state word is the record\'s');
    assert.equal(r.kind, e.kind);
    assert.equal(r.writer, e.writer);
  }
  assert.equal(byId.get(events[0].id).title, 'The plain title', 'plain_title first');
  assert.equal(byId.get(events[1].id).title, 'Commit 2', 'else title');
  assert.deepEqual(byId.get(events[1].id).marks, ['reconstructed']);
  assert.deepEqual(byId.get(events[2].id).marks, ['no longer kept']);
  assert.deepEqual(byId.get(events[3].id).marks, ['from a kept copy']);
  assert.deepEqual(byId.get(events[4].id).marks, ['recorded at']);
  assert.deepEqual(byId.get(lost.id).marks, ['time not recorded']);
  // oldest first, ending at Now; the event with no time right after the one it follows
  const order = rows.map((r) => r.event);
  assert.deepEqual(order, [events[0].id, events[1].id, lost.id, events[2].id, events[3].id, events[4].id]);
  const items = drawnRows(m).map((x) => x.item);
  assert.ok(items.indexOf('now') > items.lastIndexOf('event'), 'the list ends at Now');
  // on screen: the words are the record's, the scheduler's in the card map's words, and the icon is the kind's
  const t = textOf(pageNode(m));
  for (const w of ['The plain title', 'Commit 2', 'Merged', 'reconstructed', 'no longer kept', 'from a kept copy', 'recorded at', 'time not recorded']) {
    assert.ok(t.includes(w), w);
  }
  const html = toHtml(pageNode(m));
  const iconOf = (id) => new RegExp(`data-event="${id.replace(/[/]/g, '\\/')}"[^>]*><i class="tl-ki[^"]*"[^>]*><svg class="ki"[^>]*><path d="([^"]+)"`).exec(html)[1];
  assert.notEqual(iconOf(events[0].id), iconOf(events[1].id), 'a merge and a commit draw their own icons');
  assert.equal(iconOf(events[0].id), iconOf(events[3].id), 'two commits draw the same icon');
});

// ---------- S-022 J1: the reader's numbers → the list's rows and order ----------
const sha = (k) => String(k).repeat(40).slice(0, 40);
const commit = (k, date, body = '') => ({ sha: sha(k), parents: [{ sha: 'p' }], commit: { message: `Change ${k}${body ? `\n\n${body}` : ''}`,
  author: { name: 'builder', date }, committer: { name: 'builder', date } } });
const listOf = (commits) => {
  const levels = [];
  const { events } = readTimeline({ now: NOW, projects: [{ project: REPO, main: commits[0].sha, files: PLAN, commits }] }, { levels });
  const m = pageModel({ now: NOW, project: REPO, events, levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null },
    waiting: [], view: { open: 'all' } });
  return { events, rows: drawnRows(m) };
};

// join-test: S-022/J1
test('S-022 J1: the list draws the reader\'s numbers, a phase only where an event is numbered in it, and the project-level rows after the phases', () => {
  const commits = [
    commit(1, '2026-12-02T10:00:00Z', 'Milestone: M2'),
    commit(2, '2026-12-02T11:00:00Z'), // no milestone: project level, from 5
    commit(3, '2026-12-02T12:00:00Z', 'Milestone: M9'), // a milestone the plan does not place: project level
    commit(4, '2026-12-02T13:00:00Z', 'Milestone: M2'),
  ];
  const { events, rows } = listOf(commits);
  const num = (k) => events.find((e) => e.kind === 'commit' && e.title === `Change ${k}`).number;
  assert.deepEqual([num(1), num(4), num(2), num(3)], ['3.1.1', '3.1.2', '5', '6']);
  const drawn = rows.filter((x) => ['phase', 'milestone', 'event'].includes(x.item)).map((x) => `${x.item} ${x.number}`);
  assert.deepEqual(drawn, ['phase 3', 'milestone 3.1', 'event 3.1.1', 'event 3.1.2', 'event 5', 'event 6']);
  assert.ok(!rows.some((x) => x.item === 'phase' && x.number === '2'), 'Design has no event numbered in it: no row');
  // a later record with an earlier time moves the numbers after it
  const later = listOf([...commits, commit(5, '2026-12-02T10:30:00Z')]);
  const n2 = (k) => later.events.find((e) => e.kind === 'commit' && e.title === `Change ${k}`).number;
  assert.deepEqual([n2(5), n2(2), n2(3)], ['5', '6', '7']);
  assert.deepEqual(later.rows.filter((x) => x.item === 'event' && /^\d+$/.test(x.number)).map((x) => x.number), ['5', '6', '7']);
});
