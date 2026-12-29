// S-027 AC2: the row being read stays at the pointer through every drawing while the list is reading and as the rest
// joins; and what the page says while it can't finish checking, of a step with no words, and of a count still growing.
// The Builder's own tests, over the fake document (every row 40 px high, no browser's own scroll anchoring). Every
// record here is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pageModel, pageNode, drawnRows } from '../../src/lib/tl-page.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { centreY } from '../../src/lib/tl-map.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';
import { commit, liveDesk, projectOf } from './live-desk-fixture.mjs';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const NOW = '2026-12-10T18:00:00Z';
const iso = (k) => new Date(Date.parse('2026-12-01T12:00:00Z') + k * 60_000).toISOString().replace('.000Z', 'Z');
const sha = (k) => String(k).padStart(40, '0');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${sha(k)}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: iso(k), recorded_at: iso(k),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const levelsOf = (events, files) => { const levels = []; numberEvents(events, () => files, () => [], levels); return levels; };
const all = (node, pred, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const key = (node, k) => all(node, (x) => x.attrs['data-k'] === k)[0];
const MANY = Array.from({ length: 300 }, (_, k) => ev(k + 1));
const wait = (name, over = {}) => ({ id: `question:${name}`, project: REPO, kind: 'question', name: 'Question', title: `Which ${name}?`, due_at: NOW, holds_up: NR, event: null, ...over });
const PAGE = addressOf(place('project', { project: REPO }));
const at = (id) => addressOf(place('project', { project: REPO, event: id }));
const worldOf = (events, { waiting = [], reading = false, files = {} } = {}) => ({ projects: [REPO],
  pages: { [REPO]: { events, levels: levelsOf(events, files), files, sessions: [], runsActive: [], ...(reading ? { unread: { records: true } } : {}) } },
  home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting, feed: null } });

/** The page over the fake document: `open` draws an address as sandbox.js does; `row` is the row at the pointer and how far its top stands from it. */
async function live(run) {
  const dom = installDom('#/t/');
  dom.document.documentElement.scrollHeight = 1e6;
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?read=${Date.now()}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const q = (s) => dom.document.querySelector(s);
    let was = null;
    const open = (address, world) => {
      dom.location.hash = address;
      const { node } = tl.view(address, world);
      const old = q('section.tl');
      if (old) {
        // as sandbox.js's morph does: a part drawn the same under the same name (`data-sig`) keeps its element on the screen
        for (const part of node.querySelectorAll('[data-sig]')) { const kept = part._from && old.querySelector(`[data-sig="${part.getAttribute('data-sig')}"]`); if (kept) part.replaceWith(kept); }
        old.replaceWith(node);
      } else dom.document.body.append(node);
      if (was && was !== address) tl.leftPlace(was);
      was = address;
      tl.restorePlace(address);
    };
    const name = (el) => el.getAttribute('data-event') || el.getAttribute('data-row');
    const row = () => {
      const y = centreY(dom.window, dom.document);
      const el = [...dom.document.querySelectorAll('.tl-list [data-row]')].find((x) => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      return el ? { row: name(el), off: Math.round(el.getBoundingClientRect().top - y) } : null;
    };
    const ids = () => [...dom.document.querySelectorAll('.tl-list [data-event]')].map(name);
    const scroll = (by) => { dom.document.dispatch('touchmove', { target: dom.document.body }); dom.window.scrollY += by; dom.window.dispatch('scroll'); };
    /** A scroll that leaves the pointer on an event's own row. */
    const to = (id) => {
      scroll(0);
      const r = q(`.tl-list [data-event="${id}"]`).getBoundingClientRect();
      scroll(Math.round(r.top + 13 - centreY(dom.window, dom.document)));
      assert.equal(row().row, id);
    };
    await run({ dom, q, open, row, ids, to, scroll, tl });
  } finally {
    dom.restore();
  }
}

test('AC2: scrolled while the list is reading, the row at the pointer stays there as waiting cards and any number of newer rows join, and no row shown is dropped', async () => {
  for (const newer of [0, 3, 30, 90]) {
    for (const back of [16, 3]) { // near the top of the 20 rows, and near their end
      await live(async ({ open, row, ids, to }) => {
        open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
        to(MANY[200 - back].id);
        const was = row();
        const had = ids();
        open(PAGE, worldOf(MANY.slice(0, 200), { reading: true, waiting: [wait('a'), wait('b')] }));
        assert.deepEqual(row(), was, `${newer} newer, ${back} back: the waiting cards came above it`);
        open(PAGE, worldOf(MANY.slice(0, 200 + newer), { waiting: [wait('a'), wait('b'), wait('c')] }));
        assert.deepEqual(row(), was, `${newer} newer, ${back} back: the rest joined`);
        assert.deepEqual(ids().slice(0, had.length), had, 'every row shown is still there');
        assert.equal(ids().length, had.length + newer, 'and the newer ones under them, with none left out between');
      });
    }
  }
});

