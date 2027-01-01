// S-049 AC10: a phone that remembers a part unfolded. The rows round Now come first, and the part stands open with its steps
// counted; its rows come once the check is over, can't be made, or the owner has moved. Until then each drawing of the
// check was one of the whole list, and Service-Desk took 4 s longer to be all in.
// join-test: S-049/AC10
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { changeFolds, memoryStore } from '../../src/lib/tl-place.js';
import { pageModel } from '../../src/lib/tl-page.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const NR = 'not recorded';
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Design\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const ev = (k, over = {}) => {
  const at = new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1_800_000).toISOString().replace('.000Z', 'Z');
  return { id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
    outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: at, recorded_at: at, offset_known: true,
    piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept',
    waits_on_owner: false, follows: [], rolls_into: null, ...over };
};

const NEWEST = 40;
const steps = () => [...Array.from({ length: 30 }, (_, k) => ev(k + 1, { milestones: ['M1'] })), ...Array.from({ length: NEWEST }, (_, k) => ev(100 + k))];

/**
 * The page's own later turns (its timers and frames), held in `turns` until each is over: `quiet()` waits for the last of them,
 * however slow the machine, and `end()` stops what is left, so that no page draws in the next test's.
 */
const QUIET_MS = 120_000;
function turnsOf() {
  const real = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, requestAnimationFrame: globalThis.requestAnimationFrame };
  const turns = new Set();
  const later = (f, ms, ...a) => { const t = real.setTimeout(() => { try { f(...a); } finally { turns.delete(t); } }, ms); turns.add(t); return t; };
  Object.assign(globalThis, { setTimeout: later, clearTimeout: (t) => { turns.delete(t); real.clearTimeout(t); }, requestAnimationFrame: (f) => later(f, 0) });
  const end = () => { for (const t of turns) real.clearTimeout(t); turns.clear(); Object.assign(globalThis, real); };
  return {
    end,
    async quiet() {
      for (const until = Date.now() + QUIET_MS; ;) {
        await new Promise((k) => { real.setTimeout(k, 1); });
        if (!turns.size) return;
        if (Date.now() > until) { const n = turns.size; end(); assert.fail(`the page still has ${n} turns to come after ${QUIET_MS / 1000} s`); }
      }
    },
  };
}

/** The project's page opened on a phone that keeps M1 unfolded and holds nothing else, while the desk still reads the records. */
async function opened(pl = { project: REPO }) {
  const events = steps();
  const levels = [];
  numberEvents(events, () => PLAN, () => [], levels);
  const address = addressOf(place(pl.event ? 'event' : 'project', pl));
  const dom = installDom(address);
  const turns = turnsOf();
  const { createTimeline } = await import(`../../src/public/timeline.js?late=${Math.random()}`);
  const page = { events, levels, files: PLAN, sessions: [], runsActive: [], unread: { records: true } };
  const project = { project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null };
  const world = { projects: [REPO], pages: { [REPO]: page }, home: { now: NOW, openedAt: NOW, projects: [project], waiting: [], feed: null } };
  const store = memoryStore();
  changeFolds(store, REPO, (own) => { own.M1 = true; });
  const tl = createTimeline(store, { fresh: true });
  dom.document.body.append(tl.view(address, world).node);
  tl.restorePlace(address);
  const { document } = dom;
  const draw = async () => { document.querySelector('section.tl').replaceWith(tl.view(address, world).node); tl.restorePlace(address); await turns.quiet(); };
  const part = () => document.querySelector('.tl-list [data-part="M1"]');
  const own = () => part().querySelectorAll('[data-event]').length;
  await turns.quiet();
  return { dom, page, project, draw, part, own, restore() { turns.end(); dom.restore(); } };
}

test('AC10: while the page is checked, a part kept open stands open with its steps counted, and each drawing is of the rows round Now', async () => {
  const p = await opened();
  try {
    for (let i = 0; i < 3; i += 1) await p.draw();
    assert.ok(p.dom.document.querySelectorAll('.tl-list [data-event]').length > 0, 'the setting: no rows round Now');
    assert.equal(p.part().open, true);
    assert.match(p.part().textContent, /30 events/);
    assert.equal(p.own(), 0, 'its rows are drawn while the page is checked');
    p.page.unread = null;
    await p.draw();
    assert.ok(p.own() > 0, 'its rows never came once everything was in');
    assert.equal(p.part().open, true);
  } finally {
    p.restore();
  }
});

for (const [what, change] of [
  ['the check fails', (p) => { p.project.read = { ok: '2026-12-10T17:00:00Z', failed: NOW }; }],
  ['the desk can\'t show the project', (p) => { p.project.cantShow = true; p.project.read = { ok: NOW, failed: null }; }],
  ['the owner scrolls', (p) => { p.dom.document.dispatch('wheel', { target: p.dom.document.body, deltaY: -4 }); }],
  ['the owner taps', (p) => { p.dom.document.dispatch('pointerdown', { target: p.dom.document.body }); }],
]) {
  test(`AC10: ${what} while the page is checked: the rows of a part kept open come all the same`, async () => {
    const p = await opened();
    try {
      assert.equal(p.own(), 0, 'the setting: its rows are there already');
      change(p);
      await p.draw();
      assert.ok(p.own() > 0, 'its rows never came');
    } finally {
      p.restore();
    }
  });
}

test('AC10: what waits on the owner in a part kept open is counted while its row waits', () => {
  const events = steps();
  const levels = [];
  numberEvents(events, () => PLAN, () => [], levels);
  const waiting = [{ ...events[3], holds: 'the build' }];
  const model = (late) => pageModel({ project: REPO, now: NOW, tz: 'UTC', state: 'ok', events, levels, files: PLAN, sessions: [], runsActive: [], unreadParts: { records: true }, waiting, view: { folds: new Map([['M1', true]]), late: new Set(late) } });
  const [now, later] = [model([]), model(['M1'])];
  assert.equal(now.late, false);
  assert.equal(later.late, true, 'the setting: no row waits');
  assert.deepEqual(later.waiting.map((e) => e.id), [events[3].id]);
  assert.deepEqual(later.waiting, now.waiting);
});
