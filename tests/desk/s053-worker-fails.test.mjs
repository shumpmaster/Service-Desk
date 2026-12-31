// join-test: S-053/J1
// S-053 AC1: the worker's file fails to come when the page asks for it, as with the line dropped: the page goes on as with a lost worker. The
// newest steps are checked and the grey goes; and it asks again at its next list. Through the desk, on the Check author's stand-ins.
// In a file of its own, as the page makes its worker once.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, push, story } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, isCut, judge, newest, open, rowsOf, setOf, truth, whole } from '../acceptance/S-038/s038-desk.mjs';

let made = 0;
globalThis.Worker = class { constructor() { made += 1; setTimeout(() => this.onerror && this.onerror({}), 1); } postMessage() {} terminate() { this.onerror = null; } };
after(() => { close(); delete globalThis.Worker; });

test('its file never comes: the page checks and builds for itself, and what it ends with is right', { timeout: 600000 }, async () => {
  const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' });
  const d = await open(x, set, { hold: ['reads'] }); await newest(d); const mid = rowsOf(d); assert.ok(checkedOf(mid).length);
  d.go(); const end = await whole(d); assert.ok(made > 1, `asked for ${made} times`); assert.deepEqual(judge(mid, end), []); close(); assert.deepEqual([...end.keys()].sort(), [...(await truth(x, set)).keys()].sort());
});
