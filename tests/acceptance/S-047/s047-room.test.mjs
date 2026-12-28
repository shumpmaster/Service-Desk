// join-test: S-047/J1
// S-047 AC2 and J1, the kept list in the phone's own store when that goes wrong: no room, two tabs, a list damaged or of
// another form, a store that answers late; and the store itself, which the desk of before opens still. No browser. Check
// author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, twin, strip, opening, trees, lists, allLists, entries, holds, only, differ, wrongEntry, refused, noMore, copyOf, size, close, HOME, PROJECT, SD, NOW, HOUR, MIN, said } from './s047-phone.mjs';
import { deskOf, before as deskBefore } from './s047-then.mjs';

after(close);
const T = { timeout: 300000 }; const AT = NOW - 2 * HOUR;
const records = (p, r = SD) => entries(p).find((e) => e.value && typeof e.value === 'object' && 'files' in e.value && String(e.key).startsWith(r));
const LATER = { at: NOW + 10 * MIN };
// Service-Desk with 1,500 files more in its list alone, and a push that makes the page's records bigger.
const big = () => { const w = world(); w.push(SD, Object.fromEntries(Array.from({ length: 1500 }, (_, i) => [`src/sample/part-${i % 20}/a-sample-file-${i}.txt`, `${i}\n`])), AT, 'Many files'); return w; };
const grow = (w, at) => w.push(SD, Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`research/Q-9${10 + i}-memo.md`, `# Sample memo ${i}\n\nMilestone: M1\n\n${'A longer sample memo. '.repeat(20)}\n`])), at, 'Add twelve memos');

for (const full of ['at once', 'at the end'])
  test(`AC2, no room (the phone says so ${full}): the page's records come first: the kept lists go, the records are saved, nothing is said, and the next opening asks as today`, T, async () => {
    const w = big(); const p = phone(); await opening(w, p, { ms: 150000 }); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const kept = allLists(p).reduce((n, e) => n + size(e.value), 0); const was = size(records(p).value); const errs = [];
    const tip = grow(w, NOW + 5 * MIN); const wide = twin(p); const o = { ...LATER, ms: 150000 }; const a = await opening(w, wide, o); const text = a.text(); const need = size(records(wide).value); assert.ok(need > was + 500 && kept > (need - was) * 2, `the setting: records of ${was} bytes that grow to ${need}, lists of ${kept}`);
    const held = allLists(p).map((e) => e.row); p.base.full = full; p.base.room = p.base.used() + Math.floor((need - was) / 4); const d = await opening(w, p, o); assert.ok(p.base.refused, 'the setting: the phone never ran out of room'); const x = differ(d.text(), text); if (x) errs.push(`the page says ${x}`);
    const now = records(p); if (!now || !holds(now.value, tip) || size(now.value) < need) errs.push(`the page's records weren't saved: ${now ? size(now.value) : 0} bytes of ${need}`); const left = allLists(p).filter((e) => held.includes(e.row)); if (left.length) errs.push(`${left.length} of the lists kept before still stand`); // one asked for after the records were saved may be kept again
    const n = strip(p); const again = lists(p, SD, 1).length ? 0 : 1; const e = await opening(w, p, { at: NOW + 20 * MIN }); if (trees(e, SD).length !== again) errs.push(`the next opening asks for the list ${trees(e, SD).length} times`); const y = differ(e.text(), (await opening(w, n, { at: NOW + 20 * MIN })).text()); if (y) errs.push(`the next opening says ${y}`); assert.deepEqual(errs, []);
  });
test('AC2, no room for the lists alone: the records are saved and stay, nothing is said, and the next opening asks as today', T, async () => {
  const w = big(); const p = phone(); await opening(w, p, { ms: 150000 }); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const kept = lists(p, SD).reduce((n, e) => n + size(e.value), 0); const bare = strip(p); const text = (await opening(w, twin(bare), { ...LATER, ms: 150000 })).text();
  bare.base.room = bare.base.used() + Math.floor(kept / 2); const at = records(bare).value; const d = await opening(w, bare, { ...LATER, ms: 150000 }); assert.equal(differ(d.text(), text), ''); assert.ok(records(bare) && size(records(bare).value) >= size(at), 'the page\'s records are gone'); assert.equal(lists(bare, SD).length, 0); assert.equal(trees(await opening(w, bare, { at: NOW + 20 * MIN }), SD).length, 1);
});

