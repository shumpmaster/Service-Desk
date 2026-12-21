// S-020:510 ("A main-line commit holding a record is the first commit on the main branch's first-parent line whose
// tree holds that record; its time is its committer time") for table rule (x)'s rows (:116, :120, :151) and "Who
// decided" (b)'s place on the line: a record brought in by a merge is dated by the merge, not by the side branch's
// commit (docs/briefs/P-005-S-020-builder-mainline.md; the Build gate's hand check, N3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { commitIndex } from '../../src/lib/eventbase.js';
import { createPageReader, pageFileClass } from '../../src/lib/scheduler.js';

const REPO = 'o/Service-Desk';
const NOW = '2026-12-20T00:00:00Z';
let n = 0;
const sha = () => (n += 1).toString(16).padStart(40, 'c');

/**
 * A commit by `who` at `date` with `parents` (commits), changing `files` ({ path: status }); `files` null makes a
 * commit as the page's commit list holds it (no file list).
 */
function commit(who, date, parents, files, message = 'Work') {
  return {
    sha: sha(), parents: parents.map((p) => ({ sha: p.sha })),
    commit: {
      author: { name: who, email: `${who}@agents.invalid`, date },
      committer: { name: who, email: `${who}@agents.invalid`, date },
      message: `${message}\n\nAgent-Session: session_01TEST`,
    },
    ...(files ? { files: Object.entries(files).map(([filename, status]) => ({ filename, status })) } : {}),
  };
}
const SPEC = (day) => `# Spec S-040 — x\n\nstatus: frozen   frozen_at: ${day}   workstream: P-001\nwork-type: fix   design_id: P-001\n`;
const EXP = '# Experiment registration — EXP-012\n';
const read = (files, commits, main) => readTimeline({ now: NOW, projects: [{ project: REPO, main: main.sha, files, commits }] }).events;
const rows = (events, name) => events.filter((e) => e.kind === 'other' && e.kind_name === name);

test('S-020:510: a record that comes in through a merge is dated by the merge on the first-parent line, its commit and its time', () => {
  // main: m0 -> m1 (merge of b1) -> m2; b1, on a side branch made before the merge, adds the spec and the registration
  const m0 = commit('orchestrator', '2026-11-01T10:00:00Z', [], { 'README.md': 'added' });
  const b1 = commit('definer', '2026-11-02T10:00:00Z', [m0], { 'specs/S-040.md': 'added', 'experiments/EXP-012.md': 'added' });
  const m1 = commit('orchestrator', '2026-11-03T15:00:00Z', [m0, b1], [], 'Merge build/definer/x');
  const m2 = commit('orchestrator', '2026-11-04T10:00:00Z', [m1], { 'README.md': 'modified' });
  const events = read({ 'specs/S-040.md': SPEC('2026-11-01').replace('status: frozen', 'status: draft'), 'experiments/EXP-012.md': EXP }, [m2, m1, b1, m0], m2);
  const drafted = rows(events, 'A spec is drafted');
  assert.equal(drafted.length, 1);
  assert.equal(drafted[0].source, `specs/S-040.md@${m1.sha}`, 'the merge that placed it, not the side branch\'s commit');
  assert.equal(drafted[0].recorded_at, '2026-11-03T15:00:00Z', 'the merge\'s committer time');
  const registered = rows(events, 'An experiment is registered');
  assert.equal(registered.length, 1);
  assert.equal(registered[0].source, `experiments/EXP-012.md@${m1.sha}`);
  assert.equal(registered[0].recorded_at, '2026-11-03T15:00:00Z');
});

test('S-020:510: a record added directly on the first-parent line is dated by its own commit', () => {
  const m0 = commit('orchestrator', '2026-11-01T10:00:00Z', [], { 'README.md': 'added' });
  const side = commit('definer', '2026-11-01T12:00:00Z', [m0], { 'README.md': 'modified' });
  const m1 = commit('definer', '2026-11-02T10:00:00Z', [m0], { 'experiments/EXP-012.md': 'added' });
  const m2 = commit('orchestrator', '2026-11-03T10:00:00Z', [m1, side], [], 'Merge side');
  const events = read({ 'experiments/EXP-012.md': EXP }, [m2, m1, side, m0], m2);
  const registered = rows(events, 'An experiment is registered');
  assert.equal(registered.length, 1);
  assert.equal(registered[0].source, `experiments/EXP-012.md@${m1.sha}`);
  assert.equal(registered[0].recorded_at, '2026-11-02T10:00:00Z');
});

