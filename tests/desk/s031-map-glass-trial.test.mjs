// S-031's first step: the map glass trial's page (src/public/map-glass-trial.*), its made-up project, its count of late
// frames, and that nothing of the desk names it. The page and these tests go with S-031's build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEAST, PULLS, REPO, TOO_FEW, bothOf, lateOf, rateOf, sample, world } from '../../src/public/map-glass-trial.js';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../../src/public');
const read = (f) => readFileSync(join(PUBLIC, f), 'utf8');
/** Frames `gap` ms apart, the page moving at each one `moves` says yes to; `slow` names the frames that come late. */
const frames = (n, { gap = 16.7, moves = () => true, slow = () => false, late = 2 } = {}) => {
  const out = [{ t: 0, y: 0 }];
  for (let i = 1; i <= n; i += 1) { const was = out[i - 1]; out.push({ t: was.t + (slow(i) ? gap * late : gap), y: was.y + (moves(i) ? 9 : 0) }); }
  return out;
};

test('S-031 trial: a frame is late from 1.5 times the usual gap on, whatever the screen\'s own rate', () => {
  for (const gap of [8.3, 16.7, 33.3]) {
    const n = Math.round(10_000 / gap);
    assert.equal(lateOf(frames(n, { gap })).late, 0);
    const some = lateOf(frames(n, { gap, slow: (i) => i % 20 === 0 }));
    assert.ok(Math.abs(some.late - 5) < 0.3, String(some.late));
    assert.equal(lateOf(frames(n, { gap, slow: (i) => i % 20 === 0, late: 1.4 })).late, 0);
  }
});

test('S-031 trial: too short a scroll gives no figure; a page standing still is not counted', () => {
  assert.equal(TOO_FEW, 'Too few frames, scroll for longer');
  assert.equal(lateOf([]), null);
  assert.equal(lateOf(frames(LEAST - 1, { gap: 60 })), null);
  assert.equal(lateOf(frames(600, { moves: () => false })), null);
  assert.equal(lateOf(frames(600, { moves: (i) => i < 200 })), null, 'three seconds of ten');
  // still for the last three seconds, where every other frame is late: none of those counts
  const v = lateOf(frames(600, { moves: (i) => i <= 420, slow: (i) => i > 440 && i % 2 === 0 }));
  assert.equal(v.late, 0);
  assert.ok(v.frames >= 420 && v.frames < 440, String(v.frames));
});

test('S-031 trial: glass drawn at half the rate has no late frame of its own, so the rate is said, first of all where the two differ', () => {
  const [full, half] = [lateOf(frames(600)), lateOf(frames(300, { gap: 33.4 }))];
  const other = lateOf(frames(400, { slow: (i) => i % 2 === 0 })); // every other frame late
  assert.deepEqual([full.late, half.late, rateOf(full), rateOf(half), rateOf(other)], [0, 0, 60, 30, 30]);
  assert.deepEqual([bothOf({}), bothOf({ glass: full })], ['', '']);
  assert.equal(bothOf({ glass: half, solid: full }), 'Glass drew fewer frames: 30 a second, not 60. That counts for more than the late frames. Glass: 0.0 in 100 frames late, at 30 frames a second. Solid: 0.0 in 100 frames late, at 60 frames a second.');
  assert.match(bothOf({ glass: other, solid: full }), /^Glass drew fewer frames/);
  assert.match(bothOf({ glass: full, solid: half }), /^Solid drew fewer frames/);
  assert.equal(bothOf({ glass: { late: 2.34, usual: 17 }, solid: { late: 1, usual: 16.7 } }), 'Glass: 2.3 in 100 frames late, at 59 frames a second. Solid: 1.0 in 100 frames late, at 60 frames a second.');
});

test('S-031 trial: the project is made up, long, and has four branches or more at once', () => {
  const evs = sample();
  assert.ok(evs.length > 300);
  assert.equal(new Set(evs.map((e) => e.id)).size, evs.length);
  assert.ok(evs.every((e) => e.project === REPO && e.source.startsWith('https://github.com/example/')));
  assert.doesNotMatch(JSON.stringify(world()), /shump|service-desk|model-lab/i);
  const at = new Map();
  for (const e of evs) for (const l of e.links) { const t = Date.parse(e.occurred_at); const x = at.get(l) || [t, t]; at.set(l, [Math.min(x[0], t), Math.max(x[1], t)]); }
  assert.equal(at.size, PULLS);
  const most = Math.max(...[...at.values()].map(([t]) => [...at.values()].filter(([a, b]) => a <= t && t <= b).length));
  assert.ok(most >= 4 && most <= 6, String(most));
  assert.equal(world().home.waiting.length, 2, 'something waits, so the bar is on the page');
});

test('S-031 trial: nothing of the desk names it, and the page allows no code or style written into it', () => {
  for (const f of readdirSync(PUBLIC, { recursive: true, withFileTypes: true })) {
    if (f.isFile() && /\.(html|js|css|webmanifest)$/.test(f.name) && !f.name.startsWith('map-glass-trial.')) assert.doesNotMatch(readFileSync(join(f.parentPath, f.name), 'utf8'), /map-glass-trial/, f.name);
  }
  const html = read('map-glass-trial.html');
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)|\sstyle=|\son\w+=/);
  const view = /<meta name="viewport"[^>]*>/;
  assert.equal(html.match(view)[0], read('index.html').match(view)[0], 'the strip by the clock is the desk\'s own');
  assert.equal(html.match(/<li>/g).length, 5);
  for (const id of ['view', 'mt', 'steps', 'begin', 'told', 'answer', 'both', 'ask', 'help', 'again', 'close', 'kind', 'count']) assert.ok(html.includes(`id="${id}"`), id);
});