test('J1, two tabs: another tab saves a newer list, or drops them all, between this one\'s reading and its answer: this page says what is so at its own commit, and what is kept is one list, whole, of one commit', T, async () => {
  const w = world(); const p = phone(); await opening(w, p, { hash: HOME }); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const errs = [];
  // the other tab, which saw main move; this one's GitHub still stands at the commit before
  const was = w.head(SD); const other = twin(p); const at = NOW + 5 * MIN; const tip = w.push(SD, { [only(SD, 2)]: 'a sample\n', 'questions/P-001-first-question.md': null }, at); await opening(w, other, { hash: HOME, at: NOW + 6 * MIN }); assert.equal(lists(other, SD, 2).length, 1, 'the other tab kept no newer list');
  const put = (q, from) => { for (const e of allLists(q)) e.drop(); for (const [n, d] of copyOf(from.base.dbs)) for (const [m, s] of d.stores) for (const [k, r] of s.rows) if (holds(r.v, 'only-in-the-file-list-of-')) q.base.dbs.get(n).stores.get(m).rows.set(k, r); };
  for (const [how, end, change] of [['a newer list saved, main seen where it was', was, (q) => put(q, other)], ['a newer list saved, main seen moved', tip, (q) => put(q, other)], ['all lists dropped', was, (q) => put(q, strip(p))], ['this tab ahead of the other', tip, null]]) {
    const q = twin(p); const bare = strip(p); w.stand(SD, end);
    let done = false; const o = { hash: HOME, ...LATER }; const d = await opening(w, q, { ...o, onCall: async (c, x) => { if (c.path === '/api/poll' && c.body.project === SD && !done) { done = true; await x.hold(new Promise((k) => setImmediate(() => setImmediate(k)))); if (change) change(q); } return null; } });
    errs.push(...refused(d).map((x) => `${how}: ${x}`)); const x = differ(await said(d, ['#/waiting']), await said(await opening(w, bare, o), ['#/waiting'])); if (x) errs.push(`${how}: ${x}`);
    for (const e of allLists(q).filter((y) => holds(y.value, only(SD)))) { const two = holds(e.value, only(SD, 2)); if (holds(e.value, was) === two || holds(e.value, tip) !== two) errs.push(`${how}: the kept list isn't its commit's`); }
  }
  w.stand(SD, tip); assert.deepEqual(errs, []);
});

// What may stand in a list's place: not the desk's form at all; and the desk's own form with one of its parts missing, of
// another kind, or empty.
const JUNK = { 'a word': 'not a list', 'a number': 7, nothing: null, 'an empty record': {}, 'an empty list': [], 'another form': { form: 999, v: 999, version: 999, kept: 'another desk\'s form' } };
test('AC2: a kept list damaged, or of another form: the phone asks as today, says what it says with none kept, no board check is refused, and a whole list stands in its place', T, async () => {
  const w = world(); const p = phone(); await opening(w, p, { hash: HOME }); const [mine] = lists(p, SD); assert.ok(mine, 'the phone keeps no list'); const o = { hash: HOME, ...LATER }; const right = (await opening(w, strip(p), o)).text(); const errs = [];
  const run = async (what, v, must) => { const q = twin(p); q.base.dbs.get(mine.db).stores.get(mine.store).rows.set(JSON.stringify(mine.key), { k: mine.key, v }); const d = await opening(w, q, o); const n = trees(d, SD).length; if (n > 1 || (must && n !== 1)) errs.push(`${what}: the list was asked for ${n} times`); const x = differ(d.text(), right); if (x) errs.push(`${what}: the page says ${x}`); errs.push(...refused(d).map((y) => `${what}: ${y}`)); if (n) errs.push(...wrongEntry(q, SD, { commit: w.head(SD), at: AT }).map((y) => `${what}: ${y}`)); };
  for (const [what, v] of Object.entries(JUNK)) await run(what, v, true);
  const v = mine.value; if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Map)) for (const k of Object.keys(v)) { // a part that may be missing without harm needs no new asking
    const kinds = [undefined, null, {}, [], '', 'x', -1, [null], [[1, 2, 3]], [{ path: 7 }]]; for (const bad of kinds) { const c = structuredClone(v); if (bad === undefined) delete c[k]; else c[k] = structuredClone(bad); if (JSON.stringify(c) === JSON.stringify(v)) continue; const big = holds(v[k], only(SD)); const commit = typeof v[k] === 'string' && v[k] === w.head(SD); await run(`its "${k}" ${bad === undefined ? 'missing' : `put as ${JSON.stringify(bad)}`}`, c, big || commit); }
  }
  assert.deepEqual(errs, []);
});

