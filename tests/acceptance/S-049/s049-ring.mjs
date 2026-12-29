// What is right of the map for whatever stands at the pointer (S-049 AC1, AC2): one judge, used at every place the ring's
// checks stop at. Check author, from specs/S-049.md (frozen 2026-12-28). Not a test file, and nothing of the folding is in it.
import { inside } from './s049-lib.mjs';

export const WORDS = 'Not on this map'; const near = (a, b, d) => Math.abs(a - b) <= d;
// judge(o, w, met): what is wrong with a page as s.seen() read it. `met` counts what was looked at.
export function judge(o, w, met = {}) {
  const e = []; const { at, ring, none, marks, view } = o; const say = (t) => e.push(`at ${at ? `${at.is} ${at.n}` : 'nothing'}: ${t}`); const add = (k) => { met[k] = (met[k] || 0) + 1; }; if (!at) { say('no row at the pointer'); return e; }
  if (o.arrows && at.is !== 'plan') say(`${o.arrows} arrow${o.arrows > 1 ? 's' : ''} on the map, where the ring stands now`);
  if (at.is !== 'step') { if (ring) say('a ring stands on the map'); if (none) say(`"${none.words.join(' ')}" stands on the map`); }
  if (at.is === 'step') {
    const m = marks.find((k) => k.n === at.n); const step = w.steps.find((s) => s.id === at.step); const folded = new Set(w.steps.filter((s) => s.into === at.step).map((s) => s.n));
    if (m) {
      add('ring'); if (none) say('the dashed line or its words stand there too'); if (!ring) say('no ring on the map, though the step has a dot there'); else if (ring.none) say(`the ring has ${ring.none}`); else {
        if (ring.many !== 1) say(`${ring.many} rings`); if (!ring.inside) say('the ring is not in the map\'s drawing'); if (!ring.blue) say(`the ring is ${ring.stroke}, not blue`); if (ring.o < 0.98) say(`the ring is drawn at ${Math.round(ring.o * 100)}%`); if (ring.dash) say('the ring is dashed'); if (ring.told) say('VoiceOver is told of the ring');
        const off = Math.hypot(ring.x - m.x, ring.y - m.y); if (off > 1.5) { const k = marks.map((q) => ({ n: q.n, d: Math.hypot(q.x - ring.x, q.y - ring.y) })).sort((a, b) => a.d - b.d)[0]; say(`the ring stands ${off.toFixed(0)} px from its dot${k && k.d < 1.5 ? `, round ${k.n}` : ''}`); }
        else if (ring.in < m.r - 1) say(`the ring, ${ring.in.toFixed(1)} px to its inner edge, lies over its dot of ${m.r.toFixed(1)}`); if (ring.r > 26) say(`the ring is ${ring.r.toFixed(0)} px to its outer edge: no ring round one dot`);
        const cut = [['left', view.x - (ring.x - ring.r)], ['right', ring.x + ring.r - view.r], ['top', view.y - (ring.y - ring.r)], ['bottom', ring.y + ring.r - view.b]].filter(([, d]) => d > 0.6); if (cut.length) say(`${cut.map(([k, d]) => `${d.toFixed(0)} px of the ring are cut off at the ${k}`).join(', ')}`);
        for (const n of o.names) { const [dx, dy] = [Math.max(n.x - ring.x, 0, ring.x - n.r), Math.max(n.y + 2 - ring.y, 0, ring.y - (n.b - 2))]; if (Math.hypot(dx, dy) < ring.r - 0.5) say(`the ring touches the name "${n.t}"`); } // a name's box begins 2 px above its letters
        if (near(ring.x - ring.r, view.x, 40) || near(ring.x + ring.r, view.r, 40)) add('edge');
      }
    } else {
      add('none'); if (ring) say('a ring stands on the map, though the step has no dot there'); if (!none) say(`the map says nothing of it: no "${WORDS}"`); else {
        if (!none.words.includes(WORDS)) say(`the map says "${none.words.join(' ')}", not "${WORDS}"`); if (none.told) say('VoiceOver is told of the line'); for (const b of none.at) if (b.x < view.x - 0.6 || b.r > view.r + 0.6 || b.y < view.y - 0.6 || b.b > view.b + 0.6) say(`"${WORDS}" is cut off`);
        if (step && step.at === null) { add('timeless'); if (none.lines.length) say('a dashed line stands on the map, for a step with no time recorded'); }
        else if (step) { add('line'); if (none.lines.length !== 1) say(`${none.lines.length} dashed lines at its place in time, not one`); else { const [l] = none.lines; const on = marks.map((k) => ({ x: k.x, at: (w.steps.find((s) => s.n === k.n) || {}).at })).filter((k) => k.at); const a = Math.max(-Infinity, ...on.filter((k) => k.at < step.at).map((k) => k.x)); const b = Math.min(Infinity, ...on.filter((k) => k.at > step.at).map((k) => k.x)); if (!l.blue) say(`the dashed line is ${l.stroke}, not blue`); if (l.w > 4) say(`the dashed line leans, over ${l.w.toFixed(0)} px`); if (l.x < a - 1.5 || l.x > b + 1.5) say(`the dashed line stands at ${l.x.toFixed(0)} px; the steps before it end at ${a.toFixed(0)} and those after it begin at ${b.toFixed(0)}`); if (l.x < view.x + 2 || l.x > view.r - 2) say(`the dashed line stands at ${l.x.toFixed(0)} px, out of the map's sight`); } }
      }
    }
    if (!o.open) { for (const k of marks) { if (/now/.test(k.is)) continue; if (folded.has(k.n)) { add('folded'); if (/wait|bad/.test(k.is)) { if (k.blue) say(`${k.n}, folded into it, waits or failed, and its dot turned blue`); } else if (!k.blue) say(`${k.n} is folded into it, and its dot isn't blue`); } else if (k.blue && k.n !== at.n) say(`the dot of ${k.n}, which isn't folded into it, is blue`); } }
  }
  if (at.is === 'part') {
    const own = marks.filter((m) => inside(m.n, at.n)); if (!own.length) { add('bare'); if (o.outlines.length) say(`${o.outlines.length} dashed outlines, though the part has no dot`); } else {
      add('outline'); if (o.outlines.length !== 1) say(`${o.outlines.length} dashed outlines, not one round its own dots`); else { const [r] = o.outlines; const xs = own.map((m) => m.x); const [a, b] = [Math.min(...xs), Math.max(...xs)]; if (r.x > a || r.r < b) say(`the outline runs from ${r.x.toFixed(0)} to ${r.r.toFixed(0)} px, and its dots from ${a.toFixed(0)} to ${b.toFixed(0)}`); if (a - r.x > 29 || r.r - b > 29) say(`the outline reaches ${Math.max(a - r.x, r.r - b).toFixed(0)} px past its own dots`); if (own.some((m) => m.y < r.y || m.y > r.b)) say('the outline leaves out one of its dots\' lanes'); if (r.r < view.x + 4 || r.x > view.r - 4) say('the outline is out of the map\'s sight'); }
    }
  }
  if (at.is === 'phase') { add('phase'); const other = marks.filter((m) => m.n.split('.')[0] !== at.n); if (!marks.length) say('no map of the phase'); else if (other.length) say(`the map holds ${other.length} dots of another phase`); }
  if (at.is === 'now') { add('now'); if (o.outlines.length > 1) say(`${o.outlines.length} dashed outlines`); }
  return e;
}
export const few = (l, n = 14) => { const u = [...new Set(l)]; return u.length > n ? [...u.slice(0, n), `and ${u.length - n} more`] : u; };