test('AC2: a list drawn around an older event keeps its rows too, and does not run on to the newest', async () => {
  await live(async ({ open, row, ids, to }) => {
    const p = at(MANY[60].id);
    open(p, worldOf(MANY.slice(0, 200), { reading: true }));
    to(MANY[63].id);
    const [was, had] = [row(), ids()];
    open(p, worldOf(MANY));
    assert.deepEqual([row(), ids()], [was, had]);
  });
});

test('AC2: the fold the row is in stays open though the newer rows are in another', async () => {
  const early = MANY.slice(0, 15).map((e) => ({ ...e, milestones: ['M1'] }));
  const late = MANY.slice(15, 45).map((e) => ({ ...e, milestones: ['M2'] }));
  await live(async ({ q, open, row, to }) => {
    open(PAGE, worldOf(early, { reading: true, files: PLAN }));
    to(early[4].id);
    const was = row();
    open(PAGE, worldOf([...early, ...late], { files: PLAN }));
    assert.deepEqual(row(), was);
    assert.ok(q(`.tl-list [data-event="${early[4].id}"]`).closest('details').open);
  });
});

test('AC2: a row the whole list no longer holds gives its place to its nearest in time; at Now, Now stays', async () => {
  await live(async ({ open, row, to }) => {
    open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
    to(MANY[190].id);
    const { off } = row();
    open(PAGE, worldOf(MANY.slice(0, 230).filter((e) => e !== MANY[190])));
    assert.ok([MANY[189].id, MANY[191].id].includes(row().row), row().row);
    assert.equal(row().off, off);
  });
  await live(async ({ open, row, scroll }) => {
    open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
    scroll(7);
    const was = row();
    assert.equal(was.row, 'now');
    open(PAGE, worldOf(MANY));
    assert.deepEqual(row(), was);
  });
});

// the list gone for one drawing: main rewritten, or a ready-made set withdrawn
const gone = () => { const w = worldOf(MANY); Object.assign(w.pages[REPO], { events: null, levels: null, unread: { main: true, plan: true, records: true, branches: true, events: true } }); return w; };
test('AC2: where a drawing has no list, the row being read is back at the pointer with the list; not once the owner has moved', async () => {
  for (const address of [PAGE, at(MANY[60].id)]) {
    for (const moved of [false, 'touchmove', 'scroll']) {
      await live(async ({ dom, open, row, ids, to, tl }) => {
        open(address, worldOf(MANY));
        to(MANY[address === PAGE ? 290 : 63].id);
        const [was, had] = [row(), ids()];
        open(address, gone());
        assert.equal(row(), null, 'the setting: no list is drawn');
        dom.window.scrollY = 40; // the page is short, and the browser stops at its end
        open(address, gone());
        if (moved === 'touchmove') { dom.document.dispatch('touchmove', { target: dom.document.body }); dom.window.scrollY = 30; }
        if (moved === 'scroll') { dom.window.dispatch('scroll'); dom.window.scrollY = 30; dom.window.dispatch('scroll'); }
        tl.keepPlace(address, dom.window.scrollY);
        open(address, worldOf([...MANY, ev(301)]));
        if (!moved) {
          assert.deepEqual(row(), was, `${address}: back where it was`);
          assert.ok(had.every((id) => ids().includes(id)), 'with every row shown around it');
        } else assert.notDeepEqual(row(), was, `${address}, ${moved}: the page is the owner's`);
      });
    }
  }
});

