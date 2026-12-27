// S-033 AC2 to AC4 and J1, on the phone: which form of the records the page asks for, what it checks before anything
// rests on the packed one, and what it does when that can't be had. The test browser is lent an opener (s033d-opener.mjs).
// Check author, from specs/S-033.md (frozen 2026-12-24), before any work exists. Red today because the page never asks
// for the packed file.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { packedWorld, putPacked, pack, recordsOf } from './s033d-packed.mjs';
import { ML, PO, SD, OWNER, P, sleep, stopRead, ofRepo } from './s033d-world.mjs';
import { strings, gitBlob } from '../S-027/s027-set.mjs';

const GOOD = '2026-12-20T15:05:00Z'; const BAD = '2026-12-20T17:42:00Z'; const GOODLINE = /9:05 am/; // the two sets' times, in Chicago
const forms = (w, repo) => w.asked(repo).map((a) => `${a.packed ? 'packed' : 'today\'s'} asked, ${a.got} sent`);
const once = async (w, what, f, ms = 12000) => { const end = Date.now() + ms; for (;;) { const x = f(); if (x) return x; if (Date.now() > end) throw new Error(`never saw: ${what}; the records: ${forms(w).join('; ') || 'not asked for'}`); await sleep(20); } };
const opened = (s) => s.page.evaluate(() => window.__s033dOpened);

