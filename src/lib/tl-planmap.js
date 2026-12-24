// The map card past Now (S-020 AC52: PlanAheadMap, v53 to v56), drawn in the branch map's place while Ahead is at the
// fixed centre: docs/design/library/components/PlanAheadMap/README.md; docs/design/mockups/timeline-v56-craft.html
// :11085-11195 (ahStations, ahKeys, ahMapSVG, ahWin). Pure: a plain-node tree from Ahead's own model (tl-ahead.js
// aheadModel), so the map and the list below it always say the same. No DOM, no clock, no read of its own.
//
// One line from the past into the future: done so far to a blue Now, then a dotted line with a ring for each milestone
// Ahead lists, in Ahead's order, a gate as a thin line across, and a phase with no milestones yet as one ring. Each
// station names the rows of Ahead it stands for (`data-in`, their `data-ahk`): tl-map.js places the window and the arrow
// by them. Not drawn, since no record holds them: a proposed milestone's dotted ring, and a short name written for the
// map (the plain name is cut between its words, AC17, its whole name in the ring's title and in Ahead's list).

import { AHEAD_WORDS } from './tl-ahead.js';
import { toHtml } from './tl-shell.js';

export const PLAN_WORDS = {
  now: 'Now',
  done: 'done so far',
  yours: 'yours',
  noPlan: AHEAD_WORDS.noPlan,
  noPlanWhere: 'its plans are in its own records',
};
// the phase that has no milestones yet is one ring with the phase's end; v56 writes one for Launch alone, else the phase's name
const PHASE_END = { Launch: 'It’s live' };
// Now's place, the step to the first milestone (clear of Now's word), a milestone's step and a gate's, and the room kept past the last one
export const PLAN_SIZES = Object.freeze({ now: 34, first: 60, step: 46, gate: 35, end: 40, ring: 12 });

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const list = (v) => (Array.isArray(v) ? v : []);
/** A row of Ahead's key, as its `data-ahk` holds it: one word, so a station can name several. */
export const ahKey = (kind, id = null) => (id == null ? kind : `${kind}:${String(id).replace(/\s+/g, '-')}`);

// a short name holds as many whole words as fit in this many letters; one never ends on a word that only leads to the next
const SHORT = 15;
const LEADS = new Set(['a', 'an', 'the', 'is', 'are', 'has', 'have', 'its', 'and', 'or', 'of', 'on', 'in', 'to', 'by', 'for', 'from', 'as', 'at', 'with', 'into']);
/** A name's words without a leading "The", the first with a capital. */
const wordsOf = (name) => {
  const w = String(name).trim().split(/\s+/);
  if (w.length < 2 || !/^the$/i.test(w[0])) return w;
  return [w[1][0].toUpperCase() + w[1].slice(1), ...w.slice(2)];
};
const firstWords = (w, k) => (k >= w.length ? w.join(' ') : `${w.slice(0, k).join(' ').replace(/[,;:.]+$/, '')}…`);
/**
 * The rings' short names (AC17: nothing cut mid-word): each plain name without its leading "The", cut between words with
 * "…". Names that would read the same take a further word each until they differ; only the names' own words are used.
 */
export function shortNames(names) {
  const all = names.map((name) => {
    const w = wordsOf(name);
    let k = w.length;
    if (w.join(' ').length > SHORT) {
      k = 1;
      while (k < w.length && w.slice(0, k + 1).join(' ').length <= SHORT) k += 1;
      while (k > 1 && LEADS.has(w[k - 1].toLowerCase())) k -= 1;
    }
    return { name: String(name).trim(), w, k };
  });
  const text = (o) => firstWords(o.w, o.k);
  const read = (o) => o.w.slice(0, o.k).join(' ').toLowerCase();
  for (let more = true; more;) {
    more = false;
    for (const o of all) o.same = all.some((x) => x.name !== o.name && read(x) === read(o));
    for (const o of all) if (o.same && o.k < o.w.length) { o.k += 1; more = true; }
  }
  // names that differ only in their leading "The" keep it
  return all.map((o) => (o.same && o.k >= o.w.length ? o.name : text(o)));
}

