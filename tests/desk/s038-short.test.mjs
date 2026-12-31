// S-038: main's own list of files cut short by GitHub, where what it leaves out would look deleted: the newest steps' check is told so
// (scheduler.js goEarly). Through the desk, on the Check author's stand-ins; in a file of its own, as the page makes its worker once.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, push, story } from '../acceptance/S-038/s038-story.mjs';
import { head } from '../acceptance/S-027/s027-projects.mjs';
import { checkedOf, close, isCut, newest, open, rowsOf, setOf } from '../acceptance/S-038/s038-desk.mjs';
import { newestTurn } from '../../src/lib/newest.js';
import { readTimeline } from '../../src/lib/eventreader.js';

after(() => { close(); delete globalThis.Worker; });
const s = story(); const set = isCut(await setOf(s));
// the page makes its worker once in a process: one for all, and what it was told and said
const sets = new Map(); const said = [];
globalThis.Worker = class { constructor() { setTimeout(() => this.onmessage && this.onmessage({ data: { ready: true } }), 1); }
  postMessage({ id, input }) { const done = (r) => this.onmessage && this.onmessage({ data: { id, ok: true, ...r } }); if (!input.newest) { const levels = []; const offMain = []; const r = readTimeline(input, { levels, offMain }); setTimeout(() => done({ events: r.events, sessions: r.sessions, levels, offMain }), 1); return; }
    const turn = newestTurn(sets, input.newest); if (!input.newest.over) said.push({ q: input.newest, turn }); setTimeout(() => done({ turn }), 1); }
  terminate() {} };
/** The page with main one push after the list: how many steps lose their grey. */
async function checked(files, before = null) {
  const x = copy(s); push(x, 'A newer piece of work', files); said.length = 0; const d = await open(x, set, { hold: ['reads'], before }); await newest(d, { sure: false }); const n = checkedOf(rowsOf(d)).length; close(); return n;
}
const THEN = head(s.r); // the list's own commit, whose files come whole
const cutShort = (g) => { const f = g.fetch; g.fetch = async (u, i, c) => { const r = await f(u, i, c); if (!/git\/trees/.test(String(u)) || String(u).includes(THEN) || r.status !== 200) return r; return new Response(JSON.stringify({ ...await r.json(), truncated: true }), { status: 200, headers: r.headers }); }; };

test('GitHub cuts main\'s own list of files short: the check is told, and confirms nothing', { timeout: 600000 }, async () => {
  assert.ok(await checked({ 'src/new.txt': 'a\n' }) > 0, 'the setting: with the whole list some steps lose their grey');
  const free = await checked({ 'src/new.txt': 'a\n' }, cutShort); assert.ok(said.length, 'the setting: a turn is taken'); assert.ok(said.at(-1).turn.all, 'the turn confirms steps by a list cut short'); assert.equal(free, 0);
});
