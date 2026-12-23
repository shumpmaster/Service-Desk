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

/** The pages of `open` read (Service-Desk's alone unless said), on a phone whose workers do as `says` tells ('silent', 'answers', or for no job yet 'loading': its code is
 * still to come), by the count of workers made before and of the jobs it was given. */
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
    constructor() { this.n = workers.length; this.jobs = []; this.given = 0; this.ended = false; this.loaded = false; workers.push(this); if (says(this.n, 0) !== 'loading') queueMicrotask(() => this.load()); }
    postMessage(m) { assert.equal(this.ended, false, 'nothing is given to a worker that was ended'); this.jobs.push(m); this.given += 1; if (says(this.n, this.given) === 'answers') queueMicrotask(() => this.answer()); }
    /** Its code has come: it says so, as tl-build.js does. */
    load() { this.loaded = true; if (!this.ended) this.onmessage({ data: { ready: true } }); }
    /** Its answer to a job it holds, the first of them unless said. */
    answer(k = 0) { const [m] = this.jobs.splice(k, 1); const levels = []; const offMain = []; const r = readTimeline(m.input, { levels, offMain }); this.onmessage({ data: { id: m.id, ok: true, events: r.events, sessions: r.sessions, levels, offMain } }); }
    terminate() { this.ended = true; }
  };
  try {
    for (const x of open) await d.open(x, 5);
    // a copy of the page's code for this phone alone: its worker is kept in it
    const { createTimeline, deskWorld, pageBuilds } = await import(`../../src/public/timeline.js?worker=${seq}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const world = () => deskWorld(open.map((x) => ({ project: projectOf(x), model: d.desk.model(x), snap: d.desk.snapshot(x) })), d.desk, d.clock.now());
    const settle = () => new Promise((f) => { setImmediate(f); });
    /** The page drawn: whether it is grey or still has no list, its rows, and what it says it can't do. */
    const paint = (name = NAMES[0]) => {
      const main = dom.document.createElement('main');
      main.append(tl.view(page(name), world()).node);
      return { rows: main.querySelectorAll('[data-event]').length, whole: !main.querySelector('.tl-pp.reading') && main.querySelectorAll('[data-event]').length > 0, cant: /can.t (read|build|show)|couldn.t/i.test(main.textContent) };
    };
    const draw = async (name) => { await settle(); return paint(name); };
    /** A screen of its own, which the desk's redraws paint over, as sandbox.js's do: what is on it, and how often it was painted. */
    const screen = () => { const on = { times: 0 }; const over = () => { const v = paint(); on.times += 1; on.whole = v.whole; on.rows = v.rows; }; d.desk.redraw = over; over(); return on; };
    const state = async (name) => { const v = await draw(name); return v.whole ? 'whole' : v.cant ? 'said wrong' : 'waiting'; };
    const fire = () => { for (const [id, x] of [...timers]) if (x.at <= t && timers.delete(id)) x.f(); };
    /** Seconds go by, a second at a time, as on a phone awake. */
    const seconds = async (n) => { for (let k = 0; k < n; k++) { t += 1000; fire(); await settle(); } };
    /** The phone asleep `n` seconds: nothing runs, then every timer due fires at once. */
    const asleep = async (n) => { t += n * 1000; fire(); await settle(); };
    const seen = async (on) => { dom.document.visibilityState = on ? 'visible' : 'hidden'; dom.document.dispatch('visibilitychange'); await settle(); };
    // a later commit read whole, so the list is built again
    const push = async (name = NAMES[0]) => { const r = repos[name]; const k = r.commits.length; r.commits = [work(`${name}${k}`, k, `${name}${k - 1}`), ...r.commits]; await d.minutes(3); assert.equal(d.desk.pageReads(name).done, true); };
    // the lists built in the page: every one built, less the jobs the workers were given
    const given = new Set();
    const post = globalThis.Worker.prototype.postMessage;
    globalThis.Worker.prototype.postMessage = function noted(m) { given.add(m.id); return post.call(this, m); };
    await run({ workers, state, draw, screen, settle, seconds, asleep, seen, push, inPage: () => pageBuilds.n - given.size });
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

test('both silent: the page builds that one list itself, and until then says it is checking and nothing else; the next lists go to a worker again', async () => {
  await phone((n) => (n > 1 ? 'answers' : 'silent'), async ({ workers, state, seconds, push, inPage }) => {
    assert.equal(await state(), 'waiting');
    await seconds(20);
    assert.deepEqual([made(workers), await state()], [['ended', 'at work'], 'waiting']);
    assert.equal(workers[1].jobs[0].input, workers[0].jobs[0].input, 'the same job');
    await seconds(59);
    assert.deepEqual([made(workers), await state()], [['ended', 'at work'], 'waiting'], 'the second has a minute: an honest slow build is not ended twice');
    await seconds(1);
    assert.deepEqual([await state(), made(workers), inPage()], ['whole', ['ended', 'ended'], 1]);
    for (let k = 0; k < 3; k++) {
      await push();
      await state();
      assert.equal(await state(), 'whole');
    }
    assert.deepEqual([inPage(), made(workers)], [1, ['ended', 'ended', 'at work']], 'three commits on, the page has built one list in all');
  });
});

test('a worker whose code takes 45 seconds to come, and which then answers, is kept', async () => {
  await phone((n, k) => (k ? 'silent' : 'loading'), async ({ workers, state, seconds, inPage }) => {
    await state();
    await seconds(45);
    assert.deepEqual(made(workers), ['at work']);
    workers[0].load();
    await seconds(19);
    assert.deepEqual(made(workers), ['at work'], 'its 20 seconds for the job run from when its code had come');
    workers[0].answer();
    assert.deepEqual([await state(), made(workers), inPage()], ['whole', ['at work'], 0]);
  });
});

test('a worker whose code does not come in a minute is ended, as one whose word came late and who then falls silent is after 20 seconds', async () => {
  await phone((n) => (n ? 'answers' : 'loading'), async ({ workers, state, seconds }) => {
    await state();
    await seconds(59);
    assert.deepEqual(made(workers), ['at work']);
    await seconds(1);
    assert.deepEqual([made(workers), await state()], [['ended', 'at work'], 'whole']);
  });
  await phone((n, k) => (n ? 'answers' : k ? 'silent' : 'loading'), async ({ workers, state, seconds }) => {
    await state();
    await seconds(45);
    workers[0].load();
    await seconds(20);
    assert.deepEqual([made(workers), await state()], [['ended', 'at work'], 'whole']);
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
  await phone(() => 'silent', async ({ workers, state, seconds, inPage }) => {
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
    await seconds(60);
    assert.deepEqual([await state(b), inPage()], ['whole', 1], 'built in the page');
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

test('two lists asked for and two workers silent: the page builds the first in line alone, and the other goes to a worker again', async () => {
  await phone((n) => (n > 1 ? 'answers' : 'silent'), async ({ workers, state, seconds, inPage }) => {
    for (const x of NAMES) await state(x);
    await seconds(80);
    for (const x of NAMES) assert.equal(await state(x), 'whole');
    assert.deepEqual([inPage(), made(workers)], [1, ['ended', 'ended', 'at work']]);
  }, NAMES);
});

test('commits that come while the workers are silent: the newest list takes the place in line of the one before it, and holds nothing up', async () => {
  await phone(() => 'silent', async ({ workers, state, draw, seconds, push, inPage }) => {
    await state();
    for (const k of [15, 30, 34]) { // 79 seconds in all, and a commit after each
      await seconds(k);
      await push();
      assert.equal(await state(), 'waiting');
    }
    await seconds(1);
    assert.deepEqual([await state(), inPage(), made(workers)], ['whole', 1, ['ended', 'ended']]);
    assert.equal((await draw()).rows, 15, 'the newest of them');
  });
  // an answer to one overtaken is no list, but a sign that the worker is at work
  await phone(() => 'silent', async ({ workers, state, seconds, push }) => {
    await state();
    await push();
    await state();
    await seconds(19);
    workers[0].answer();
    assert.equal(await state(), 'waiting');
    await seconds(19);
    assert.deepEqual(made(workers), ['at work']);
    workers[0].answer();
    assert.equal(await state(), 'whole');
  });
});

test('a worker that says it failed: the page builds that list at once, and the next goes to a worker again; where none can be had, the page builds each', async () => {
  await phone((n) => (n ? 'answers' : 'silent'), async ({ workers, state, push, inPage }) => {
    await state();
    workers[0].onerror();
    assert.deepEqual([await state(), made(workers), inPage()], ['whole', ['ended'], 1]);
    await push();
    await state();
    assert.deepEqual([await state(), made(workers), inPage()], ['whole', ['ended', 'at work'], 1]);
  });
  await phone(() => 'silent', async ({ workers, state, seconds, push }) => {
    await state();
    globalThis.Worker = class { constructor() { throw new Error('no memory'); } };
    await seconds(20);
    assert.deepEqual([await state(), made(workers)], ['whole', ['ended']]);
    await push();
    await state();
    assert.equal(await state(), 'whole');
  });
});

test('no worker to be had: the list is on the screen once the drawing that asked for it has ended, with no other to wait for, and so is each later one', async () => {
  await phone(() => 'silent', async ({ screen, settle, push }) => {
    globalThis.Worker = class { constructor() { throw new Error('not here'); } };
    const on = screen();
    await settle();
    assert.deepEqual([on.whole, on.times], [true, 2]);
    for (const k of [1, 2]) {
      await push();
      const again = screen();
      await settle();
      assert.deepEqual([again.whole, again.rows, again.times], [true, on.rows + k, 2]);
    }
  });
  // nor is a list a worker won't take
  await phone(() => 'answers', async ({ screen, settle }) => {
    globalThis.Worker.prototype.postMessage = () => { throw new Error('can\'t be copied'); };
    const on = screen();
    await settle();
    assert.deepEqual([on.whole, on.times], [true, 2]);
  });
});

test('a project\'s newer list keeps the place in line of the one before it, and once built goes behind the other project\'s', async () => {
  await phone(() => 'silent', async ({ workers, state, seconds, push }) => {
    const [a, b] = NAMES;
    const line = (w) => w.jobs.map((m) => m.input.projects[0].repo || m.input.projects[0].project);
    await state(a);
    const first = line(workers[0]);
    assert.equal(new Set(first).size, 2, 'the setting: a list for each project');
    await push(a);
    await state(a);
    await seconds(20);
    assert.deepEqual(line(workers[1]), first, 'the newer one where the older one was');
    await seconds(60);
    assert.equal(await state(a), 'whole');
    await push(a);
    await state(a);
    assert.deepEqual(line(workers[2]), [first[1], first[0]]);
    await seconds(60);
    assert.equal(await state(b), 'whole', 'however often the first has a new list');
  }, NAMES);
});

test('after a list the page had to build, the next has one worker, not two, till one answers', async () => {
  await phone((n) => (n === 3 ? 'answers' : 'silent'), async ({ workers, state, seconds, push, inPage }) => {
    await state();
    await seconds(80);
    assert.deepEqual([await state(), workers.length, inPage()], ['whole', 2, 1]);
    await push();
    await state();
    await seconds(59);
    assert.equal(await state(), 'waiting');
    await seconds(1);
    assert.deepEqual([await state(), workers.length, inPage()], ['whole', 3, 2]);
    await push();
    await state();
    assert.deepEqual([await state(), workers.length, inPage()], ['whole', 4, 2]);
    await push();
    await state();
    assert.deepEqual([await state(), workers.length], ['whole', 4]);
  });
});

test('tl-build.js says its word once its code has come, then answers each job', async () => {
  const said = [];
  const was = globalThis.self;
  globalThis.self = { postMessage: (m) => said.push(m) };
  try {
    await import('../../src/public/tl-build.js?word');
    assert.deepEqual(said, [{ ready: true }]);
    globalThis.self.onmessage({ data: { id: 7, input: { now: when(0), projects: [] } } });
    assert.deepEqual([said.length, said[1].id, said[1].ok], [2, 7, true]);
  } finally { if (was === undefined) delete globalThis.self; else globalThis.self = was; }
});
