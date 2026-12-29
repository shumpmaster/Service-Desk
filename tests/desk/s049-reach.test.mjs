// S-049 AC6: whatever parts the owner folds and opens, in any order, no step drawn outside the part tapped leaves the
// list, none stands twice, and none of an open part waits behind "Earlier here" between steps that are drawn; on the
// project's own page and on one opened at an older step. The trial draws the page as the desk does, from a fixed seed.
// join-test: S-049/J2
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { pageModel, drawnRows, partId } from '../../src/lib/tl-page.js';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const FILES = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Design\n- Build it (M2) · done when it is · phase: Build\n- Prove it (M3) · done when it is · phase: Build\n- Ship it (M4) · done when it ships · phase: Build\n\n## 4. Next\n' };
const ev = (k, m, s) => {
  const at = new Date(Date.parse('2026-11-01T12:00:00Z') + k * 3_600_000).toISOString().replace('.000Z', 'Z');
  return { id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}${s ? ` of ${s}` : ''}`, plain_title: NR,
    outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at, recorded_at: at, offset_known: true,
    piece: NR, milestones: m ? [m] : NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
    waits_on_owner: false, follows: [], rolls_into: null };
};
// two sprints in each milestone, in which most of its steps stand
const SPRINTS = Object.fromEntries(['M1', 'M2', 'M3', 'M4'].map((m, i) => [m, [`PR #${2 * i + 1}`, `PR #${2 * i + 2}`]]));
const sprints = Object.entries(SPRINTS).flatMap(([milestone, l]) => l.map((code) => ({ code, milestone, holds: (e) => e.title.endsWith(` of ${code}`) })));
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };

/** One history, folded and opened `taps` times: what went wrong, in words, and how many draws were looked at. */
function trial(seed, { event, taps = 12 }) {
  const roll = dice(seed);
  const pick = (l) => l[Math.floor(roll() * l.length)];
  const events = [];
  for (let k = 1, n = 60 + Math.floor(roll() * 200); k <= n;) { const m = pick([null, null, 'M1', 'M2', 'M3', 'M4']); const s = m && roll() < 0.6 ? pick(SPRINTS[m]) : null; for (let run = 1 + Math.floor(roll() * pick([3, 12, 60])); run > 0 && k <= n; run -= 1, k += 1) events.push(ev(k, m, s)); }
  const levels = [];
  numberEvents(events, () => FILES, () => sprints, levels);
  const at = event ? events[Math.floor(roll() * events.length)].id : null;
  // the owner's choices, kept as the desk keeps them (timeline.js: pageView, noteFold, beforeDrawing)
  const v = { folds: new Map(), late: new Set(), shut: new Set(), over: new Set(), pages: 1 };
  const draw = (hold) => pageModel({ project: REPO, now: '2026-12-10T18:00:00Z', tz: 'UTC', state: 'ok', events, levels, files: FILES, sessions: [], runsActive: [], bell: null, event: at || undefined, view: { ...v, hold } });
  const ids = (m) => drawnRows(m).filter((x) => x.event).map((x) => x.event);
  const bad = [];
  let m = draw(null);
  for (let i = 0; i < taps; i += 1) {
    const was = ids(m);
    const place = new Map(m.lpRows.map((x) => [x.row.event.id, x.phase ? [x.phase, ...x.holders] : x.holders]));
    const seen = m.levels.filter((r) => r.item !== 'phase' || roll() < 0.3);
    const part = roll() < 0.75 ? pick(seen) : null; // else the page is drawn again by itself, or for "Earlier"
    if (!part && !m.around && roll() < 0.3) v.pages += 1;
    const opens = part && !m.isOpen(part.number);
    const hold = { from: part ? Infinity : m.window.first, to: m.window.to, ids: new Set(was), folds: m.levels.filter((r) => r.item !== 'phase' && m.isOpen(r.number) && r !== part).map((r) => r.number) };
    if (part) {
      v.folds.set(partId(part), opens);
      v.over.delete(part.number);
      if (opens) v.shut.delete(part.number); else if (at) v.shut.add(part.number);
    }
    m = draw(hold);
    const now = ids(m);
    const what = `seed ${seed}, ${at ? `at step ${Number(at.slice(-5))}` : 'its own page'}, tap ${i + 1} (${part ? `${opens ? 'opened' : 'folded'} ${part.number}` : 'drawn again'})`;
    const gone = was.filter((id) => !now.includes(id) && !(part && !opens && place.get(id).includes(part.number)));
    if (gone.length) bad.push(`${what}: ${gone.length} steps gone`);
    if (new Set(now).size !== now.length) bad.push(`${what}: a step stands twice`);
    const beside = m.lpRows.filter((x) => now.includes(x.row.event.id) && x.holders.length === 0).map((x) => x.row.time);
    const [lo, hi] = [Math.min(...beside), Math.max(...beside)];
    const behind = [...(m.window.foldHidden || new Map()).values()].flat().filter((x) => x.row.time > lo && x.row.time < hi).length;
    if (behind) bad.push(`${what}: ${behind} steps of an open part stand behind "Earlier here" between drawn ones`);
  }
  return bad;
}

// the first 200, and four that lost steps of a sprint the page had opened itself, in a milestone the owner opened
const SEEDS = [...Array.from({ length: 200 }, (_, k) => k + 1), 609, 1062, 1090, 1566];
for (const [name, event] of [['the project\'s own page', false], ['a page opened at an older step', true]]) {
  test(`AC6: folding and opening parts in any order, on ${name}: no step beside them goes, none doubles, none is hidden between drawn ones`, () => {
    const bad = [];
    for (const seed of SEEDS) bad.push(...trial(seed, { event }));
    assert.equal(bad.length, 0, `${bad.length} of ${SEEDS.length * 12} draws:\n${bad.slice(0, 12).join('\n')}`);
  });
}
