// The job's own proof of a list's head (spec S-032, AC3): the page's list and maps drawn from the head (lib/ready-head.js)
// and from the whole list, and held against each other. Every row, fold, number and lane that the head draws must be what
// the whole list draws, and every place where something is missing must be said to be one.

import { isDeepStrictEqual } from 'node:util';
import { asDrawn } from '../lib/ready-head.js';
import { countEvents } from '../lib/tl-page.js';
import { notYetOf, planOf, purposeOf } from '../lib/tl-ahead.js';
import { planSprints } from '../lib/eventnumbers.js';

class Differs extends Error {}
const must = (a, b, what) => { if (!isDeepStrictEqual(a, b)) throw new Differs(what); };

/**
 * Two lists of the same things in the same order, `part` with some left out: each thing there is `same` as the whole's, and
 * `gaps` names exactly the places where some are missing. `idOf` gives what a thing is known by.
 */
function inOrder(part, whole, gaps, { idOf, same, may = () => true, what }) {
  const at = [];
  let k = 0;
  let missing = false;
  for (const x of whole) {
    if (k < part.length && idOf(part[k]) === idOf(x)) {
      if (missing) at.push(k);
      missing = false;
      same(part[k], x);
      k += 1;
    } else {
      if (!may(x)) throw new Differs(`${what}: ${idOf(x)} is missing`);
      missing = true;
    }
  }
  if (k < part.length) throw new Differs(`${what}: ${idOf(part[k])} is not in its place`);
  if (missing) at.push(k);
  must(at, gaps || [], `${what}: where steps are missing`);
}

const levelWords = (r) => { const { children, count, gaps, ...rest } = r; return rest; };
function sameRows(part, whole, facts, num) {
  inOrder(part, whole, facts.gaps[num], { what: num ? `the rows of ${num}` : 'the project\'s own rows', idOf: (r) => (r.children ? `level ${r.number}` : r.event.id), may: (r) => !r.children,
    same: (a, b) => {
      if (!b.children) { must(a, b, `the row ${b.event.id}`); return; }
      must(levelWords(a), levelWords(b), `the row of ${b.number}`);
      must(countEvents(a), countEvents(b), `how many steps ${b.number} holds`);
      sameRows(a.children, b.children, facts, b.number);
    } });
  part.forEach((r, i) => { if (!r.children && facts.seats[r.event.id]) must(facts.seats[r.event.id], [num, i], `the place of ${r.event.id}`); });
}

function sameMaps(a, b, facts) {
  must(a.opening.from, b.opening.from, 'how far back the page opens');
  must(a.maps.length, b.maps.length, 'how many maps there are');
  b.maps.forEach((w, i) => {
    const h = a.maps[i];
    const what = w.phaseNumber == null ? 'the map' : `the map of phase ${w.phaseNumber}`;
    for (const k of ['mode', 'phase', 'phaseNumber', 'ym', 'h', 'dy', 'rings', 'milestones', 'plans', 'rows']) must(h[k], w[k], `${what}: its ${k}`);
    const lanes = [h, w].map((x) => new Map(x.lanes.map((l) => [l.key, { row: l.row, y: l.y, label: l.label, title: l.title, code: l.code ?? null, word: l.word ?? null }])));
    inOrder(h.stations, w.stations, b.plan ? facts.breaks[w.phaseNumber] : [], { // with no plan the page draws the window's marks alone, all of them here
      what: `${what}, its marks`, idOf: (s) => s.e.id,
      same: (x, y) => {
        for (const k of ['y', 't', 'main', 'landed', 'lane', 'holders']) must(x[k], y[k], `${what}: the mark of ${y.e.id}, its ${k}`);
        if (y.lane) must(lanes[0].get(x.lane), lanes[1].get(y.lane), `${what}: the lane of ${y.e.id}`);
      } });
    if (b.plan) must(Object.keys((facts.lanes[w.phaseNumber] || { of: {} }).of).sort(), [...lanes[0].keys()].sort(), `${what}: its lanes`);
  });
}

/** Why a head may not go up with its list, in a few words, or null where all it draws is what the whole list draws. */
export function headDiffers(list, head) {
  try {
    const [whole, part] = [list.built.value, head.built.value];
    const { facts } = head;
    const a = asDrawn(list.project, part, head.later, facts);
    const b = asDrawn(list.project, whole, list.later);
    must(head.built.form, list.built.form, 'its form');
    must(a.phase, b.phase, 'the phase the page names');
    must(a.plan, b.plan, 'whether there is a plan');
    sameRows(a.lp.tree, b.lp.tree, facts, '');
    const levels = new Set();
    const walk = (rows) => { for (const r of rows) if (r.children) { levels.add(r.number); walk(r.children); } };
    walk(b.lp.tree);
    for (const k of [...Object.keys(facts.counts), ...Object.keys(facts.gaps)]) if (k && !levels.has(k)) throw new Differs(`there is no row ${k}`);
    // each step is one of the list's own, there once, on a row or folded into one
    const drawn = new Map(b.lp.stations.map((x) => [x.row.event.id, x.row.event]));
    must(part.events.map((e) => e.id).sort(), [...a.lp.stations.map((x) => x.row.event.id), ...facts.unlisted].sort(), 'the steps it draws');
    must(facts.unlisted.filter((id) => drawn.has(id)), [], 'the steps with no row');
    const all = new Map(whole.events.map((e) => [e.id, e]));
    for (const e of part.events) must(e, all.get(e.id), `the step ${e.id}`);
    sameMaps(a, b, facts);
    if (!b.plan) {
      const marks = (lp) => lp.stations.filter((x) => x.row.time != null && !['session start', 'handover'].includes(x.row.item)).sort((x, y) => x.row.time - y.row.time || String(x.row.event.id).localeCompare(String(y.row.event.id))).map((x) => x.row.event);
      inOrder(marks(a.lp), marks(b.lp), facts.breaks[''], { what: 'the map\'s marks', idOf: (e) => e.id, same: () => {} });
    }
    must(planOf(a.files), planOf(b.files), 'what lies ahead');
    must(planSprints(a.files), planSprints(b.files), 'the plans\' sprints');
    must(purposeOf(a.files), purposeOf(b.files), 'what the project is for');
    must(notYetOf(a.files), notYetOf(b.files), 'what is not a milestone yet');
    must([...a.lp.plans], [...b.lp.plans], 'the plans\' milestones');
    // the AI sessions: each the list's own, those that worked here, the open ones and the last to end
    const held = new Map((whole.sessions || []).map((s) => [s.session, s]));
    must(part.sessions === null, whole.sessions === null, 'whether it names AI sessions');
    for (const s of part.sessions || []) must(s, held.get(s.session), `the AI session ${s.session}`);
    const ids = new Set((part.sessions || []).map((s) => s.session));
    for (const s of whole.sessions || []) if (s.ended_at == null && !ids.has(s.session)) throw new Differs(`the open AI session ${s.session} is missing`);
    must(a.lp.mine, b.lp.mine.filter((s) => ids.has(s.session)), 'the AI sessions that worked here');
    must(facts.here.length, a.lp.mine.length, 'the AI sessions that worked here');
    must(part.offMain, whole.offMain.filter((x) => part.events.some((e) => e.id === x)), 'the merges not into main');
    const own = new Set(part.events.map((e) => e.id));
    must(head.turns, (list.turns || []).filter((t) => own.has(t.id)), 'the steps that change with time');
    must(head.later, list.later ?? null, 'the later work');
    return null;
  } catch (e) {
    return e instanceof Differs ? e.message : `it can't be drawn (${String(e && e.message).slice(0, 200)})`;
  }
}