test('AC10: on the way back to a place kept, on a page still too short for it, the owner\'s own move ends the desk\'s', async () => {
  for (const how of ['touchmove', 'wheel', 'pointerdown', 'scroll', null]) {
    await live(async ({ dom, open, tl }) => {
      const set = (y) => { dom.window.scrollY = y; };
      const { scrollTo } = dom.window;
      let end = 900;
      dom.window.scrollTo = (x, y) => set(Math.min(end, y));
      try {
        open('#/t/', worldOf(MANY));
        set(800);
        tl.keepPlace('#/t/', 800);
        open(PAGE, worldOf(MANY));
        end = 100;
        set(0);
        open('#/t/', worldOf(MANY));
        assert.equal(dom.window.scrollY, 100, 'as far as the page goes');
        dom.window.dispatch('scroll');
        if (how && how !== 'scroll') dom.document.dispatch(how, { target: dom.document.body });
        if (how) { set(60); dom.window.dispatch('scroll'); }
        end = 900;
        open('#/t/', worldOf(MANY));
        assert.equal(dom.window.scrollY, how ? 60 : 800, `${how}`);
      } finally {
        dom.window.scrollTo = scrollTo;
      }
    });
  }
});

test('AC2: the desk\'s own move to hold the row is not the owner\'s scroll: it loads no earlier page', async () => {
  await live(async ({ dom, open, ids, to }) => {
    open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
    to(MANY[185].id);
    const before = ids().length;
    open(PAGE, worldOf(MANY.slice(0, 200), { reading: true, waiting: [wait('a')] }));
    open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
    dom.window.dispatch('scroll');
    assert.equal(ids().length, before);
  });
});

test('AC2: while the owner\'s scroll still runs, a drawing sets no scroll of its own: the page is shifted, and the shift ends with their scroll', async () => {
  const frames = [];
  const had = Object.getOwnPropertyDescriptor(globalThis, 'requestAnimationFrame');
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  const frame = () => { for (const f of frames.splice(0)) f(0); };
  try {
    await live(async ({ dom, q, open, to, scroll }) => {
      const page = () => { const el = q('[data-k="tl-page"]'); el.style ||= {}; return el; };
      open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
      for (let i = 0; i < 5; i += 1) frame(); // the landing's own
      to(MANY[190].id);
      frame();
      scroll(-3);
      const y = dom.window.scrollY;
      const real = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(page()), 'style');
      Object.defineProperty(Object.getPrototypeOf(page()), 'style', { configurable: true, get() { this._style ||= {}; return this._style; }, set(v) { this._style = v; } });
      try {
        open(PAGE, worldOf(MANY.slice(0, 200), { waiting: [wait('a')] }));
        assert.equal(dom.window.scrollY, y, 'no scroll while theirs runs');
        assert.match(page().style.marginTop, /^-\d+px$/);
        for (let i = 0; i < 12; i += 1) frame();
        assert.equal(page().style.marginTop, '', 'at rest the shift is over');
      } finally {
        if (real) Object.defineProperty(Object.getPrototypeOf(page()), 'style', real); else delete Object.getPrototypeOf(page()).style;
      }
    });
  } finally {
    if (had) Object.defineProperty(globalThis, 'requestAnimationFrame', had); else delete globalThis.requestAnimationFrame;
  }
});

test('AC2: a height that changes under a running scroll never pushes the page back by that scroll; the row is still held through the change itself', async () => {
  const frames = [];
  const sized = [];
  const had = ['requestAnimationFrame', 'ResizeObserver'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  globalThis.ResizeObserver = class { constructor(cb) { sized.push(cb); } observe() {} disconnect() {} };
  const frame = () => { for (const f of frames.splice(0)) f(0); };
  try {
    await live(async ({ dom, q, open, to, scroll }) => {
      open(PAGE, worldOf(MANY.slice(0, 200), { reading: true }));
      for (let i = 0; i < 5; i += 1) frame(); // the landing's own
      to(MANY[185].id);
      const page = q('[data-k="tl-page"]');
      page.style = {};
      const shift = () => parseFloat(page.style.marginTop || '0');
      const height = (by) => { dom.document.documentElement.scrollHeight += by; for (const cb of sized) cb(); };
      scroll(3); // theirs has begun, and is told
      height(20);
      assert.equal(shift(), 0, 'nothing moved the row: nothing to hold');
      for (let i = 0; i < 20; i += 1) {
        dom.window.scrollY += 3; // a step of it the page has not been told of as the height changes
        height(i ? 3 : 20);
        assert.equal(shift(), 0, `step ${i + 1} is theirs, and stays`);
        dom.window.dispatch('scroll');
        frame();
      }
      const mark = q(`[data-event="${MANY[185].id}"]`);
      const stood = mark.getBoundingClientRect().top;
      q('.tl-list [data-row]').remove(); // a row above goes, with no step untold
      const by = stood - mark.getBoundingClientRect().top;
      assert.ok(by > 0);
      height(-by);
      assert.equal(shift(), by, 'the row being read is held where it stood');
      // theirs has stopped; the first step of the next, not told yet as a height changes, stays too (S-049 J2)
      for (let i = 0; i < 12; i += 1) frame();
      assert.equal(shift(), 0, 'the setting: the page is at rest');
      dom.window.dispatch('scroll');
      for (let i = 0; i < 12; i += 1) frame();
      dom.window.scrollY -= 10;
      const at = dom.window.scrollY;
      height(20);
      assert.deepEqual([dom.window.scrollY, shift()], [at, 0], 'the first step after a rest is theirs, and stays');
    });
  } finally {
    for (const [k, d] of had) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k];
  }
});

