// S-049, the ring: what the map works out without a browser. The ring on the screen is tests/acceptance/S-049's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeInTime, placeLabels } from '../../src/lib/tl-map.js';
import { readOnMap } from '../../src/lib/tl-page.js';

const map = (phaseNumber, ...at) => ({ phaseNumber, stations: at.map(([t, x]) => ({ t, x })) });

test('S-049 AC1: a step with no dot stands half-way between the dots before and after it, on the map of the phase shown', () => {
  const own = map(3, [10, 26], [20, 56], [20, 86], [30, 146]);
  own.all = [own, map(1, [1, 26]), map(4)];
  assert.equal(placeInTime(own, null, 25), 116, 'across a break, half-way too');
  assert.equal(placeInTime(own, null, 20), 116, 'after the steps of its own moment');
  assert.deepEqual([placeInTime(own, null, 5), placeInTime(own, null, 99)], [11, 161], 'past the ends, half a dot\'s room');
  assert.equal(placeInTime(own, 1, 25), 41, 'the phase at the pointer');
  assert.deepEqual([placeInTime(own, null, null), placeInTime(own, 4, 25)], [null, null], 'no time, or no dots: no place');
});

test('S-049 AC1: the steps folded into the one read, by number; one of them read itself has none, and its own time', () => {
  const rolled = { id: 'b', number: '3.1.2', occurred_at: new Date(25).toISOString() };
  const m = { mm: { base: map(3, [10, 26], [20, 56], [30, 86]) }, lpRows: [{ row: { event: { id: 'a' }, time: 15, rolled: [rolled] } }] };
  assert.deepEqual(readOnMap(m, 'a', null), { folded: ['3.1.2'], x: 41 });
  assert.deepEqual(readOnMap(m, 'b', null), { folded: [], x: 71 });
  assert.equal(readOnMap(m, 'c', null), null);
  assert.equal(readOnMap({ ...m, mm: null }, 'a', null), null, 'no map');
});

test('S-049 AC1: a name gives way to the ring: past it, before it or cut, never on it; one the ring doesn\'t reach stays', () => {
  const view = { left: 0, right: 360 };
  const lane = { x0: 100, x1: 340, w: 90, y: 67 }; // on a line at 80
  const span = (p, t) => (typeof p === 'object' ? [p.x, p.x + p.w] : [p, p + t.w]);
  const at = (x, y = 80, t = lane) => span(placeLabels([t], { ...view, marks: [{ x, y, r: 19 }] })[0], t);
  assert.deepEqual(at(100), [117, 207], 'past the ring at its lane\'s start, whole');
  assert.deepEqual(at(230), [100, 190], 'not reached');
  assert.deepEqual(at(80, 40), [100, 190], 'on another line');
  for (let x = 90; x < 260; x += 1) { const [a, b] = at(x); assert.ok(a >= x + 16 || b <= x - 16, `the ring at ${x}: the name from ${a} to ${b}`); assert.ok(b - a >= 40, `the ring at ${x}: cut to ${b - a}`); }
  const short = { x0: 100, x1: 130, w: 90, y: 67 };
  assert.deepEqual(at(100, 80, short), [117, 207], 'a short lane\'s name keeps its width past the ring');
});
