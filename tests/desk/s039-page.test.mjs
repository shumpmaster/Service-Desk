// An open page never claims to be current while main has moved, and keeps its blue wash (spec S-039): what of the desk's reads
// greys a page whose ready-made list was confirmed in this opening, and which row a new drawing marks. The real desk's reads
// over a made-up GitHub, with a ready-made list's word put on them, and a worker that answers when it is told to. MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';
import { commit, liveDesk, projectOf } from './live-desk-fixture.mjs';

const NAME = 'Service-Desk';
const REPO = projectOf(NAME).repo;
const LINES = 'sessions/chief-of-staff/session_later.jsonl';
const when = (k) => new Date(Date.parse('2026-12-08T00:00:00Z') + k * 3_600_000).toISOString();
const repo = () => ({ commits: Array.from({ length: 8 }, (_, k) => commit(`c${k}`, k ? [`c${k - 1}`] : [], { message: `Work ${k}\n\nAgent-Session: session_X`, at: when(k) })).reverse(), files: { 'docs/projects/P-001.md': '# P-001\n' } });

/** Service-Desk's page on a phone: `o` is what the test says of its reads (`reads` over the desk's, `snap` over its files and pull requests). */
async function phone(run) {
  const on = repo();
  const d = liveDesk({ [NAME]: on });
  const page = addressOf(place('project', { project: REPO }));
  const dom = installDom(page);
  dom.document.visibilityState = 'visible';
  const kept = globalThis.Worker;
  const jobs = [];
  let mine = null;
  globalThis.Worker = class { constructor() { mine = this; queueMicrotask(() => this.onmessage({ data: { ready: true } })); } postMessage(m) { jobs.push(m); } terminate() { mine = null; } };
  try {
    await d.open(NAME, 5);
    let deskWorld;
    const code = await import(`../../src/public/timeline.js?s039=${Math.random()}`);
    const { createTimeline } = code;
    ({ deskWorld } = code);
    const o = { reads: {}, snap: {} };
    const desk = new Proxy(d.desk, { get: (t, k) => (k === 'pageReads' ? (n) => ({ ...t.pageReads(n), ...o.reads }) : k === 'redraw' ? () => {} : t[k]) });
    const world = () => deskWorld([{ project: projectOf(NAME), model: d.desk.model(NAME), snap: { ...d.desk.snapshot(NAME), ...o.snap } }], desk, d.clock.now());
    /** The lists asked for are built. */
    const build = () => { for (const m of jobs.splice(0)) { const levels = []; const offMain = []; const r = readTimeline(m.input, { levels, offMain }); mine.onmessage({ data: { id: m.id, ok: true, events: r.events, sessions: r.sessions, levels, offMain } }); } };
    /** The desk opened again on this phone: it draws the list it kept, and has built none. */
    const reopen = async () => { ({ deskWorld } = await import(`../../src/public/timeline.js?s039=${Math.random()}`)); };
    const unread = () => { const u = world().pages[REPO].unread; assert.ok(u.plan === u.records && u.records === u.branches); return u.plan; };
    assert.equal(unread(), true, 'no list yet');
    build();
    assert.equal(unread(), false, 'read whole');
    await run({ reopen, on, minutes: (n) => d.minutes(n), o, unread, build, jobs, page, dom, world, desk: d.desk, tl: createTimeline(memoryStore(), { fresh: true }) });
    build(); // no job is left for the page to wait on
  } finally {
    if (kept === undefined) delete globalThis.Worker; else globalThis.Worker = kept;
    dom.restore();
  }
}
/** The desk's reads with one more commit of main in them. */
const newer = (desk) => { const pr = desk.pageReads(NAME); return { version: pr.version + 1, form: () => { const f = pr.form(); return { ...f, commits: [commit('c8', ['c7'], { message: 'Work 8', at: when(8) }), ...f.commits] }; } }; };
/** A session file main holds and this phone has not read; then the same file, read. */
const withFile = (desk, read) => { const s = desk.snapshot(NAME); const raw = JSON.stringify({ event: 'start', session: 'session_later' }); return { tree: new Map([...s.tree, [LINES, { sha: '9'.repeat(40) }]]), ...(read ? { records: new Map([...s.records, [LINES, { lines: [{ raw }] }]]) } : {}) }; };