/** The stations, left to right, in Ahead's own order: { t: 'now' | 'gate' | 'ms', keys, ... } (v56 ahStations). */
export function planStations(a) {
  const out = [{ t: 'now', keys: [ahKey('div')] }];
  if (!a.hasPlan) { out[0].keys.push(ahKey('noplan'), ahKey('notyet')); return out; }
  const ms = (x, ph) => ({ t: 'ms', st: x.reached ? 'reached' : x.begun ? 'now' : 'planned', code: x.standard ? '' : x.id, name: x.name, state: x.state, keys: [ahKey('ms', x.id), ahKey('ph', ph)] });
  const phase = (ph, xs, name) => (xs.length ? xs.map((x) => ms(x, ph)) : [{ t: 'ms', st: 'planned', code: '', name, state: AHEAD_WORDS.planned, keys: [ahKey('ph', ph)] }]);
  for (const b of list(a.earlier)) out.push(...phase(b.phase, b.milestones, b.phase));
  if (a.rest) out.push(...phase('rest', [a.rest.current, ...a.rest.milestones].filter(Boolean), PHASE_END[a.rest.phase] || a.rest.phase));
  if (a.gate) out.push({ t: 'gate', name: a.gate.name, mine: true, keys: [ahKey('gate', a.gate.name)] });
  for (const b of list(a.later)) {
    if (b.kind === 'gate') out.push({ t: 'gate', name: b.name, mine: false, keys: [ahKey('gate', b.name)] });
    else out.push(...phase(b.phase, b.milestones, PHASE_END[b.phase] || b.phase));
  }
  if (list(a.loose).length) out.push(...phase('other', a.loose, AHEAD_WORDS.noPhase));
  out[out.length - 1].keys.push(ahKey('notyet'), ahKey('foot')); // the foot of Ahead: the end of the line
  return out;
}

// S-031 AC4: the top row of buttons ends this far under the card's top, and the plan's words stand below it
const ROW_EDGE = 52;
/**
 * The stations placed for a map `h` high with main at `ym` (the branch map's own, so the card keeps its height), which
 * starts `down` under the card's top. `cap` is the line the gates' names stand on, just below the buttons' edge.
 */
export function planLayout(stations, ym, down = 0) {
  const short = ym < 100; // a branch map with no lane: every name below its ring, so the rings stand further apart
  const y = short ? ym - 32 : ym - Math.min(78, Math.max(40, Math.round(ym * 0.36)));
  const cap = ROW_EDGE - down + 13;
  const close = !short && y - 28 - cap < 14; // so few lanes that a name above its ring is level with the gates' names
  let x = PLAN_SIZES.now;
  let was = null;
  let up = true;
  let capEnd = -Infinity;
  const names = shortNames(stations.filter((s) => s.t === 'ms').map((s) => s.name));
  const ends = { true: 0, false: PLAN_SIZES.now + 10 }; // where the last name above, and below, its ring ends; Now's word stands below
  const placed = stations.map((s) => {
    const o = { ...s };
    if (was) x += short ? 78 : s.t === 'gate' || was.t === 'gate' ? PLAN_SIZES.gate : was.t === 'now' ? PLAN_SIZES.first : PLAN_SIZES.step;
    // on a short map a ring stands level with the gates' names: they keep clear of each other
    if (short && s.t !== 'gate') x = Math.max(x, capEnd + PLAN_SIZES.ring + 8);
    if (s.t === 'gate') {
      // its name level at the top, clear of the gate's before it
      o.cap = s.mine ? `${s.name} · ${PLAN_WORDS.yours}` : s.name;
      const half = (o.cap.length * 5.8) / 2;
      x = Math.max(x, capEnd + 10 + half, half + 4, ends.true + 5, ends.false + 5); // and its line clear of the rings' names
      if (short && was) x = Math.max(x, was.x + PLAN_SIZES.ring + 8 + half);
      if (close) x = Math.max(x, ends.true + 8 + half);
      capEnd = x + half;
      ends.false = Math.round(x) - 2;
      ends.true = close ? Math.ceil(capEnd) : ends.false;
    }
    if (s.t === 'ms') {
      up = short ? false : !up;
      const label = names.shift();
      const half = (label.length * 5.8) / 2;
      x = Math.max(x, ends[up] + 8 + half); // a name keeps clear of the one before it on its side
      ends[up] = Math.ceil(x) + half;
      Object.assign(o, { up, label });
    }
    o.x = Math.round(x);
    // where the fixed centre's arrow stands, clear of the station's own word above it
    o.ay = s.t === 'now' ? ym - 30 : s.t === 'gate' ? y - 13 : y - 23;
    was = o;
    return o;
  });
  const last = placed[placed.length - 1];
  return { stations: placed, y, cap, w: Math.max(last.x + PLAN_SIZES.end, Math.ceil(Math.max(capEnd, ends.true, ends.false)) + 4) };
}

// the shapes the plan and its casing share: a gate's line, from under its name, and its mark's place on it
const gateD = (o, ym, cap) => `M${o.x} ${cap + 7} V${ym + 8}`;
const gateY = (y, cap) => Math.max(y, cap + 14);
const lineD = (x0, ym, y, last) => `M${x0} ${ym} C${x0 + 14} ${ym} ${x0 + 4} ${y} ${x0 + 26} ${y} H${last}`;
const ARROW = { class: 'arw', d: 'M-5 0 L5 0 L0 6 Z', transform: 'translate(-99 0)' };

