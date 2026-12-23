// The worker that builds a page's list, gone silent (spec S-027 AC4: nothing holds the rest up for long). A phone short of
// memory may end a worker and tell the page nothing. The real desk over a made-up GitHub, a stand-in worker which the test
// makes answer or keep silent, and a clock moved by hand: nothing here waits. Every record is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';
import { commit, liveDesk, projectOf } from './live-desk-fixture.mjs';

const NAMES = ['Service-Desk', 'Personal-Org-Operating-Model'];
const page = (name) => addressOf(place('project', { project: projectOf(name).repo }));
const when = (k) => new Date(Date.parse('2026-12-08T00:00:00Z') + k * 3_600_000).toISOString();
const work = (x, k, parent) => commit(x, parent ? [parent] : [], { message: `Work ${k}\n\nAgent-Session: session_X`, at: when(k) });
const repoOf = (name) => ({ commits: Array.from({ length: 12 }, (_, k) => work(`${name}${k}`, k, k ? `${name}${k - 1}` : null)).reverse(), files: { 'docs/projects/P-001.md': '# P-001\n' } });

/** The pages of `open` read (Service-Desk's alone unless said), on a phone whose workers do as `says` tells ('silent' or 'answers', by the count of workers made before and of the jobs it was given). */
async function phone(says, run, open = NAMES.slice(0, 1)) {
  const repos = Object.fromEntries(open.map((x) => [x, repoOf(x)]));
  const d = liveDesk(repos);
  const dom = installDom(page(NAMES[0]));
  dom.document.visibilityState = 'visible';
  const kept = { Worker: globalThis.Worker, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, now: Date.now, error: console.error };
  let t = Date.parse('2026-12-10T18:00:00Z');
  const timers = new Map();
  let seq = 0;
  Date.now = () => t;
  // the watch on the worker is any timer of a second or more; the rest go by the real clock
  globalThis.setTimeout = (f, ms, ...a) => { if (!(ms >= 1000)) return kept.setTimeout(f, ms, ...a); seq += 1; timers.set(`w${seq}`, { f, at: t + ms }); return `w${seq}`; };
  globalThis.clearTimeout = (id) => { if (!timers.delete(id)) kept.clearTimeout(id); };
  const workers = [];
  globalThis.Worker = class {
    constructor() { this.n = workers.length; this.jobs = []; this.given = 0; this.ended = false; workers.push(this); }
    postMessage(m) { assert.equal(this.ended, false, 'nothing is given to a worker that was ended'); this.jobs.push(m); this.given += 1; if (says(this.n, this.given) === 'answers') queueMicrotask(() => this.answer()); }
    /** Its answer to a job it holds, the first of them unless said. */
    answer(k = 0) { const [m] = this.jobs.splice(k, 1); const levels = []; const offMain = []; const r = readTimeline(m.input, { levels, offMain }); this.onmessage({ data: { id: m.id, ok: true, events: r.events, sessions: r.sessions, levels, offMain } }); }
    terminate() { this.ended = true; }
  };
  try {
    for (const x of open) await d.open(x, 5);
    // a copy of the page's code for this phone alone: its worker is kept in it
    const { createTimeline, deskWorld } = await import(`../../src/public/timeline.js?worker=${seq}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const world = () => deskWorld(open.map((x) => ({ project: projectOf(x), model: d.desk.model(x), snap: d.desk.snapshot(x) })), d.desk, d.clock.now());
    const settle = () => new Promise((f) => { setImmediate(f); });
    /** The page drawn: whether it is grey or still has no list, its rows, and what it says it can't do. */
    const draw = async (name = NAMES[0]) => {
      await settle();
      const main = dom.document.createElement('main');
      main.append(tl.view(page(name), world()).node);
      return { rows: main.querySelectorAll('[data-event]').length, whole: !main.querySelector('.tl-pp.reading') && main.querySelectorAll('[data-event]').length > 0, cant: /can.t (read|build|show)|couldn.t/i.test(main.textContent) };
    };
    const state = async (name) => { const v = await draw(name); return v.whole ? 'whole' : v.cant ? 'said wrong' : 'waiting'; };
    const fire = () => { for (const [id, x] of [...timers]) if (x.at <= t && timers.delete(id)) x.f(); };
    /** Seconds go by, a second at a time, as on a phone awake. */
    const seconds = async (n) => { for (let k = 0; k < n; k++) { t += 1000; fire(); } await settle(); };
    /** The phone asleep `n` seconds: nothing runs, then every timer due fires at once. */
    const asleep = async (n) => { t += n * 1000; fire(); await settle(); };
    const seen = async (on) => { dom.document.visibilityState = on ? 'visible' : 'hidden'; dom.document.dispatch('visibilitychange'); await settle(); };
    // a later commit read whole, so the list is built again
    const push = async (name = NAMES[0]) => { const r = repos[name]; const k = r.commits.length; r.commits = [work(`${name}${k}`, k, `${name}${k - 1}`), ...r.commits]; await d.minutes(3); assert.equal(d.desk.pageReads(name).done, true); };
    await run({ workers, state, draw, seconds, asleep, seen, push });
  } finally {
    Object.assign(globalThis, { setTimeout: kept.setTimeout, clearTimeout: kept.clearTimeout });
    if (kept.Worker === undefined) delete globalThis.Worker; else globalThis.Worker = kept.Worker;
    Date.now = kept.now;
    console.error = kept.error;
    dom.restore();
  }
}
const made = (ws) => ws.map((w) => (w.ended ? 'ended' : 'at work'));

test('a worker silent for 20 seconds is ended, and a fresh one builds the same list', async () => {
  await phone((n) => (n ? 'answers' : 'silent'), async ({ workers, state, seconds }) => {
    assert.equal(await state(), 'waiting');
    await seconds(19);
    assert.deepEqual([made(workers), await state()], [['at work'], 'waiting']);
    await seconds(1);
    assert.deepEqual(made(workers), ['ended', 'at work']);
    assert.equal(await state(), 'whole');
    assert.equal(workers[1].jobs.length, 0);
  });
});

test('both silent: the page builds the list itself, and until then says it is checking and nothing else', async () => {
  await phone(() => 'silent', async ({ workers, state, seconds, push }) => {
    assert.equal(await state(), 'waiting');
    await seconds(20);
    assert.deepEqual([made(workers), await state()], [['ended', 'at work'], 'waiting']);
    assert.equal(workers[1].jobs[0].input, workers[0].jobs[0].input, 'the same job');
    await seconds(19);
    assert.equal(await state(), 'waiting');
    await seconds(1);
    assert.deepEqual(made(workers), ['ended', 'ended']);
    assert.equal(await state(), 'whole');
    // as after a worker's error: no third one, and the next list is built in the page at once
    await push();
    assert.deepEqual([await state(), workers.length], ['whole', 2]);
  });
});

test('while the page is hidden no time counts, and the whole wait starts again when it is seen', async () => {
  await phone((n) => (n ? 'answers' : 'silent'), async ({ workers, state, seconds, seen }) => {
    await state();
    await seconds(15);
    await seen(false);
    await seconds(600);
    assert.deepEqual(made(workers), ['at work']);
    await seen(true);
    await seconds(19);
    assert.deepEqual(made(workers), ['at work']);
    await seconds(1);
    assert.equal(await state(), 'whole');
  });
});

test('a list asked for while the page is hidden: the wait starts when the page is seen', async () => {
  await phone((n) => (n ? 'answers' : 'silent'), async ({ workers, state, seconds, seen }) => {
    await seen(false);
    await state();
    await seconds(60);
    assert.deepEqual(made(workers), ['at work']);
    await seen(true);
    await seconds(20);
    assert.equal(await state(), 'whole');
  });
});

test('the phone asleep, the page told nothing: a timer that fires late ends no worker, and the wait starts again', async () => {
  await phone((n) => (n ? 'answers' : 'silent'), async ({ workers, state, seconds, asleep }) => {
    await state();
    await seconds(5);
    await asleep(3600);
    assert.deepEqual(made(workers), ['at work'], 'it may yet answer');
    await seconds(19);
    assert.deepEqual(made(workers), ['at work']);
    await seconds(1);
    assert.equal(await state(), 'whole');
  });
});

test('an answer from a worker already ended is ignored', async () => {
  await phone(() => 'silent', async ({ workers, state, seconds }) => {
    await state();
    await seconds(20);
    assert.equal(workers.length, 2);
    workers[0].answer();
    assert.equal(await state(), 'waiting', 'the fresh one has the job');
    assert.equal(workers[1].ended, false);
    workers[1].answer();
    assert.equal(await state(), 'whole');
    await seconds(120);
    assert.deepEqual(made(workers), ['ended', 'at work'], 'and with nothing asked of it, it is left alone');
  });
});

test('a worker that built one list and falls silent at a later one: the same, and the list drawn stays, grey, meanwhile', async () => {
  await phone((n, k) => (n === 2 || k === 1 ? 'answers' : 'silent'), async ({ workers, state, draw, seconds, push }) => {
    await state();
    assert.equal(await state(), 'whole');
    const { rows } = await draw();
    await push();
    assert.equal(await state(), 'waiting');
    assert.equal((await draw()).rows, rows);
    await seconds(20);
    assert.deepEqual(made(workers), ['ended', 'at work']);
    assert.equal(await state(), 'whole');
    assert.equal((await draw()).rows, rows + 1);
    // the fresh one has answered, so it is one like any other: silent later, it too has a fresh one after it
    await push();
    assert.equal(await state(), 'waiting');
    await seconds(20);
    assert.deepEqual([made(workers), await state()], [['ended', 'ended', 'at work'], 'whole']);
  });
});

test('two projects\' lists asked of one worker: each has its 20 seconds from the answer before it, and a silent worker\'s jobs all go to the fresh one', async () => {
  await phone(() => 'silent', async ({ workers, state, seconds }) => {
    const [a, b] = NAMES;
    await state(a);
    await state(b);
    assert.equal(workers[0].jobs.length, 2);
    await seconds(15);
    workers[0].answer();
    assert.equal(await state(a), 'whole');
    await seconds(19);
    assert.deepEqual(made(workers), ['at work'], 'the second is waited for from the first one\'s answer');
    await seconds(1);
    assert.deepEqual([made(workers), workers[1].jobs.length], [['ended', 'at work'], 1]);
    await seconds(20);
    assert.equal(await state(b), 'whole', 'built in the page');
  }, NAMES);
  await phone(() => 'silent', async ({ workers, state, seconds }) => {
    for (const x of NAMES) await state(x);
    await seconds(20);
    assert.equal(workers[1].jobs.length, 2);
    workers[1].answer();
    workers[1].answer();
    for (const x of NAMES) assert.equal(await state(x), 'whole');
  }, NAMES);
});

test('a worker that says it failed: the page builds the list at once, as before; so it does where the fresh one can\'t be had', async () => {
  await phone(() => 'silent', async ({ workers, state }) => {
    await state();
    workers[0].onerror();
    assert.deepEqual([await state(), made(workers)], ['whole', ['ended']]);
  });
  await phone(() => 'silent', async ({ workers, state, seconds }) => {
    await state();
    globalThis.Worker = class { constructor() { throw new Error('no memory'); } };
    await seconds(20);
    assert.deepEqual([await state(), made(workers)], ['whole', ['ended']]);
  });
});
