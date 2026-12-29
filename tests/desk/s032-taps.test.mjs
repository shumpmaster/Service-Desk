// S-032: a fold the owner taps is the owner's, whatever drawing comes before the browser's word of it. The browser says
// "toggle" a moment after the tap. A drawing in between that puts another fold in that one's place loses the word with it,
// and a milestone then stood open with nothing in it (seen on the real page, 2 of 10 runs of s032-land.test.mjs). Two
// kinds of drawing come: the desk's, after a read, patched onto the page (sandbox.js); and the page's own, after a tap.
// join-test: S-032/J2
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { VIEW_KEY } from '../../src/public/timeline.js';
import { memoryStore, keptFolds } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const NOW = '2026-12-10T18:00:00Z';
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Build\n- Build it (M2) · done when it is · phase: Build · sprints: PR #10, PR #11\n- Ship it (M3) · done when it ships · phase: Build\n\n## 4. Next\n' };
const pull = (n) => `https://github.com/${REPO}/pull/${n}`;
const ev = (k, over = {}) => {
  const at = new Date(Date.parse('2026-12-01T12:00:00Z') + k * 600_000).toISOString().replace('.000Z', 'Z');
  return { id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
    outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at, recorded_at: at, offset_known: true,
    piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
    waits_on_owner: false, follows: [], rolls_into: null, ...over };
};
// M1, long ago; two sprints of M2; then M3, whose newest step's fold the page opens itself. Each is older than the newest page but the last
const EVENTS = [...Array.from({ length: 30 }, (_, k) => ev(k + 1, { milestones: ['M1'] })), ...[10, 11].flatMap((n, i) => Array.from({ length: 30 }, (_, k) => ev(100 + 100 * i + k, { milestones: ['M2'], links: [pull(n)] }))),
  ...Array.from({ length: 80 }, (_, k) => ev(400 + k, { milestones: ['M3'] }))];