describe('S-033, the page', { concurrency: 3 }, () => {
  // join-test: S-033/J1
  test('J1: a phone that can open the packed file asks for it, opens it and ends its grey on it; today\'s file is never sent', async (t) => {
    const w = await packedWorld(t); const set = await w.putSet(ML); const a = putPacked(w.gh, ML, set); w.push(ML, 1); const s = await w.open(P(ML)); await s.greyed(); await s.listed(15000);
    assert.deepEqual(forms(w), ['packed asked, packed sent']); const o = await opened(s); assert.equal(o.length, 1, 'opened once'); assert.equal(o[0].bytes, a.bytes.length); assert.equal(w.asked()[0].commit, set.commit); assert.ok((await s.look()).text.includes('newer'), 'what is newer than the set is read in'); assert.deepEqual(w.device.errors, []);
  });
  test('a guard: a phone that can\'t open the packed file asks for today\'s, as today, and its grey goes', async (t) => {
    const w = await packedWorld(t, { opens: false }); putPacked(w.gh, ML, await w.putSet(ML)); const s = await w.open(P(ML)); await s.greyed(); await s.listed(15000); assert.deepEqual(forms(w), ['today\'s asked, today\'s sent']);
  });
  test('the set has no packed file: today\'s comes on the same request, with no second one', async (t) => {
    const w = await packedWorld(t); await w.putSet(ML); const s = await w.open(P(ML)); await s.greyed(); await s.listed(15000); assert.deepEqual(forms(w), ['packed asked, today\'s sent']); assert.deepEqual(await opened(s), []);
  });
  test('J1: an older server refuses the new question: the page asks once more without it, at once, and the grey goes', async (t) => {
    const w = await packedWorld(t, { old: true, speed: 3 }); putPacked(w.gh, ML, await w.putSet(ML)); const s = await w.open(P(ML)); await s.greyed(); await s.listed(20000); const l = w.line.of('list'); const near = ([a, b], what) => assert.ok(b.at - a.at < 6000, `${what} asked for again after ${Math.round((b.at - a.at) / 1000)} s`); // S-037 AC6: the list is asked for packed too, so it meets that server first
    assert.deepEqual(l.map((a) => [a.query.packed || 'plain', a.status]), [['1', 400], ['plain', 200]], 'the list'); near(l, 'the list'); const f = forms(w); if (f.length > 1) { assert.deepEqual(f, ['packed asked, 400 sent', 'today\'s asked, today\'s sent']); near(w.asked(), 'the records'); } else assert.deepEqual(f, ['today\'s asked, today\'s sent']);
  });
  test('it lands with the right fingerprint but won\'t open: today\'s file of the same set is asked for, the rows stay, and no packed one is asked for again in that opening', async (t) => {
    const w = await packedWorld(t); const set = await w.putSet(ML); const good = pack(recordsOf(set)); putPacked(w.gh, ML, set, { bytes: good.subarray(0, Math.floor(good.length / 2)) }); putPacked(w.gh, PO, await w.putSet(PO)); const s = await w.open(P(ML)); await s.greyed(); await s.listed(15000);
    assert.deepEqual(forms(w), ['packed asked, packed sent', 'today\'s asked, today\'s sent']); assert.deepEqual(w.asked().map((a) => a.commit), [set.commit, set.commit]); assert.equal(w.line.of('list').length, 1); const f = await s.frames(); assert.ok(f.slice(f.findIndex((x) => x.ids.length)).every((x) => x.ids.length), 'the rows were taken away');
    await s.go(P(PO)); await s.until('the other project\'s list, no longer greyed', (o) => (o.project || '').endsWith(PO) && o.ids.length && o.grey === false, 15000); assert.deepEqual(forms(w, PO), ['today\'s asked, today\'s sent'], 'asked for a packed file again in the same opening');
  });

  // Refused: its rows go, and the next newest set takes their place. The refused set's list ends with a memo of its own.
  const text = (f) => (set, w) => { const o = JSON.parse(recordsOf(set)); return { bytes: pack(JSON.stringify(f(o, w) || o)) }; };
  const change = (keep) => text((o, w) => { const sha = w.blobOf(ML, 'research/Q-103-memo.md'); let was = null; strings(o, (x) => { if (was === null && gitBlob(x) === sha) was = x; }); assert.ok(was, 'the setting: the records hold that memo'); const bad = was.replace('sample', 'simple'); const j = JSON.stringify(o).split(JSON.stringify(was)).join(JSON.stringify(bad)); return JSON.parse(keep ? j : j.split(sha).join(gitBlob(bad))); });
  for (const [why, damage] of Object.entries({
    'its bytes don\'t match GitHub\'s SHA-256 of that very file': () => ({ digest: `sha256:${'1'.repeat(64)}` }),
    'cut short on the way, so that its fingerprint is wrong and it won\'t open either': (set) => { const b = pack(recordsOf(set)); return { bytes: b.subarray(0, b.length >> 1), digest: `sha256:${createHash('sha256').update(b).digest('hex')}` }; },
    'it opens, but isn\'t JSON': () => ({ bytes: pack('{"project":') }),
    'it is another project\'s': text((o) => { o.project = `${OWNER}/${PO}`; }), 'it is another commit\'s': text((o) => { o.commit = 'b'.repeat(40); }), 'it is of another run than GitHub\'s record names': (set) => ({ label: `1${set.run} ${set.at}` }),
    'a text in it doesn\'t match its own fingerprint': change(true), 'a text in it isn\'t the one main\'s tree holds': change(false),
  })) test(`${why}: the set is refused, its rows are taken away and the next newest set takes their place; its other file is not tried`, async (t) => {
    const w = await packedWorld(t); putPacked(w.gh, ML, await w.putSet(ML, { at: GOOD })); const last = w.commit(ML, { 'research/Q-199-memo.md': '# Sample memo 199: the last one\n\nMilestone: M1\n' }, 'Add the last memo'); const bad = await w.putSet(ML, { at: BAD }); putPacked(w.gh, ML, bad, damage(bad, w)); const free = w.gh.hold(ofRepo(ML, /\/compare\//));
    const s = await w.open(P(ML)); await s.greyed(); await once(w, 'the packed file asked for', () => w.asked().some((a) => a.packed && a.commit === bad.commit)); await s.until('the older, good set in its place', (o) => o.grey && GOODLINE.test(o.asOf || '') && !o.ids.some((i) => i.includes(last)), 9000);
    assert.deepEqual(w.asked().filter((a) => a.commit === bad.commit).map((a) => a.got), ['packed'], 'the refused set\'s other file was tried'); const f = await s.frames(); assert.ok(!f.some((x) => x.grey === false && x.ids.some((i) => i.includes(last))), 'the refused list lost its grey'); free(); await s.listed(15000);
  });

  // The grey goes on the same three conditions as today, never sooner (S-027 AC2).
  test('the packed records have not landed: the list stays greyed, though all else is in; then the grey goes', async (t) => {
    // They come in 15 pieces, one every 4 seconds: never quiet long enough for a right page to ask for them again.
    const w = await packedWorld(t, { plan: (a) => (a.part === 'reads' ? { at: Array.from({ length: 15 }, (_, i) => 4 * (i + 1)) } : null) }); const set = await w.putSet(ML); putPacked(w.gh, ML, set); w.push(ML, 1); const s = await w.open(P(ML)); await s.greyed(); const a = await once(w, 'the packed file asked for', () => w.line.asks.find((x) => x.part === 'reads' && x.query.packed === '1')); await s.wait(20000);
    const o = await s.look(); assert.equal(a.done, null, 'the setting: the records were all in'); assert.equal(o.grey, true, 'the grey went'); await s.listed(25000); const f = (await s.frames()).filter((x) => x.project && x.ids.length); const off = f.find((x) => x.grey === false); assert.ok(a.done !== null && off.t + (w.now() - w.device.now()) > a.done - 1000, 'the grey went for a moment before they were in'); assert.deepEqual(forms(w), ['packed asked, packed sent']);
  });
  for (const [what, held] of Object.entries({ 'what is newer on main is still being read': () => ofRepo(ML, /\/compare\//), 'a newer record\'s text is still being read': (w) => (e) => `${e.url} ${e.body || ''}`.includes(w.blobOf(ML, 'research/newer-1-memo.md')), 'the stop record is not read yet': (w) => stopRead(w) })) {
    test(`${what}: the list stays greyed, though all else is in; then the grey goes`, async (t) => {
      const w = await packedWorld(t); putPacked(w.gh, ML, await w.putSet(ML)); w.push(ML, 1); const free = w.gh.hold(held(w)); const s = await w.open(P(ML)); await s.greyed(); await once(w, 'the packed file asked for', () => w.asked().some((x) => x.packed) || w.line.asks.some((x) => x.part === 'reads' && x.query.packed === '1')); await s.wait(20000);
      assert.equal((await s.look()).grey, true, 'the grey went'); assert.ok((await s.frames()).filter((x) => x.project && x.ids.length).every((x) => x.grey), 'the grey went for a moment'); free(); await s.listed(25000); assert.deepEqual(forms(w), ['packed asked, packed sent']);
    });
  }
  test('Service-Desk too: the packed records, its waiting steps and its newer records, and the grey goes', async (t) => { const w = await packedWorld(t); putPacked(w.gh, SD, await w.putSet(SD)); w.push(SD, 3); const s = await w.open(P(SD)); await s.greyed(); await s.listed(20000); assert.deepEqual(forms(w, SD), ['packed asked, packed sent']); });
});
