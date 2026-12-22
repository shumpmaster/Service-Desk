// The owner's answer "Keep merge its own row (Recommended)" (decisions/questions/P-005-merge-rolls.md, L-0107;
// docs/briefs/P-005-S-020-builder-mainline-2.md): where the main-line commit that dates a table rule (x) event
// (specs/S-020.md:581) is a merge, the merge keeps its own row in every filter and its main station on the branch
// map; the (x) event takes the merge's time and names the merge in its Records, and nothing rolls into it. Where
// that commit is a plain commit, rule (x) applies as written and the commit rolls into the event.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { pageModel } from '../../src/lib/tl-page.js';
import { cutCounts, cutOf } from '../../src/lib/tl-map.js';

const REPO = 'o/Service-Desk';
const NOW = '2026-11-10T00:00:00Z';
let n = 0;
const sha = () => (n += 1).toString(16).padStart(40, 'd');

/** A commit by `who` at `date` with `parents` (commits), changing `files` ({ path: status }). */
function commit(who, date, parents, files, message = 'Work') {
  return {
    sha: sha(), parents: parents.map((p) => ({ sha: p.sha })),
    commit: {
      author: { name: who, email: `${who}@agents.invalid`, date },
      committer: { name: who, email: `${who}@agents.invalid`, date },
      message: `${message}\n\nAgent-Session: session_01TEST`,
    },
    files: Object.entries(files).map(([filename, status]) => ({ filename, status })),
  };
}
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build\n\n## 4. Next\n' };
const SPEC = (id) => `# Spec ${id} — x\n\nstatus: draft   workstream: P-001   milestones: M1\nwork-type: fix   design_id: P-001\n`;

/**
 * main: m0 -> m1 (the merge of b1, which adds S-040 on a side branch) -> m2 (a plain commit on main adding S-041).
 * Both commits carry M1, so the merge's row and the rows of the drafted events sit in the current phase.
 */
function world() {
  const m0 = commit('orchestrator', '2026-11-01T10:00:00Z', [], { 'README.md': 'added' }, 'Start\n\nMilestone: M1');
  const b1 = commit('definer', '2026-11-02T10:00:00Z', [m0], { 'specs/S-040.md': 'added' }, 'Draft S-040\n\nMilestone: M1');
  const m1 = commit('orchestrator', '2026-11-03T15:00:00Z', [m0, b1], { 'specs/S-040.md': 'added' }, 'Merge build/definer/s040\n\nMilestone: M1');
  const m2 = commit('definer', '2026-11-04T10:00:00Z', [m1], { 'specs/S-041.md': 'added' }, 'Draft S-041\n\nMilestone: M1');
  const files = { ...PLAN, 'specs/S-040.md': SPEC('S-040'), 'specs/S-041.md': SPEC('S-041') };
  const levels = [];
  const { events, sessions } = readTimeline({ now: NOW, projects: [{ project: REPO, main: m2.sha, files, commits: [m2, m1, b1, m0] }] }, { levels });
  const drafted = (id) => events.find((e) => e.kind === 'other' && e.kind_name === 'A spec is drafted' && e.source.startsWith(`specs/${id}.md@`));
  return {
    m1, m2, b1, events, sessions, levels, files,
    merge: events.find((e) => e.kind === 'merge' && e.source.endsWith(m1.sha)),
    plain: events.find((e) => e.kind === 'commit' && e.source.endsWith(m2.sha)),
    x40: drafted('S-040'), x41: drafted('S-041'),
  };
}
const page = (w) => pageModel({ now: NOW, project: REPO, events: w.events, levels: w.levels, files: w.files, sessions: w.sessions,
  runsActive: [], read: { ok: NOW, failed: null }, waiting: [] });
const rowOf = (m, id) => m.lpRows.find((x) => x.row.event.id === id);

test('L-0107: a merge that places a record keeps its own row; the (x) event takes its time and names it in its Records', () => {
  const w = world();
  assert.ok(w.merge, 'the merge is read');
  assert.ok(w.x40, 'the record placed by the merge has its drafted event');
  assert.equal(w.x40.source, `specs/S-040.md@${w.m1.sha}`, 'dated by the merge on the first-parent line');
  assert.equal(w.x40.recorded_at, '2026-11-03T15:00:00Z', 'the merge\'s time');
  assert.ok(w.x40.links.includes(`https://github.com/${REPO}/commit/${w.m1.sha}`), 'its Records name the merge');
  assert.equal(w.merge.rolls_into, null, 'the merge rolls into nothing');
  assert.ok(!w.events.some((e) => e.rolls_into === w.x40.id), 'nothing rolls into the event a merge dates');
  const m = page(w);
  const r = rowOf(m, w.merge.id);
  assert.ok(r, 'the merge is a row of its own in the list');
  assert.ok(!rowOf(m, w.x40.id).row.rolled.some((e) => e.id === w.merge.id), 'and not folded under the (x) row');
});

test('L-0107: a plain commit that places a record still rolls into its (x) event, as rule (x) says', () => {
  const w = world();
  assert.ok(w.plain && w.x41);
  assert.equal(w.x41.source, `specs/S-041.md@${w.m2.sha}`);
  assert.equal(w.plain.rolls_into, w.x41.id, 'the commit\'s own event rolls into it');
  const m = page(w);
  assert.equal(rowOf(m, w.plain.id), undefined, 'no row of its own');
  assert.ok(rowOf(m, w.x41.id).row.rolled.some((e) => e.id === w.plain.id), 'folded under the drafted row');
});

test('L-0107: the merge counts in "Big moments" and "Only what was merged", and keeps its main station on the branch map', () => {
  const w = world();
  const m = page(w);
  assert.equal(m.phase.current, 'Build');
  const station = m.mm.base.stations.find((s) => s.e.id === w.merge.id);
  assert.ok(station, 'the merge is a station on the map');
  assert.equal(station.main, true, 'on main, with the merge mark');
  assert.equal(m.mm.onMain(w.merge.id), true);
  const counts = cutCounts(m.mm, m.lpRows);
  // the panel's own counts (a row and what is folded under it): the merge's row in both, and no (x) row
  assert.equal(counts.turn, 2, '"Big moments": the merge, with the build branch\'s commit it brought in rolled into it');
  assert.equal(counts.main, 2, '"Only what was merged": the same');
  for (const cut of ['turn', 'main']) {
    assert.ok(cutOf(cut, w.merge, m.mm.onMain(w.merge.id)), `${cut}: the merge's own row is kept`);
    assert.ok(!cutOf(cut, w.x40, m.mm.onMain(w.x40.id)), `${cut}: the (x) row is not`);
  }
});