test('S-039 AC1: a confirmed list is greyed while main is not read to its newest, and while the list is built again for what that read brought', async () => {
  await phone(async ({ o, unread, build, desk }) => {
    o.reads = { sure: true };
    assert.equal(unread(), false);
    o.reads = { sure: true, done: false };
    assert.equal(unread(), true, 'main moved, and what is newer is not in');
    o.reads = { sure: true, ...newer(desk) };
    assert.equal(unread(), true, 'read, and its list still to be built');
    assert.equal(unread(), true, 'still being built');
    build();
    assert.equal(unread(), false, 'its list is in');
  });
});

test('S-039 AC1: a pull request that moved greys a confirmed list, though main stands still', async () => {
  await phone(async ({ o, unread, build, desk }) => {
    const { pulls } = desk.snapshot(NAME);
    o.reads = { sure: true };
    o.snap = { pulls: { ...pulls, list: [...(pulls.list || []), { number: 41, title: 'Made up', state: 'OPEN', createdAt: when(3), head: 'build/x', headSha: '4'.repeat(40) }] } };
    assert.equal(unread(), true);
    build();
    assert.equal(unread(), false);
    o.snap = { pulls: { ...o.snap.pulls, unread: true } };
    assert.equal(unread(), true, 'none of them read');
  });
});

test('S-039 AC1, J1: a session file, and the list built again for it alone, greys no confirmed list; one not confirmed waits for it as before', async () => {
  for (const sure of [true, false]) {
    await phone(async ({ o, unread, build, jobs, desk }) => {
      o.reads = { sure };
      for (const read of [false, true]) {
        o.snap = withFile(desk, read);
        assert.deepEqual([unread(), unread(), jobs.length], [!sure, !sure, 1], `${read ? 'read' : 'not read yet'}, the list being built`);
        build();
        assert.equal(unread(), false);
      }
      // main moves while such a list is being built: greyed for main
      o.snap = withFile(desk, false);
      assert.equal(unread(), !sure);
      o.reads = { sure, ...newer(desk) };
      assert.equal(unread(), true);
    });
  }
});

test('S-039 AC1: one push greys a confirmed list once: the next read of the branches, which finds main at the commit already read, greys nothing', async () => {
  await phone(async ({ on, minutes, o, unread, build, jobs, desk }) => {
    const tip = (name, c) => ({ name, commit: c });
    const work = (x) => commit(x, ['c7'], { message: `Work on ${x}\n\nAgent-Session: session_X`, at: when(9) });
    const push = async (k) => { on.commits = [commit(`c${k}`, [`c${k - 1}`], { message: `Work ${k}\n\nAgent-Session: session_X`, at: when(k) }), ...on.commits]; await minutes(2); };
    /** The next read of the branches finds these: whether a drawing is greyed for it, and how many lists it has built. */
    const round = async (list) => { const { version } = desk.pageReads(NAME); on.branches = list; await minutes(6); assert.notEqual(desk.pageReads(NAME).version, version, 'the setting: the branches were read, and something in them moved'); const grey = unread(); const n = jobs.length; build(); assert.equal(unread(), false); return [grey, n]; };
    const other = tip('build/x', work('x1'));
    o.reads = { sure: true };
    await push(8);
    assert.equal(unread(), true, 'the push');
    build();
    assert.equal(unread(), false);
    assert.deepEqual(await round([tip('main', on.commits[0]), other]), [true, 1], 'a branch is new, beside main\'s own tip');
    await push(9);
    assert.equal(unread(), true, 'the next push');
    build();
    assert.deepEqual(await round([tip('main', on.commits[0]), other]), [false, 1], 'only main\'s own tip moved, to the commit read');
    assert.deepEqual(await round([tip('main', on.commits[0]), tip('build/x', work('x2'))]), [true, 1], 'another branch moved');
    await push(10);
    assert.equal(unread(), true, 'and a push after all that greys');
    build();
    // main's tip moves, and while that list is being built, something else does
    on.branches = [tip('main', on.commits[0]), tip('build/x', work('x2'))];
    await minutes(6);
    assert.equal(unread(), false);
    o.reads = { sure: true, done: false };
    assert.equal(unread(), true, 'main moves past the commit read');
    o.reads = { sure: true };
    const { pulls } = desk.snapshot(NAME);
    o.snap = { pulls: { ...pulls, list: [{ number: 42, title: 'Made up', state: 'OPEN', createdAt: when(3), head: 'build/y', headSha: '5'.repeat(40) }] } };
    assert.equal(unread(), true, 'a pull request moves');
  });
});

