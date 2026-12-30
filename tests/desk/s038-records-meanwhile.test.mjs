// S-038: the older records come in while the worker is at one of the newest steps' turns (seen on a normal signal, where its last
// turn and they come close together): whatever that turn then says, the full check follows and the grey goes. On the Check
// author's stand-ins (tests/acceptance/S-038/s038-desk.mjs). In a file of its own, as the page makes its worker once.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, push, story, verdict } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, grey, isCut, judge, open, rowsOf, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';
import { longList } from './S-038/long-list.mjs';
import { newestTurn } from '../../src/lib/newest.js';
import { readTimeline } from '../../src/lib/eventreader.js';

const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A verdict', { 'reviews/S-105/new.md': verdict('PASS', 'S-105') });
// the page's worker, one job after another; the answer to newest turn number `hold` waits for `until`
let on = {}; const sets = new Map(); let queue = Promise.resolve();
globalThis.Worker = class { constructor() { setTimeout(() => this.onmessage && this.onmessage({ data: { ready: true } }), 1); }
  postMessage({ id, input }) { queue = queue.then(async () => { let r;
    if (input.newest) { const turn = newestTurn(sets, input.newest); if (!input.newest.over) { on.n += 1; if (on.n === on.hold) { on.held = turn; await on.until; } } r = { turn }; } else { const levels = []; const offMain = []; const t = readTimeline(input, { levels, offMain }); r = { events: t.events, sessions: t.sessions, levels, offMain }; }
    await new Promise((k) => { setTimeout(k, 1); }); if (this.onmessage) this.onmessage({ data: { id, ok: true, ...r } }); }); }
  terminate() { this.onmessage = null; } };
after(() => { close(); delete globalThis.Worker; });

for (const [hold, what] of [[1, 'the first turn, which asks for more'], [2, 'the last turn, which confirms steps']]) for (const secs of [0, 5, 45]) test(`the older records come in during ${what}, and it ends ${secs} s after: the grey goes, and all is right`, { timeout: 300000 }, async () => {
  let free; on = { hold, n: 0, until: new Promise((k) => { free = k; }) }; queue = Promise.resolve();
  const d = await open(x, set, { hold: ['reads'] }); for (let i = 0; i < 240 && !on.held; i += 1) await d.pass(250); assert.ok(on.held, 'the setting: that turn is taken'); if (hold === 2) assert.ok(on.held.ok, 'the setting: it confirms');
  d.go(); await d.pass(1000 + secs * 1000); free(); let n = 0; for (; n < 90 && grey(d); n += 1) await d.pass(1000); const mid = checkedOf(rowsOf(d)); assert.ok(n < 90, 'the grey stays'); assert.deepEqual(judge(new Map(mid.map((r) => [r.id, r])), await whole(d)), []); close();
});

for (const hold of [1, 2]) test(`the whole list takes the place of its head during turn ${hold} on the head: the check goes on with the whole one, and then the grey goes`, { timeout: 300000 }, async () => {
  let free; on = { hold, n: 0, until: new Promise((k) => { free = k; }) }; queue = Promise.resolve(); let rest; const answer = await longList(set, new Promise((k) => { rest = k; }));
  const d = await open(x, set, { hold: ['reads'], onCall: (c) => (c.path === '/api/ready' && c.query.part === 'list' && c.query.project.endsWith(SD) ? answer() : null) });
  for (let i = 0; i < 240 && !on.held; i += 1) await d.pass(250); assert.ok(on.held, 'the setting: that turn is taken on the head'); const n0 = on.n;
  rest(); await d.pass(3000); free(); for (let i = 0; i < 90 && !(on.n > n0 && checkedOf(rowsOf(d)).length); i += 1) await d.pass(1000); await d.unfold(); const mid = rowsOf(d); assert.ok(on.n > n0, 'the whole list is never checked'); assert.ok(checkedOf(mid).length, 'no step is checked');
  d.go(); assert.deepEqual(judge(mid, await whole(d)), []); close();
});
