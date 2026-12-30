// join-test: S-038/J1
// S-038 AC3, AC5 and AC6 without a browser: what the phone does with the new records when something is amiss, what it asks
// for, and what its log says of an opening where no step lost its grey early. Check author, from specs/S-038.md (frozen
// 2026-12-27), before any work exists. Red today because the maker cuts nothing and the log has no such word.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { story, copy, push, show } from './s038-story.mjs';
import { CASES } from './s038-cases.mjs';
import { open, setOf, isCut, truth, strays, newest, whole, rowsOf, judge, checkedOf, close, grey, FIRST, OLDER, SD } from './s038-desk.mjs';
import { remade, strange } from './s038-set.mjs';
import { standin } from './s038-standin.mjs';

after(close);
let base = null; const given = () => (base ||= (async () => { const s = story(); return { s, set: isCut(await setOf(s)) }; })());
const said = (d) => d.text().replace(/\s+/g, ' ');
// The log's "list" lines, wherever the phone keeps them: in its small store or in its database.
export const log = (d) => { const out = new Map(); const walk = (x) => { if (typeof x === 'string') { if (/"event"/.test(x)) for (const l of [x, ...x.split('\n')]) { try { walk(JSON.parse(l)); } catch { /* not one */ } } return; } if (x instanceof Map) { for (const y of x.values()) walk(y); return; } if (x && typeof x === 'object' && !ArrayBuffer.isView(x)) { if (x.event === 'list' && x.at) out.set(JSON.stringify(x), x); else for (const y of Object.values(x)) walk(y); } }; walk(d.store.m); walk(d.base.dbs || new Map()); return [...out.values()]; };
const cause = (l) => (typeof l.none_early === 'string' && /[a-z]{3}/i.test(l.none_early) ? l.none_early : null);
// What a set or something newer does to a whole opening: nothing early, no word of it, one draw, and the log says why.
async function noneEarly(s, set, o = {}) {
  const end = await truth(s, set, o.at ? { at: o.at } : {}); const { gone, ...how } = o; const d = await open(s, set, { hold: ['reads'], ...how }); await d.pass(60000); await d.unfold(); const mid = rowsOf(d); assert.ok(d.asked('new').length, 'the setting: the new records weren\'t asked for'); assert.ok(mid.size > 40, 'the setting: the rows'); assert.ok(grey(d)); assert.equal(checkedOf(mid).length, 0, `${checkedOf(mid).length} steps lost their grey early`); assert.doesNotMatch(said(d), FIRST); assert.ok(!said(d).includes(OLDER), 'it says the older steps are still being checked');
  d.go(); const last = await whole(d); assert.deepEqual(strays(last, end, o.gone), [], 'the steps once all is in'); await d.pass(5000); const l = log(d); close(); assert.deepEqual(strange(l), [], 'fields the log may not hold'); assert.equal(l.length, 1, `${l.length} "list" lines`); assert.ok(cause(l[0]), `the log doesn't say that no step was confirmed early, and why: ${JSON.stringify(l[0])}`); assert.ok(!('put_right' in l[0])); return cause(l[0]);
}
// The histories the desk before this work asks for in this project with nothing newer: when its questions, answers and cards came.
const TODAY = ['decisions/questions/P-001-recent.md', 'decisions/questions/P-001-ruling.md', 'questions/P-001-november.md', 'questions/P-001-recent.md', 'queue/P-001-stop-1.md'];
const half = (v) => (typeof v === 'string' || Array.isArray(v) ? v.slice(0, Math.floor(v.length / 2)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).slice(0, Math.floor(Object.keys(v).length / 2))) : null);