test('AC2: on a device that never held the project, a commit that lands while the owner reads leaves the list drawn and the row where it was', async () => {
  const NAME = 'Service-Desk';
  const names = Array.from({ length: 60 }, (_, k) => `c${k}`);
  const when = (k) => new Date(Date.parse('2026-12-08T00:00:00Z') + k * 3_600_000).toISOString();
  const repo = { commits: names.map((x, k) => commit(x, k ? [names[k - 1]] : [], { message: `Work ${k}\n\nAgent-Session: session_X`, at: when(k) })).reverse(), files: {}, fails: null };
  const d = liveDesk({ [NAME]: repo });
  const ADDRESS = addressOf(place('project', { project: projectOf(NAME).repo }));
  try {
    await d.open(NAME, 5);
    await live(async ({ q, open, row, ids, to }) => {
      open(ADDRESS, d.world());
      assert.equal(d.desk.pageReads(NAME).keptAt, null, 'the device held no read of it');
      assert.equal(d.desk.pageReads(NAME).done, true, 'the list is read whole');
      const before = ids();
      assert.ok(before.length >= 20, `${before.length} rows drawn`);
      to(before[Math.floor(before.length / 2)]);
      const at = row();

      // main moves; what the new commit brought is asked for and not had yet
      repo.commits = [commit('newer', ['c59'], { message: 'Newer work\n\nAgent-Session: session_X', at: '2026-12-10T18:05:00Z' }), ...repo.commits];
      repo.fails = (it) => it.k === 'compare';
      await d.minutes(1); // less than the three failures that make it "Can't read since"
      const reads = d.desk.pageReads(NAME);
      assert.equal(reads.done, false, 'the desk is checking');
      open(ADDRESS, d.world());
      assert.ok(q('.tl-pp.reading'), 'the page says so, its list greyed');
      assert.deepEqual(before.filter((x) => !ids().includes(x)), [], 'every row stays drawn while the desk checks');
      assert.deepEqual(row(), at, 'the row being read stays put');

      repo.fails = null;
      await d.minutes(4);
      open(ADDRESS, d.world());
      assert.equal(d.desk.pageReads(NAME).done, true);
      assert.ok(d.events(NAME).some((e) => /Newer work/.test(e.title)), 'the new commit is on the list');
      assert.deepEqual(row(), at, 'and still, once it has joined');
    });
  } finally {
    d.stop();
  }
});

test('AC10: an address typed, followed or set by a script lands as a tap does, the map\'s filter off and the row saying so; Back keeps the filter', async () => {
  const [a, line] = [MANY[290].id, '[data-k="tl-unfiltered"]'];
  await live(async ({ q, open, row }) => {
    const w = worldOf(MANY);
    open(PAGE, w);
    q('[data-map-cut="you"]').click();
    assert.ok(q('.tl-mc').classList.contains('filtering'));
    open(at(a), w);
    assert.equal(row().row, a);
    assert.ok(!q('.tl-mc').classList.contains('filtering'));
    assert.ok(q(`.tl-list [data-event="${a}"] ${line}`));
    q('[data-map-cut="you"]').click();
    open(at(a), w);
    assert.equal(q(line), null, 'a drawing of the page the owner is on takes no filter off');
    assert.ok(q('.tl-mc').classList.contains('filtering'));
  });
});

// ---------- the words ----------
const model = (over = {}) => pageModel({ now: NOW, project: REPO, events: MANY, levels: levelsOf(MANY, {}), files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });

