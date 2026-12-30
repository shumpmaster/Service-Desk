// The openings of s038-apart.test.mjs and s038-open.test.mjs: the newest steps are confirmed, something newer lands on GitHub,
// and then the old records come. Check author, written blind to the build. Not a test file.
import assert from 'node:assert/strict';
import { story, copy, push, show, git, specDoc, NOW, SD, T } from './s038-story.mjs';
import { open, setOf, isCut, truth, strays, newest, rowsOf, grey } from './s038-desk.mjs';
import { remade, strange } from './s038-set.mjs';
import { look } from './s038-early-cases.mjs';
import { WATCHED, glance, otherwise } from './s038-apart.mjs';

export const AT = NOW + 60000; export const NOW_END = NOW + 240000; // when the newer thing lands, and the moment of the full reading
export const moved = (s, p, a, b) => { const t = show(s, p); assert.ok(t.includes(a), `the setting: no "${a}" in ${p}`); return { [p]: t.replace(a, b) }; };
// The project with one step whose milestone stands in a spec over 800 KB, which the new records leave out.
let base = null; export const given = () => (base ||= (async () => { const s = story({ large: true }); push(s, 'Large sample step', { 'src/large.txt': 'a\n' }, { spec: 'S-190', at: T(4.2) }); return { s, set: isCut(await setOf(s)) }; })());
// The full reading before anything newer.
let was = null; export const before = () => (was ||= (async () => { const { s, set } = await given(); return truth(copy(s), set); })());
// The list has that step without its milestone, as the phone alone would build it, and the job names it as right: so it is
// confirmed, and wrong (as s038-page.test.mjs does it).
export function spoil(set) {
  let bad = null; const put = remade((o) => {
    const all = o.list.built.value.events; const e = all.find((x) => /^Large sample step/.test(x.title)); assert.ok(e, 'the setting: no such step'); bad = e.id; const flat = all.filter((x) => x.milestones === 'not recorded' && /^\d+$/.test(x.number)); assert.ok(flat.length && /^\d+\.\d+\.\d+$/.test(e.number), `the setting: the step's number, ${e.number}, says no milestone`); e.number = String(1 + Math.max(...flat.map((x) => Number(x.number))));
    const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.id === bad && 'milestones' in x) x.milestones = 'not recorded'; Object.values(x).forEach(walk); }; walk(o.list); o.new.right = [...new Set([...o.new.right, bad])];
  })(set); return { put, bad };
}
export const quiet = (s) => push(s, 'File a quiet memo', { 'research/Q-801-memo.md': '# A quiet memo\n\nMilestone: M1\n\nA sample memo.\n' }, { at: AT });
// A second spec of the wrong step's number: filed under the key by which that step found its milestone.
export const second = (s) => push(s, 'File a second S-190', { 'specs/S-190-second.md': specDoc('S-190', 'One number, the second', { ms: 'M1' }) }, { at: AT });

// From the last grey on: the first look is the draw itself, to `step` ms. Then one look a second.
export async function watched(d, end, step) {
  for (let i = 0; i < 240000 / step && grey(d); i += 1) await d.pass(step); assert.ok(!grey(d), 'the grey never went, though every file is in');
  const t0 = performance.now(); const looks = [{ ...glance(d, 0), ms: 0 }]; await d.unfold(); const drawn = strays(rowsOf(d), end); for (let i = 1; i <= WATCHED; i += 1) { await d.pass(1000); looks.push({ ...glance(d, i), ms: Math.round(performance.now() - t0) }); }
  const l = looks.at(-1).log; assert.deepEqual(drawn, [], 'the steps in that draw'); assert.equal(l.length, 1, 'the setting: one line of the log for a first opening'); assert.deepEqual(strange(l).filter((k) => k !== 'put_right_open'), [], 'fields the log may not hold'); return looks; // that one field: s038-open.test.mjs
}
// One opening. `later(s)`: what lands after the newest steps are confirmed; none: nothing does. `onHub(hub, s)`: what of it isn't
// in Git. The desk's check meets it with the old records still out; GitHub's records are held back till those are coming, so that
// both are in one draw. `wrong`: the list has one step wrong. `own`: the phone. Gives what was shown as checked and reads
// otherwise in the end, and the looks.
export async function between({ wrong = false, later = null, onHub = () => {}, step = 1000, own = {} }) {
  const { s: first, set } = await given(); const still = await before(); const then = copy(first); if (later) later(then); const end = await truth(then, set, { at: NOW_END }); const { put, bad } = wrong ? spoil(set) : { put: {}, bad: null };
  const s = copy(first); let free; const gate = new Promise((k) => { free = k; }); let shut = false; let polls = 0;
  const d = await open(s, set, { hold: ['reads'], put, own, onCall: async (c, p) => { if (shut && c.path === '/api/poll' && String((c.body || c.query || {}).project || '').endsWith(`/${SD}`)) polls += 1; if (shut && c.path === '/api/blobs') await p.hold(gate); return null; } });
  await newest(d); const { sure } = await look(d, 'the newest steps checked'); assert.deepEqual(otherwise(sure, still).map((r) => r.id), bad ? [bad] : [], 'the setting: the steps confirmed wrongly before anything newer');
  if (later) {
    while (Date.now() < AT + 5000) await d.pass(5000); later(s); const head = (x) => git(x.r.dir, ['rev-parse', 'main']).trim(); assert.equal(head(s), head(then), 'the setting: main moved in two ways'); shut = true; d.hub.move(SD); onHub(d.hub, s);
    for (let i = 0; i < 30 && !polls; i += 1) await d.pass(5000); assert.ok(polls, 'the setting: the desk didn\'t check GitHub after it');
  }
  const { sure: last } = await look(d, 'just before the old records'); assert.deepEqual(otherwise(last, still).map((r) => r.id), bad ? [bad] : [], 'the setting: what was shown as checked had changed already'); assert.ok(grey(d), 'the setting: no grey left'); d.go();
  if (later) { await d.pass(3000); assert.ok(grey(d), 'the setting: the last grey went before the newer records were in'); shut = false; free(); }
  const looks = await watched(d, end, step); return { looks, end, bad, other: otherwise(last, end), set, s, put, d };
}