test('S-020:510 and :120: a spec frozen on a branch and merged is frozen by the merge (frozenBy), by its day and by a named commit', () => {
  const m0 = commit('orchestrator', '2026-11-01T10:00:00Z', [], { 'specs/S-040.md': 'added' });
  const b1 = commit('definer', '2026-11-13T04:00:00Z', [m0], { 'specs/S-040.md': 'modified' }); // the freeze, on a branch
  const m1 = commit('orchestrator', '2026-11-13T20:00:00Z', [m0, b1], [], 'Merge build/definer/freeze');
  const m2 = commit('orchestrator', '2026-11-20T10:00:00Z', [m1], { 'README.md': 'added' });
  const all = [m2, m1, b1, m0];
  const byDay = rows(read({ 'specs/S-040.md': SPEC('2026-11-13') }, all, m2), 'A spec is frozen');
  assert.equal(byDay.length, 1);
  assert.equal(byDay[0].source, `specs/S-040.md@${m1.sha}`, 'the last main-line commit to change it on or before its day: the merge');
  assert.equal(byDay[0].recorded_at, '2026-11-13T20:00:00Z');
  const byCommit = rows(read({ 'specs/S-040.md': SPEC(b1.sha) }, all, m2), 'A spec is frozen');
  assert.equal(byCommit.length, 1);
  assert.equal(byCommit[0].source, `specs/S-040.md@${m1.sha}`, 'the named side-branch commit\'s main-line commit');
  const drafted = rows(read({ 'specs/S-040.md': SPEC('2026-11-13') }, all, m2), 'A spec is drafted');
  assert.equal(drafted[0].source, `specs/S-040.md@${m0.sha}`);
});

test('S-020:510 on a page\'s read: the adding commit (`adds`) and a spec\'s history (`changes`) are placed by their merges; with no history held, no frozen event', () => {
  // the page's commit list holds no file lists; the page knows each record file's adding commit and a spec's history
  const m0 = commit('orchestrator', '2026-11-01T10:00:00Z', [], null);
  const b1 = { ...commit('definer', '2026-11-12T10:00:00Z', [m0], null), adds: ['specs/S-040.md'], changes: ['specs/S-040.md'] };
  const m1 = commit('orchestrator', '2026-11-12T14:00:00Z', [m0, b1], null, 'Merge draft');
  const b2 = { ...commit('definer', '2026-11-13T04:00:00Z', [m1], null), changes: ['specs/S-040.md'] };
  const m2 = commit('orchestrator', '2026-11-13T23:00:00Z', [m1, b2], null, 'Merge freeze');
  const m3 = commit('orchestrator', '2026-11-14T10:00:00Z', [m2], null);
  const all = [m3, m2, b2, m1, b1, m0];
  const events = read({ 'specs/S-040.md': SPEC('2026-11-13') }, all, m3);
  assert.equal(rows(events, 'A spec is drafted')[0].source, `specs/S-040.md@${m1.sha}`);
  assert.equal(rows(events, 'A spec is frozen')[0].source, `specs/S-040.md@${m2.sha}`);
  const noHistory = all.map(({ changes, ...c }) => c);
  const out = read({ 'specs/S-040.md': SPEC('2026-11-13') }, noHistory, m3);
  assert.equal(rows(out, 'A spec is drafted').length, 1);
  assert.equal(rows(out, 'A spec is frozen').length, 0, 'the read cannot tell the spec\'s changes: no guess (AC1)');
});

test('S-020:510, no main line held (the brief\'s item 2): the earliest merge whose second parents reach the adding commit, else the commit itself', () => {
  const b1 = commit('definer', '2026-11-02T10:00:00Z', [], { 'experiments/EXP-012.md': 'added' });
  const mid = commit('definer', '2026-11-02T11:00:00Z', [b1], { 'README.md': 'modified' });
  const m1 = commit('orchestrator', '2026-11-03T15:00:00Z', [{ sha: 'd'.repeat(40) }, mid], [], 'Merge');
  const m2 = commit('orchestrator', '2026-11-04T15:00:00Z', [{ sha: 'e'.repeat(40) }, mid], [], 'Merge again');
  const lone = commit('definer', '2026-11-05T10:00:00Z', [], { 'experiments/EXP-013.md': 'added' });
  const head = { sha: 'f'.repeat(40) }; // not held: no first-parent line
  const events = read({ 'experiments/EXP-012.md': EXP, 'experiments/EXP-013.md': '# Experiment registration — EXP-013\n' }, [m2, m1, mid, b1, lone], head);
  const reg = Object.fromEntries(rows(events, 'An experiment is registered').map((e) => [e.source.split('@')[0], e.source.split('@')[1]]));
  assert.equal(reg['experiments/EXP-012.md'], m1.sha, 'the earliest merge reaching it through its second parent');
  assert.equal(reg['experiments/EXP-013.md'], lone.sha, 'no merge reaches it: the adding commit, as before');
});