describe('S-038, the phone without a browser', { concurrency: 1 }, () => {
  test('AC5: an opening where steps are confirmed early: the log\'s line says nothing of none, and names no step put right', { timeout: 300000 }, async () => {
    const { s, set } = await given(); const d = await open(s, set, { hold: ['reads'] }); await newest(d); assert.ok(checkedOf(rowsOf(d)).length > 20, 'the setting: steps confirmed'); d.go(); await whole(d); await d.pass(5000); const l = log(d); close(); assert.deepEqual(strange(l), [], 'fields the log may not hold'); assert.equal(l.length, 1); assert.deepEqual(['none_early', 'put_right'].filter((k) => k in l[0]), [], JSON.stringify(l[0]));
  });
  const DAMAGE = {
    'the notes cut short': (o) => { o.new.notes = half(o.new.notes); }, 'the marks cut short': (o) => { o.new.marks = half(o.new.marks); }, 'no notes': (o) => { delete o.new.notes; }, 'no marks': (o) => { delete o.new.marks; }, 'notes that are no notes': (o) => { o.new.notes = 'not notes'; },
    'notes by another version of the reader': (o) => { assert.ok(o.new.reader !== undefined && o.new.reader !== null, 'the new records don\'t say which reader wrote the notes (`reader`, README.md)'); o.new.reader = `${o.new.reader}-other`; },
  };
  for (const [what, f] of Object.entries(DAMAGE)) test(`J1, AC3 and AC6: ${what}: no step loses its grey early, all of it goes at once, and the log says why`, { timeout: 300000 }, async () => { const { s, set } = await given(); await noneEarly(s, set, { put: remade((o) => f(o))(set) }); });
  test('AC5: a set that failed its proof: no step loses its grey early, a newer one neither; the list is shown as fresh as it is; all the grey goes at once, and the log says why', { timeout: 300000 }, async () => {
    const { s: was, set } = await given(); const s = copy(was); push(s, 'File a quiet memo', { 'research/Q-801-memo.md': '# A quiet memo\n\nMilestone: M1\n\nA sample memo.\n' }); const kind = 's'; const why = await noneEarly(s, set, { put: remade((o) => { o.new.right = []; o.new.unproved = kind; })(set) }); const other = await noneEarly(copy(was), set, { put: remade((o) => { o.new.marks = half(o.new.marks); })(set) }); assert.notEqual(why, other, 'the log gives a failed proof and marks cut short one cause');
  });
  test('AC5: a set marked as failed is not trusted even where it still names steps', { timeout: 300000 }, async () => { const { s, set } = await given(); await noneEarly(copy(s), set, { put: remade((o) => { o.new.unproved = 's'; })(set) }); });
  test('AC3 and AC5: what greys everything is noted with its cause, each its own', { timeout: 900000 }, async () => {
    const seen = new Map(); for (const name of ['a revert of a commit that isn\'t here', 'more than 100 pull requests changed', 'a new record over 800 KB', 'the commit that froze a spec moved behind a merge\'s second parent']) { const c = CASES.find((x) => x.name === name); assert.ok(c && c.all, `the setting: ${name}`); const { s: was } = await given(); const s = copy(was); const set = c.story ? isCut(await setOf(story(c.story))) : (await given()).set; c.newer(s); seen.set(name, await noneEarly(s, set, { ...(c.at ? { at: c.at } : {}), ...(c.gone ? { gone: c.gone } : {}) })); }
    assert.equal(new Set(seen.values()).size, 4, JSON.stringify([...seen]));
  });
  test('L-0292: where main\'s own line no longer leads to the list\'s commit, the page asks GitHub for no more than after an ordinary merge', { timeout: 300000 }, async () => {
    const { s: was, set } = await given(); const asks = async (re) => { const s = copy(was); CASES.find((x) => re.test(x.name)).newer(s); const d = await open(s, set, { hold: ['reads'] }); await d.pass(60000); assert.ok(d.asked('new').length, 'the setting: the new records weren\'t asked for'); const n = d.hub.log.length; close(); return n; }; const plain = await asks(/^the same work merged as GitHub/); const turned = await asks(/second parent$/); assert.ok(plain > 0, 'the setting: nothing asked'); assert.ok(turned <= plain, `${turned} requests, and ${plain} after an ordinary merge`);
  });
  test('AC3: something newer still unread: no step loses its grey until it is in', { timeout: 300000 }, async () => {
    const { s: was, set } = await given(); const s = copy(was); push(s, 'Change an old memo', { 'research/Q-090-memo.md': '# The memo that changes\n\nMilestone: M1\n\nAs it is today.\n' }); let free; const gate = new Promise((k) => { free = k; });
    const d = await open(s, set, { hold: ['reads'], onCall: async (c, p) => { if (c.path === '/api/blobs') await p.hold(gate); return null; } }); await d.pass(40000); await d.unfold(); assert.ok(d.calls.some((c) => c.path === '/api/blobs'), 'the setting: nothing newer was asked for'); assert.ok(d.asked('new').length, 'the new records weren\'t asked for'); assert.equal(checkedOf(rowsOf(d)).length, 0, 'steps lost their grey with something newer unread'); assert.doesNotMatch(said(d), FIRST); free(); await newest(d); assert.ok(checkedOf(rowsOf(d)).length > 20, 'none lost it once it was read'); close();
  });
  test('J1 and AC6: a set of the version before alone on the release: no word of the newest steps, nothing early, and the steps are the project\'s own', { timeout: 600000 }, async () => {
    const { s, set } = await given(); const end = await truth(s, set); const d = await open(s, { ...set, version: set.version - 1 }); const before = said(d); await d.pass(30000); await d.unfold(); assert.equal(checkedOf(rowsOf(d)).length, 0); assert.doesNotMatch(before + said(d), FIRST); assert.ok(d.asked().length && d.asked().every((c) => Number(c.query.version) >= 3), `the page asks for version ${[...new Set(d.asked().map((c) => c.query.version))]}`); const l = await whole(d, 600000); assert.deepEqual([...l.keys()].sort(), [...end.keys()].sort()); close();
  });
  test('AC6: one request more for the desk\'s own server at a first opening, and at GitHub one more for each changed spec, for its history', { timeout: 600000 }, async () => {
    const { s: was, set } = await given(); const count = async (s, leave) => { const d = await open(s, set, { put: leave ? { leave: ['new.gz', 'new.br'] } : {} }); if (!leave) await newest(d, { sure: false }); await whole(d); const r = { ready: d.asked().filter((c) => c.query.part !== 'checks').length, parts: d.asked().map((c) => c.query.part).filter((p) => p !== 'checks').sort(), history: d.hub.log.flatMap((e) => (/\/commits\?/.test(e.url || '') && /[?&]path=/.test(e.url) ? [new URL(e.url, 'https://x.invalid').searchParams.get('path')] : /history\(/.test(e.body || '') ? [...e.body.matchAll(/path: ?\\?"([^"\\]+)/g)].map((m) => m[1]) : [])) }; close(); return r; };
    const plain = await count(copy(was)); assert.deepEqual(plain.parts, ['list', 'new', 'reads']); assert.deepEqual(plain.history.filter((p) => !TODAY.includes(p)), [], 'with nothing newer it asks for a history that today\'s desk doesn\'t'); assert.equal(new Set(plain.history).size, plain.history.length, 'one asked for twice');
    const s = copy(was); for (const id of ['S-101', 'S-105']) push(s, `Change ${id}`, { [`specs/${id}.md`]: `${show(s, `specs/${id}.md`)}\nA line more.\n` }); const two = await count(s); assert.deepEqual([...two.history].sort(), [...plain.history, 'specs/S-101.md', 'specs/S-105.md'].sort(), 'one request more for the history of each changed spec, and no other'); assert.deepEqual(two.parts, ['list', 'new', 'reads']);
  });
});