for (const [how, late] of [['never', null], ['after 5 s', 5000]])
  test(`AC2: the kept list isn't here within half a second (it comes ${how}): the phone asks as today by the end of the first second, once, and says what it says with none kept`, T, async () => {
    const w = world(); const p = phone(); await opening(w, p, { hash: HOME }); assert.ok(lists(p, SD).length, 'the phone keeps no list'); const o = { hash: HOME, ...LATER, ms: 1000 }; const errs = []; const keys = allLists(p).map((e) => JSON.stringify(e.key));
    const b = await opening(w, strip(p), o); await b.pass(29000); const right = b.text();
    p.base.hold = (key, op) => (keys.includes(JSON.stringify(key)) || /All|Cursor/.test(op) ? (late === null ? new Promise(() => {}) : new Promise((k) => globalThis.setTimeout(k, late))) : null); const d = await opening(w, p, o); assert.ok(p.base.log.some((l) => /^get|Cursor/.test(l.op) && (l.key === null || keys.includes(JSON.stringify(l.key)))), 'the setting: the page never looked for its list');
    if (trees(d, SD).length !== 1) errs.push(`after one second the list was asked for ${trees(d, SD).length} times`); await d.pass(29000); if (trees(d, SD).length !== 1) errs.push(`after half a minute, ${trees(d, SD).length} times`); const x = differ(d.text(), right); if (x) errs.push(`the page says ${x}`); assert.deepEqual(errs, []);
  });

test('J1, rollback: the store stays the same database at version 1 with the same shelves; the desk of before opens it with the lists in it and says what it says without them; back on this desk nothing is lost or read twice', T, async () => {
  close(); const w = world(); const was = await deskOf(deskBefore()); const errs = []; const old = async (q, o) => { close(); const d = await was.openDesk({ samples: w.samples, before: w.before, store: q.store, base: q.base, ...o }); await d.pass(60000); const r = { text: d.text(), calls: d.calls.length, gh: d.gh.log.length, d }; was.close(); return r; };
  const shelves = (q) => [...q.base.dbs.values()].map((d) => `${d.name} ${d.version} ${[...d.stores.keys()].join()}`).sort().join('; ');
  const a = phone(); await old(a, { hash: PROJECT(SD), at: NOW }); const b = phone(); await opening(w, b, { ms: 60000 }); assert.equal(shelves(b), shelves(a), 'the store\'s name, version or shelves'); assert.ok(lists(b, SD).length, 'the phone keeps no list');
  if (allLists(b).some((e) => e.db !== records(b).db)) errs.push('the lists aren\'t in the database that holds the page\'s records'); if (!b.base.log.filter((l) => l.op === 'open').every((l) => l.version === undefined || l.version === 1)) errs.push('the store is asked for at another version');
  const bare = strip(b); const x = await old(b, { hash: PROJECT(SD), at: NOW + 10 * MIN }); const y = await old(bare, { hash: PROJECT(SD), at: NOW + 10 * MIN }); const z = differ(x.text, y.text); if (z) errs.push(`the desk of before says ${z}`); if (x.gh !== y.gh) errs.push(`the desk of before asks GitHub ${x.gh} times, not ${y.gh}`);
  const o = { at: NOW + 20 * MIN, ms: 60000 }; const none = strip(b); errs.push(...(await noMore(w, b, none, o)).map((l) => `back on this desk ${l}`)); const there = (await opening(w, b, o)).text(); const v = differ(there, (await opening(w, none, o)).text()); if (v) errs.push(`back on this desk: ${v}`);
  assert.deepEqual(errs, []);
});