function stationNode(o, y, ym, cap) {
  const at = { class: `ps ${o.t}${o.st ? ` ${o.st}` : ''}${o.mine ? ' mine' : ''}`, 'data-x': String(o.x), 'data-y': String(o.ay), 'data-in': o.keys.join(' ') };
  if (o.t === 'now') return n('g', at, n('circle', { class: 'nowdot', cx: String(o.x), cy: String(ym), r: '6' }), n('text', { class: 'now', x: String(o.x), y: String(ym - 12) }, PLAN_WORDS.now));
  if (o.t === 'gate') {
    return n('g', at, n('title', {}, o.cap), n('path', { class: 'gl', d: gateD(o, ym, cap) }), n('circle', { class: 'gd', cx: String(o.x), cy: String(gateY(y, cap)), r: '3' }),
      n('text', { class: 'gt', x: String(o.x), y: String(cap) }, o.cap));
  }
  return n('g', at, n('title', {}, [o.name, o.code, o.state].filter(Boolean).join(' · ')), n('circle', { class: 'ring', cx: String(o.x), cy: String(y), r: String(PLAN_SIZES.ring) }),
    o.code ? n('text', { class: 'n', x: String(o.x), y: String(y + 3.5) }, o.code) : null,
    n('text', { class: 'lb', x: String(o.x), y: String(o.up ? y - 28 : y + 26) }, o.label));
}

/** The drawing: { w, h, svg, under }. The lines past the last station run on to the card's edge, however wide it is. `under` is the casings (tl-map.js casingSvg). */
export function planSvg(a, { ym, h, name, down = 0 }) {
  const { stations, y, w, cap } = planLayout(planStations(a), ym, down);
  const x0 = PLAN_SIZES.now;
  const last = stations[stations.length - 1].x;
  const none = !a.hasPlan;
  // no viewBox: the svg is as wide as the card where its stations are fewer than fill it (timeline.css), drawn at its own size
  const under = n('svg', { class: 'tl-cs plan', 'aria-hidden': 'true', focusable: 'false', width: String(w), height: String(h) },
    n('line', { class: 'g', x1: String(x0), y1: String(ym), x2: '100%', y2: String(ym) }),
    n('line', { class: 'g main', x1: '0', y1: String(ym), x2: String(x0), y2: String(ym) }),
    none ? null : n('path', { class: 'g', d: lineD(x0, ym, y, last) }),
    stations.map((o) => (o.t === 'gate' ? [n('path', { class: `gl${o.mine ? ' mine' : ''}`, d: gateD(o, ym, cap) }), n('circle', { cx: String(o.x), cy: String(gateY(y, cap)), r: '5.5' })]
      : n('circle', { cx: String(o.x), cy: String(o.t === 'now' ? ym : y), r: o.t === 'now' ? '8.5' : o.st === 'planned' ? '15.25' : '15.75' }))),
    n('path', ARROW));
  return { w, h, under, svg: n('svg', { class: 'tl-pm', 'data-k': 'tl-plan-map', width: String(w), height: String(h), role: 'img', 'aria-label': `What is ahead of Now in ${name}${none ? `: ${PLAN_WORDS.noPlan}` : ''}` },
    n('rect', { class: 'win', x: '0', y: String(Math.max(18, y - 40)), width: '0', height: String(ym + 14 - Math.max(18, y - 40)), rx: '10', opacity: '0' }),
    n('line', { class: 'fut', x1: String(x0), y1: String(ym), x2: '100%', y2: String(ym) }),
    n('line', { class: 'past', x1: '0', y1: String(ym), x2: String(x0), y2: String(ym) }),
    n('text', { class: 'cap', x: '6', y: String(ym + 20) }, PLAN_WORDS.done),
    none ? [n('text', { class: 'capb', x: String(x0 + 26), y: String(ym - 30) }, PLAN_WORDS.noPlan), n('text', { class: 'cap', x: String(x0 + 26), y: String(ym - 14) }, PLAN_WORDS.noPlanWhere)]
      : n('path', { class: 'fut', d: lineD(x0, ym, y, last) }),
    stations.map((o) => stationNode(o, y, ym, cap)),
    n('path', ARROW)) };
}

// made once for Ahead's model and the branch map's size (S-025 AC5): a minute's redraw takes it from here, and the page
// keeps its elements by its name and markup, as it does the branch map's frame (tl-map.js frameOf; timeline.js domOf)
const memo = new WeakMap();
let seq = 0;
/** The plan's frame in the map card, for a page model's name, Ahead's model `a`, the branch map's base and how far under the card's top it starts. */
export function planFrame(a, base, name, down = 0) {
  const sig = `${base.ym}|${base.h}|${down}|${name}`;
  let v = memo.get(a);
  if (!v || v.sig !== sig) {
    const d = planSvg(a, { ym: base.ym, h: base.h, name, down });
    const children = [n('div', { class: 'tl-pm-in' }, d.under, d.svg)];
    const html = children.map(toHtml).join('');
    v = { sig, key: `h${(seq += 1)}`, children, html, stand: n('div', { class: 'tl-pm-in' }, n('svg', { width: String(d.w), height: String(d.h), 'aria-hidden': 'true' })) };
    memo.set(a, v);
  }
  const node = n('div', { class: 'tl-pm-vp', 'data-sig': v.key }, v.children);
  node.keep = { sig: v.key, html: v.html, stand: v.stand };
  return node;
}