const SPRINTS = [10, 11].map((n) => ({ code: `PR #${n}`, milestone: 'M2', pull: String(n), holds: (e) => e.links.includes(pull(n)) }));
const [M1, M2, M3] = ['3.1', '3.2', '3.3'];
const worldOf = (n = 0) => {
  const events = [...EVENTS, ...Array.from({ length: n }, (_, k) => ev(600 + k, { milestones: ['M3'] }))];
  const levels = [];
  numberEvents(events, () => PLAN, () => SPRINTS, levels);
  return { projects: [REPO], pages: { [REPO]: { events, levels, files: PLAN, sessions: [], runsActive: [] } },
    home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
};
const PAGE = addressOf(place('project', { project: REPO }));
const stepOf = (e) => addressOf(place('project', { project: REPO, event: e.id }));

/** sandbox.js's own patching, taken from its source as written (as s020-rows-2.test.mjs does). */
const morph = (() => {
  const src = readFileSync(new URL('../../src/public/sandbox.js', import.meta.url), 'utf8');
  const [on, from, to] = ['function on(el, type, fn) {', 'const tagOf = (n) =>', '/** Every element under `root`'].map((x) => src.indexOf(x));
  assert.ok(on > 0 && from > 0 && to > from, 'the patching is where sandbox.js keeps it');
  // eslint-disable-next-line no-new-func
  return new Function(`${src.slice(on, src.indexOf('\n}\n', on) + 3)}\n${src.slice(from, to)}\nreturn morphChildren;`)();
})();

async function live(run, hash = PAGE) {
  const dom = installDom(hash);
  dom.document.documentElement.scrollHeight = 1e6;
  // what a shut fold holds takes no height in a browser, and is not the row being read
  const proto = Object.getPrototypeOf(dom.document.body);
  const box = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function rect() {
    for (let x = this.parentNode, from = this; x && x.nodeType === 1; from = x, x = x.parentNode) if (x.hasAttribute('data-fold') && !x.open && !from.classList.contains('hd')) return { top: 0, bottom: 0, height: 0, left: 0, right: 0, width: 0 };
    return box.call(this);
  };
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?taps=${Date.now()}${Math.random()}`);
    const store = memoryStore();
    const tl = createTimeline(store, { fresh: true });
    let n = 0;
    let was = null;
    /** The desk's drawing, as each read brings one: patched onto the page. */
    const draw = (address = dom.location.hash, world = worldOf(n += 1)) => {
      dom.location.hash = address;
      const next = dom.document.createElement('main');
      next.append(tl.view(address, world).node);
      const main = dom.document.querySelector('main');
      if (main) morph(main, next); else dom.document.body.append(next);
      if (was && was !== address) tl.leftPlace(was);
      was = address;
      tl.restorePlace(address);
    };
    /** The page's own drawing: the word of another fold's tap brings it. */
    const own = (other) => { const s = dom.document.querySelector('section.tl'); tap(other)(); assert.ok(dom.document.querySelector('section.tl') !== s, 'the setting: the page drew itself again'); };
    const fold = (num) => dom.document.querySelector(`.tl-list details[data-row="${num}"]`);
    /** A tap: the fold opens or shuts at once; `word()` is the browser telling of it, which only a fold still on the page can do. */
    const tap = (num) => { const d = fold(num); d.open = !d.open; return () => { for (let x = d; x !== dom.document.body; x = x.parentNode) if (!x) return; dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); }; };
    const rows = (num) => fold(num).querySelectorAll('[data-event]').length;
    // the owner's own folds, kept by each part's id (S-049 AC7), and those closed on a step's address alone, by number
    const says = () => { const own = Object.entries(keptFolds(store)[REPO] || {}); const v = (store.getJSON(VIEW_KEY, null) || { pages: {} }).pages[REPO] || { shut: [] }; const of = (on) => own.filter(([, x]) => x === on).map(([k]) => k).sort(); return { open: of(true), closed: of(false), shut: [...v.shut].sort() }; };
    const chip = () => { const c = dom.document.querySelector('.tl-mchip'); return c ? c.textContent.split(' ')[0] : null; };
    draw();
    await run({ dom, draw, own, fold, tap, rows, says, chip });
  } finally {
    proto.getBoundingClientRect = box;
    dom.restore();
  }
}

test('J2: a milestone, and a sprint in it, opened just before a drawing, the desk\'s or the page\'s own: each has its rows, then and in the drawings after, and the map takes the milestone', async () => {
  for (const mine of [false, true]) {
    await live(async ({ draw, own, fold, tap, rows, chip }) => {
      assert.ok(!fold(M1).open && !fold(M2).open && fold(M3).open, 'the setting: the page opens the newest step\'s fold alone');
      const word = tap(M1);
      if (mine) own(M3); else draw();
      word();
      assert.ok(fold(M1).open && rows(M1) > 3, `open with ${rows(M1)} rows`);
      assert.equal(chip(), M1, 'the milestone opened is the one the map marks');
      draw(); draw();
      assert.ok(fold(M1).open && rows(M1) > 3, 'and later');
      tap(M2)();
      const sprint = `${M2}.1`;
      assert.ok(fold(sprint) && !fold(sprint).open, 'the setting: a sprint, folded');
      const word2 = tap(sprint);
      if (mine) own(M1); else draw();
      word2();
      draw();
      assert.ok(fold(sprint).open && rows(sprint) > 3, `the sprint open with ${rows(sprint)} rows`);
    });
  }
});

test('J2: a fold closed just before a drawing, the desk\'s or the page\'s own, stays closed: one the owner opened, a sprint, one the page opened itself, and one a step\'s address opened', async () => {
  for (const mine of [false, true]) {
    const closes = ({ draw, own, fold, tap }) => (num, other) => {
      assert.ok(fold(num).open, `the setting: ${num} is open`);
      const word = tap(num);
      if (mine) own(other); else draw();
      word();
      draw();
      assert.equal(fold(num).open, false, `${num} stays closed`);
    };
    await live(async (x) => {
      const sprint = `${M2}.1`;
      x.tap(M2)();
      x.tap(sprint)();
      const close = closes(x);
      close(sprint, M1);
      close(M2, M1);
      const says = () => { const v = x.says(); return { ...v, closed: v.closed.filter((k) => k !== 'M1') }; }; // M1 is the other one tapped
      assert.deepEqual(says(), { open: [], closed: ['M2', 'PR #10'], shut: [] });
      close(M3, M1);
      assert.deepEqual(says().closed, ['M2', 'M3', 'PR #10'], 'the page\'s own is kept closed');
    });
    await live(async (x) => {
      x.draw(stepOf(EVENTS[10]));
      closes(x)(M1, M2);
      assert.deepEqual(x.says().shut, [M1], 'closed on that address');
    });
  }
});

test('J2: two folds tapped at once: the first one\'s own drawing loses neither', async () => {
  await live(async ({ draw, fold, tap, rows }) => {
    const words = [tap(M2), tap(M1)];
    for (const w of words) w();
    draw();
    for (const m of [M1, M2]) assert.ok(fold(m).open, `${m} is shut`);
    assert.ok(rows(M1) > 3, `${M1} open with ${rows(M1)} rows`);
  });
});

test('J2: what the page opens itself is never taken as the owner\'s tap: the newest step\'s fold, an address\'s, a Show on timeline\'s, each drawn again and again', async () => {
  const old = EVENTS[10];
  const none = { open: [], closed: [], shut: [] };
  await live(async ({ dom, draw, fold, says }) => {
    // the browser says "toggle" of each fold drawn open too
    const all = () => { for (const d of dom.document.querySelectorAll('.tl-list details[data-fold]')) if (d.open) { dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); } };
    draw(); all(); draw();
    assert.ok(fold(M3).open);
    assert.deepEqual(says(), none, 'the newest step\'s fold');
    // an address that leads into a milestone (a landing), then the project's own page
    draw(stepOf(old)); all(); draw(); draw();
    assert.ok(fold(M1).open, 'the setting: its fold is open');
    assert.deepEqual(says(), none, 'the address\'s fold');
    draw(PAGE); draw();
    assert.ok(fold(M1).open, 'on the project\'s own page too, for this visit (S-049 AC7)');
    assert.deepEqual(says(), none, 'and still not the owner\'s own');
    // a finger on a step's Show on timeline
    const a = dom.document.createElement('a');
    a.setAttribute('href', stepOf(old));
    a.setAttribute('data-step', 'question:a');
    dom.document.body.append(a);
    a.click();
    dom.document.body.removeChild(a);
    draw(stepOf(old)); all(); draw(); draw();
    assert.ok(fold(M1).open);
    assert.deepEqual(says(), none, 'the jump\'s fold');
    draw(PAGE); draw();
    assert.ok(fold(M1).open);
    assert.deepEqual(says(), none);
  });
});

test('S-049 AC4, J2: a tap folds and opens at once, with no word from the browser: a milestone by its heading, a phase by its button; each is kept', async () => {
  await live(async ({ dom, draw, fold, rows, says }) => {
    const tap = (at) => dom.document.querySelector(at).click();
    tap(`.tl-list details[data-row="${M1}"] > summary`);
    assert.ok(fold(M1).open && rows(M1) > 3, `open with ${rows(M1)} rows`);
    tap(`.tl-list details[data-row="${M1}"] > summary`);
    assert.equal(fold(M1).open, false);
    const phase = () => dom.document.querySelector('[data-fold-phase="3"]');
    phase().click();
    assert.equal(phase().getAttribute('aria-expanded'), 'false');
    assert.equal(fold(M1), null, 'nothing of the phase is drawn');
    draw();
    assert.equal(phase().getAttribute('aria-expanded'), 'false', 'after a drawing of the desk\'s');
    assert.deepEqual(says(), { open: [], closed: ['M1', 'phase Build'], shut: [] });
    phase().click();
    assert.equal(fold(M1).open, false);
    assert.ok(fold(M3).open, 'as it was left');
  });
});
