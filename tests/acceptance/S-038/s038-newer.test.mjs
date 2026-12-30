// join-test: S-038/J2
// S-038 AC3 and J2: something newer than the list, the keys it is filed under, and the steps that stay grey. Each case is a
// project of its own, opened twice: once with a list made of all its records at that moment, to see what the full reading
// gives, and once with the older list and the old records held back, to see which steps have lost their grey. A confirmed step the full reading lacks or has otherwise
// is wrong, and none may be. Check author, from specs/S-038.md (frozen 2026-12-27), before any work exists. Red today
// because the maker cuts nothing and the page has no early end of the grey.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { git } from '../S-027/s027-projects.mjs';
import { story, copy } from './s038-story.mjs';
import { CASES } from './s038-cases.mjs';
import { open, setOf, isCut, truth, strays, newest, whole, rowsOf, judge, checkedOf, close, grey, FIRST, NOW } from './s038-desk.mjs';
import { standin, confirm } from './s038-standin.mjs';

after(close);
const bases = new Map(); const base = (o = {}) => { const k = JSON.stringify(o); if (!bases.has(k)) bases.set(k, (async () => { const s = story(o); return { s, set: await setOf(s) }; })()); return bases.get(k); };
const only = process.env.S038_CASE || '';
const CUT = Date.parse('2026-12-06T17:42:00Z');
export async function run(c) {
  const { s: was, set } = await base(c.story); const s = copy(was); const x = c.newer(s); const at = { ...(c.at ? { at: c.at } : {}) };
  const end = await truth(s, set, at); isCut(set); if (c.shown) assert.ok(set.open('list').built.value.events.some((e) => c.shown(e.id)), 'the setting: the list already shows the spec as frozen');
  const gone = c.gone ? set.open('list').built.value.events.map((e) => e.id).filter(c.gone) : [];
  const when = new Map(set.open('list').built.value.events.map((e) => [e.id, Date.parse(e.recorded_at) || Date.parse(e.occurred_at)])); const recent = (r) => !when.has(r.id) || when.get(r.id) >= CUT;
  const d = await open(s, set, { hold: ['reads'], ...at }); await newest(d, { sure: !c.all && !!c.most }); const mid = rowsOf(d); if (standin) confirm(mid, end, recent, { all: c.all, stays: c.stays ? c.stays(s, x) : c.gone ? (id) => gone.includes(id) : undefined }); const said = d.text(); assert.ok(grey(d), 'the setting: the old records are held back, and nothing is greyed'); d.go(); const last = await whole(d); const errors = d.app.errors || []; close();
    // The days the specs' frozen steps carry in a list of all the records: this case's own, and the last of any
  // spec's, there or as its own file says it.
  const written = c.shown ? git(s.r.dir, ['grep', '-hoE', 'frozen_at: [0-9]{4}-[0-9]{2}-[0-9]{2}', 'main', '--', 'specs']).trim().split('\n').map((l) => l.slice(-10)) : []; const day = (e) => String(e.recorded_at || e.occurred_at).slice(0, 10); const frozen = c.shown && { was: set.open('list').built.value.events.filter((e) => c.shown(e.id)).map((e) => `${e.id} on ${day(e)}`), now: end.full.filter((e) => c.shown(e.id)).map((e) => `${e.id} on ${day(e)}`), last: end.full.filter((e) => /\/specs\/[^@]*@[0-9a-f]{40}#:120$/.test(e.id)).map(day).concat(written).sort().at(-1), newer: new Date(NOW).toISOString().slice(0, 10) };
  return { s, x, set, gone, end, mid, last, said, recent, errors, frozen };
}
describe('S-038 J2, something newer', { concurrency: 1 }, () => {
  for (const c of CASES.filter((y) => y.name.includes(only))) test(`J2: ${c.name}`, { timeout: 300000 }, async (t) => {
    const r = await run(c); const ok = checkedOf(r.mid); const near = [...r.mid.values()].filter(r.recent); t.diagnostic(`${ok.length} confirmed, ${ok.filter(r.recent).length} of ${near.length} of the newest two weeks`);
    assert.deepEqual(judge(r.mid, r.end), [], 'confirmed, and otherwise in the full reading'); assert.deepEqual(strays(r.last, r.end, c.frozen), [], 'the steps once all is in');
    assert.deepEqual(ok.filter((x) => !r.recent(x)).map((x) => x.id), [], 'steps from before the newest two weeks');
    if (r.frozen) { t.diagnostic(`frozen in the full reading: ${r.frozen.now.join(', ')}; the last day any spec was frozen on: ${r.frozen.last}`); assert.deepEqual(r.frozen.now, r.frozen.was, 'a spec frozen again keeps the day it was first frozen'); assert.ok(r.frozen.last < r.frozen.newer, 'the last day any spec was frozen on lies before the newer commits, so AC3 doesn\'t keep them grey'); }
    if (c.gone) { assert.ok(r.gone.length > 1 && r.gone.every((id) => !r.end.has(id)), 'the setting: the list has both of the spec\'s steps, and the full reading neither'); assert.deepEqual(r.gone.filter((id) => !r.mid.has(id)), [], 'must stay, in grey, while the rest is checked'); assert.deepEqual(ok.filter((x) => r.gone.includes(x.id)).map((x) => x.id), [], 'gone from the full reading, and confirmed'); }
    if (c.all) { assert.equal(ok.length, 0, `every step should stay grey: ${ok.length} have lost it, ${ok[0] && ok[0].id} first`); assert.doesNotMatch(r.said, FIRST, 'it says the newest steps are checked'); return; }
    if (c.stays) { const f = c.stays(r.s, r.x); const l = [...r.end.keys()].filter(f); assert.ok(l.length, 'the setting: the full reading has no such step'); assert.deepEqual(ok.filter((x) => f(x.id)).map((x) => x.id), [], 'must stay grey'); }
    const share = near.length ? ok.filter(r.recent).length / near.length : 0; if (c.most) assert.ok(share >= 0.9, `${Math.round(share * 100)}% of the newest two weeks' steps confirmed, not 9 in 10`); else if (c.frees !== false) assert.ok(share >= 0.5, `${Math.round(share * 100)}% of the newest two weeks' steps confirmed, not half`);
  });
});
