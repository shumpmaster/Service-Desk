// S-038: a turn of the newest steps' check that was under way when main moved speaks of the head before, and is never taken for the new
// one's (scheduler.js goEarly). In a file of its own, as the page makes its worker once. Through the desk, on the Check author's stand-ins.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, NOW, push, story } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, isCut, judge, newest, open, rowsOf, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';
import { newestTurn } from '../../src/lib/newest.js';
import { readTimeline } from '../../src/lib/eventreader.js';

after(close);
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' }); // nothing to read of it: its first turn confirms at once
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === SD);
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
const gate = () => { let free; const until = new Promise((k) => { free = k; }); return { until, free }; };

test('main moves while the worker is at a turn: what it says of the head before is let go, and one more turn is taken for the new one', { timeout: 600000 }, async () => {
  // A check of main waits for a turn it began, so the next one's head can't come under it. But where the new records land in a check's last
  // steps and its last read then fails, nothing waits for the turn, and the worker may take 80 seconds (timeline.js SILENT, then LONG)
  const y = copy(x); let slow = null; const said = []; const fresh = gate(); const last_ = gate(); let held = 0;
  const sets = new Map(); globalThis.Worker = class { constructor() { setTimeout(() => this.onmessage && this.onmessage({ data: { ready: true } }), 1); }
    postMessage({ id, input }) { const done = (r) => this.onmessage && this.onmessage({ data: { id, ok: true, ...r } }); if (!input.newest) { const levels = []; const r = readTimeline(input, { levels, offMain: [] }); setTimeout(() => done({ events: r.events, sessions: r.sessions, levels, offMain: [] }), 1); return; }
      const turn = newestTurn(sets, input.newest); if (!input.newest.over) said.push({ head: input.newest.head, ok: Boolean(turn.ok) }); if (slow) slow.then(() => done({ turn })); else setTimeout(() => done({ turn }), 1); }
    terminate() {} };
  try {
    const g = gate(); slow = g.until; const compared = { yes: false };
    const d = await open(y, set, { hold: ['reads'], onCall: async (c, p) => {
      if (c.path === '/api/ready' && c.query.part === 'new') { await p.hold(fresh.until); return null; }
      if (c.path !== '/api/blobs' || c.body.project !== SD) return null;
      if ((c.body.page || []).some((i) => i.k === 'branches')) { compared.yes = true; return null; }
      if (compared.yes && !held) { held += 1; await p.hold(last_.until); return new Response('{"error":"it broke"}', { status: 502, headers: { 'content-type': 'application/json' } }); }
      return null; } });
    for (let i = 0; i < 60 && !held; i += 1) await d.pass(500);
    assert.ok(held, 'the setting: a read of the check is out after the comparison'); fresh.free(); for (let i = 0; i < 20 && !said.length; i += 1) await d.pass(500);
    assert.ok(said.length, 'the setting: a turn is out'); last_.free(); await d.pass(500); const old = said.at(-1).head; const polls = () => d.calls.filter((c) => c.path === '/api/poll' && c.body.project === SD).length; const was = polls();
    push(y, 'What came meanwhile', { 'reviews/S-105/meanwhile.md': '# Review\n\nVerdict: PASS\n' }, { at: NOW + 20000 }); d.hub.move(SD);
    for (let i = 0; i < 80 && polls() === was; i += 1) await d.pass(1000);
    await d.pass(1000); assert.ok(polls() > was, 'the setting: main\'s new head came while the turn was out'); assert.equal(said.filter((r) => r.head !== old).length, 0, 'the setting: it is still out');
    const next = gate(); slow = next.until; g.free(); await d.pass(1000); await d.unfold(); // the new head's own turn is held: only what was said of the old one could free a step
    assert.equal(checkedOf(rowsOf(d)).length, 0, 'what was said of the old head frees steps'); slow = null; next.free();
    await newest(d, { most: 90000 }); assert.ok(said.some((r) => r.ok && r.head !== old), 'a turn is taken for the new head'); const mid = rowsOf(d); assert.ok(checkedOf(mid).length);
    const w = globalThis.Worker; d.go(); const last = await whole(d); globalThis.Worker = w; assert.deepEqual(judge(mid, last), []); assert.ok(most(d) <= 12);
  } finally { close(); delete globalThis.Worker; }
});