test('S-039 AC1: a list kept from an earlier opening, confirmed and not built again: the read of the branches that finds main\'s own tip moved greys nothing, and another branch does', async () => {
  for (const other of [false, true]) {
    await phone(async ({ on, minutes, reopen, o, unread, build, jobs, desk }) => {
      await reopen();
      o.reads = { sure: true };
      assert.deepEqual([unread(), jobs.length], [false, 0], 'the setting: the kept list is drawn, and none is built');
      const { version } = desk.pageReads(NAME);
      const later = commit('c8', ['c7'], { message: 'Work 8', at: when(8) });
      on.branches = [{ name: 'main', commit: later }, ...(other ? [{ name: 'build/x', commit: later }] : [])];
      await minutes(6);
      assert.notEqual(desk.pageReads(NAME).version, version, 'the setting: the branches were read again');
      assert.deepEqual([unread(), jobs.length], [other, 1]);
      build();
      assert.equal(unread(), false);
    });
  }
});

test('S-039 AC2: a drawing marks the row that is marked on the screen and no other; a step its address names only as the page lands on it', async () => {
  await phone(async ({ page, dom, world, tl }) => {
    const { document: doc } = dom;
    const ids = world().pages[REPO].events.map((e) => e.id);
    const marks = (el) => [...el.querySelectorAll('.is-centre')].map((x) => x.getAttribute('data-event') || x.getAttribute('data-ahk') || x.getAttribute('data-row'));
    const draw = (at) => { dom.location.hash = at; const { node } = tl.view(at, world()); const was = marks(node); const old = doc.querySelector('section.tl'); if (old) old.replaceWith(node); else doc.body.append(node); tl.restorePlace(at); return was; };
    const mark = (q) => { for (const x of doc.querySelectorAll('.is-centre')) x.classList.remove('is-centre'); const el = q && doc.querySelector(q); if (q) { assert.ok(el, q); el.classList.add('is-centre'); } };
    const event = (id) => `.tl-list [data-event="${id}"]`;
    draw(page);
    for (const [q, k] of [[event(ids[2]), ids[2]], ['.tl-list [data-row="now"]', 'now'], ['.tl-list [data-ahk]', null]]) {
      mark(q);
      const [was] = marks(doc);
      if (k) assert.equal(was, k);
      assert.deepEqual([draw(page), draw(page)], [[was], [was]], q);
    }
    // opened at a step's own address, then scrolled away from it
    const at = addressOf(place('project', { project: REPO, event: ids[4] }));
    assert.deepEqual(draw(at), [ids[4]], 'the page lands on it');
    doc.dispatch('touchmove', { target: doc.body });
    dom.window.scrollY += 40;
    dom.window.dispatch('scroll');
    mark(event(ids[1]));
    assert.deepEqual([draw(at), draw(at)], [[ids[1]], [ids[1]]]);
    mark(null);
    assert.deepEqual(draw(at), [], 'no row was at the pointer');
  });
});