test('S-020:510: a line held only in part places no commit older than its oldest commit; a commit no line commit reaches has no main-line commit', () => {
  const old = commit('definer', '2026-10-01T10:00:00Z', [], { 'experiments/EXP-012.md': 'added' });
  const m0 = commit('orchestrator', '2026-11-01T10:00:00Z', [{ sha: '9'.repeat(40) }], []);
  const m1 = commit('orchestrator', '2026-11-02T10:00:00Z', [m0, old], [], 'Merge');
  const off = commit('definer', '2026-11-03T10:00:00Z', [m1], { 'experiments/EXP-013.md': 'added' }); // never merged
  const idx = commitIndex({ project: REPO, main: m1.sha, commits: [m1, m0, old, off] });
  assert.equal(idx.mainLine.length, 2);
  assert.equal(idx.placedBy(old), null, 'older than the line held: it came in before it');
  assert.equal(idx.placedBy(off), null, 'on no first-parent commit');
  assert.equal(idx.placedFile('experiments/EXP-013.md'), null);
  assert.equal(idx.mainLineIndex('experiments/EXP-013.md'), -1);
});

test('the page reader keeps a spec\'s history from the read that gives its adding commit, keeps it with the read, and holds it back when the spec changes at a new head until the new text shows it still holds (s020-mainline-kept)', () => {
  const H = 'a'.repeat(40);
  const S1 = '1'.repeat(40);
  const S2 = '2'.repeat(40);
  const B = 'b'.repeat(40);
  const C = (s, date, parents) => ({ sha: s, parents: parents.map((x) => ({ sha: x })), commit: { message: 'x', author: { name: 'definer', date }, committer: { date } } });
  const r = createPageReader({ classOf: pageFileClass, now: () => Date.parse(NOW) });
  r.head(H);
  const ctx = { cycle: 1, head: H, tree: new Map([['specs/S-040.md', { sha: S1 }]]), deskHistory: () => null, deskBlob: () => null };
  const first = r.plan(25, ctx);
  r.apply(first, [{ ok: true, last: 1, commits: [C(H, '2026-11-14T00:00:00Z', [B]), C(B, '2026-11-13T00:00:00Z', [])] }, { ok: true, next: null, list: [] }], 1);
  const next = r.plan(25, { ...ctx, cycle: 2 });
  assert.deepEqual(next.map((it) => it.k).sort(), ['blob', 'history'], 'the spec\'s history and blob, no other read');
  r.apply(next, next.map((it) => (it.k === 'history' ? { ok: true, last: 1, oldest: C(B, '2026-11-13T00:00:00Z', []), shas: [H, B] } : { ok: true, text: SPEC('2026-11-14') })), 2);
  assert.ok(r.done());
  const changedBy = (form) => form.commits.filter((c) => (c.changes || []).includes('specs/S-040.md')).map((c) => c.sha).sort();
  assert.deepEqual(changedBy(r.form(REPO)), [H, B]);
  const kept = r.keep();
  const again = createPageReader({ classOf: pageFileClass, now: () => Date.parse(NOW) });
  assert.ok(again.restore(JSON.parse(JSON.stringify(kept))));
  assert.deepEqual(changedBy(again.form(REPO)), [H, B], 'kept with the read');
  // a head move, ahead, where the spec changed: no history read is made (S-025 AC4), and its changes wait for its new text
  const H2 = 'c'.repeat(40);
  again.head(H2);
  const cmp = again.plan(25, { ...ctx, cycle: 3, head: H2 });
  assert.deepEqual(cmp.map((it) => it.k).filter((k) => k !== 'branches'), ['compare'], 'the compare (and a new opening\'s branches round)');
  again.apply(cmp, cmp.map((it) => (it.k === 'compare' ? { ok: true, status: 'ahead', last: 1, commits: [C(H2, '2026-11-15T00:00:00Z', [H])], files: [] }
    : { ok: true, next: null, list: [] })), 3);
  const after = again.plan(25, { ...ctx, cycle: 4, head: H2, tree: new Map([['specs/S-040.md', { sha: S2 }]]) });
  assert.deepEqual(after.map((it) => it.k), ['blob'], 'no history read for a file whose adding commit is kept');
  assert.deepEqual(changedBy(again.form(REPO)), [], 'not given before the new text is read');
});

test('S-020:510, no main line held: a merge that lists the file added placed it, before the side branch\'s own commit (S-024\'s item 12 case)', () => {
  const b1 = commit('definer', '2026-11-04T20:49:42Z', [{ sha: '7'.repeat(40) }], { 'experiments/EXP-012.md': 'added' });
  const m1 = commit('orchestrator', '2026-11-06T16:39:38Z', [{ sha: '8'.repeat(40) }, { sha: '6'.repeat(40) }], { 'experiments/EXP-012.md': 'added' }, 'Merge');
  const events = read({ 'experiments/EXP-012.md': EXP }, [m1, b1], { sha: 'f'.repeat(40) });
  const reg = rows(events, 'An experiment is registered');
  assert.equal(reg.length, 1);
  assert.equal(reg[0].source, `experiments/EXP-012.md@${m1.sha}`);
  assert.equal(reg[0].recorded_at, '2026-11-06T16:39:38Z');
});