test('AC2, AC3: where checking can\'t finish, with no stop record, pull requests or connection, Now has no spinner and does not say it goes on', () => {
  const spins = (m) => all(pageNode(m), (x) => x.attrs.class === 'spin' && x.tag === 'i').length;
  const reading = { unreadParts: { records: true } };
  const nowOf = (m) => textOf(key(pageNode(m), 'tl-now'));
  const on = model({ ...reading, asOf: { at: NOW, cant: false } });
  assert.match(nowOf(on), /Checking for anything newer…/);
  assert.ok(spins(on) > 0);
  for (const over of [{ ...reading, asOf: { at: NOW, cant: true } }, { asOf: { at: NOW, cant: true } }, { ...reading, asOf: { at: NOW, cant: false }, pullsFailed: NOW }, { ...reading, asOf: { at: NOW, cant: false }, net: 'offline' }]) {
    const m = model(over);
    assert.match(nowOf(m), /Can’t check for anything newer$/);
    assert.equal(key(pageNode(m), 'tl-now').children.filter((x) => x.attrs && x.attrs.class === 'spin').length, 0);
  }
  const none = model({ events: null, levels: [], net: 'offline' });
  assert.equal(textOf(key(pageNode(none), 'tl-list-checking')), 'Can’t check for anything newer');
  assert.ok(drawnRows(none).some((x) => x.title === 'Can’t check for anything newer'));
  assert.match(nowOf(model({ ...reading, asOf: { at: NOW, cant: false }, net: 'slow' })), /Checking for anything newer…/, 'a slow connection is still trying');
});

test('AC10: a deploy with no row says what is asked, never a commit\'s 40-character name; a step is named by its words where the record gives any, else by its kind', () => {
  const said = (over) => { const m = model(); m.noRow = wait('a', over); return textOf(key(pageNode(m), 'tl-no-row')); };
  const deploy = (title) => said({ id: 'deploy:9002/1', kind: 'deploy', name: 'Deploy', title: `${title}: waiting for your approval` });
  assert.equal(deploy(`deploy ${'7'.repeat(40)}`), 'A deploy waiting for your approval has no row on the timeline, so this is Now. deploy:9002/1');
  assert.equal(deploy('Release the list'), 'A deploy waiting for your approval, “Release the list”, has no row on the timeline, so this is Now. deploy:9002/1');
  assert.equal(said({ title: 'a' }), 'Question has no row on the timeline, so this is Now. question:a');
  assert.equal(said({}), 'Question, “Which a?”, has no row on the timeline, so this is Now. question:a');
});

test('AC6: home\'s project row says aloud that its count may grow while the project is still being read', () => {
  const label = (soFar) => {
    const m = homeModel({ now: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null, soFar }], waiting: [wait('a')], feed: null });
    return all({ children: [homeNode(m, [])].flat() }, (x) => x.attrs && x.attrs['data-k'] === `tl-project-${REPO}`)[0].attrs['aria-label'];
  };
  assert.match(label(true), /^Open Desk, 1 thing waits on you so far, may be more, last moved/);
  assert.match(label(false), /^Open Desk, 1 thing waits on you, last moved/);
});

test('AC6: a count and its plus sign neither break, shrink nor lose a line of larger text', () => {
  const css = fs.readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/^(\.tl-badge[^{]*)\{([^}]*)\}/gm)].map((m) => m[2]).join(';');
  for (const want of [/white-space: nowrap/, /flex: none/, /height: auto/]) assert.match(rules, want);
});

test('AC2: the map card has its full height from its first greyed drawing: the same map, and the row at its foot, which says what is being read in place of the line', () => {
  const planned = MANY.slice(0, 60).map((e, i) => ({ ...e, milestones: [i % 2 ? 'M1' : 'M2'] }));
  for (const [events, files] of [[MANY, {}], [planned, PLAN]]) for (const waiting of [[], [wait('a')]]) {
    const drawn = (over) => { const m = model({ events, levels: levelsOf(events, files), files, waiting, ...over }); return { node: pageNode(m), h: m.mm.base.h }; };
    const grey = drawn({ unreadParts: { records: true }, asOf: { at: NOW, cant: false } });
    const read = drawn({});
    const card = (d) => key(d.node, 'tl-map');
    const map = (d) => key(card(d), 'tl-branch-map');
    assert.ok(map(grey) && grey.h === read.h);
    assert.deepEqual(map(grey), map(read), 'the page greys it by colour alone (S-031 AC6)');
    const row = (d) => textOf(all(card(d), (x) => x.attrs.class === 'tl-mrow')[0]);
    assert.match(row(grey), /^As of .*, checking for anything newer/);
    assert.ok(!row(read).includes('As of') && row(read).length > 0);
  }
});
