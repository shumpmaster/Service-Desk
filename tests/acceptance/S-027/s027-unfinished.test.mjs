// S-027 AC4, as L-0157 reads it: "a list it may use" is one read whole or drawn from a set. A phone that holds an
// unfinished read of a project is brought up as a new device is: it asks for the ready-made list and draws that. On
// 23 December 2026 the owner's phone held such a read and never asked, so Service-Desk stood for 24 minutes and more with
// undated rows, its phase "Checking" and no map. Check author, from the spec and the ruling. Red on main at 69906540.
//
// S027_UNFINISHED=none runs the same checks on a phone that holds nothing: they pass on that desk. =undated adds a row with no date for a moment: caught;
// =mixed adds one with a date, =loses throws the kept read away, =forgets empties the phone between the guard's openings: each caught (README.md).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, P, NOW, HOUR, head, sleep, history, any, part, release, not } from './s027-world.mjs';
import { UNFINISHED, heldRead, putStore, dropStore, takeStore, watchList, extraRow } from './s027-unfinished.mjs';

const START = NOW + 14 * HOUR; // the next morning
const PROOF = process.env.S027_UNFINISHED || ''; const NONE = /^(none|undated|mixed|loses)$/.test(PROOF);
const EXTRA = { undated: 'Review · time not recorded', mixed: 'Review · Done · 10 Dec, 6:00 pm' }[PROOF];
const lists = (w) => w.ready().filter((c) => c.query.part === 'list' && String(c.query.project).endsWith(`/${SD}`));
const reads = (w) => w.desk.calls.filter((c) => /\/api\/(poll|blobs)$/.test(c.path) && c.body && String(c.body.project || '').endsWith(`/${SD}`));
const full = (s) => s.page.evaluate(() => window.__list()); const painted = (s) => s.page.evaluate(() => window.__painted);
// The owner's phone: the unfinished read kept, and main two commits further on since.
async function owners(t, o = {}) {
  const w = await world(t, { start: START, ...o }); assert.equal(heldRead.filesAt, head(w.sd), 'the kept read is not of this sample: s027-unfinished-read.json must be made again (s027-unfinished.mjs)');
  w.push(SD, 2); const p = await w.phone(); await p.context.addInitScript(watchList); if (EXTRA) await p.context.addInitScript(extraRow, EXTRA); if (!NONE) await putStore(p, w.desk.url, o.store || UNFINISHED); return { w, p };
}
// What a new phone ends with in the same world.
async function newPhone(w) { const p = await w.phone(); await p.context.addInitScript(watchList); const s = await p.open(P(SD)); await s.listed(30000); await s.until('it whole', () => full(s).then((x) => !whole(x).length), 100000); await s.settled(); const o = await full(s); await p.close(); return o; }
// The rows the set itself gives: a new phone's first, while GitHub answers nothing but for the file.
async function setsRows(w) { const free = w.gh.hold(not(release)); const p = await w.phone(); await p.context.addInitScript(watchList); const s = await p.open(P(SD)); await s.greyed(15000); const f = (await painted(s)).find((x) => x.ids.length); await p.close(); free(); return f.ids; }
// Nothing the phone holds is read from GitHub again: its commits, its files' texts and the histories it has.
function notAgain(w) {
  if (NONE && PROOF !== 'loses') return; const asked = w.gh.log.filter((e) => e.repo === SD).map((e) => decodeURIComponent(e.url)); const dated = Object.keys(heldRead.adding || {}); assert.ok(dated.length >= 5);
  assert.deepEqual(Object.keys(heldRead.texts).filter((sha) => asked.some((u) => u.includes(`/git/blobs/${sha}`))), [], 'texts the phone holds were read again'); assert.deepEqual(asked.filter((u) => new RegExp(`/commits\\?sha=${heldRead.filesAt}`).test(u) && !/[?&]path=/.test(u)), [], 'the commits the phone holds were read again');
  assert.deepEqual(dated.filter((f) => asked.some((u) => /\/commits\?/.test(u) && u.includes(`path=${f}&`) && u.includes(heldRead.filesAt))), [], 'histories the phone holds were read again');
}
const whole = (o) => { const e = []; if (!o.ids.length) e.push('no rows'); if (o.undated.length) e.push(`rows with no date: ${o.undated.join(' | ')}`); if (/Checking/.test(o.phase)) e.push(`its phase reads "${o.phase}"`); const l = o.levels.filter((x) => /Checking/.test(x)); if (l.length) e.push(`still "Checking": ${l.join(' | ')}`); if (!o.map) e.push('no branch map'); return e; };
const same = (a, b, what) => { assert.deepEqual(a.ids, b.ids, `${what}: not a new phone's rows`); assert.deepEqual(a.levels, b.levels, `${what}: not a new phone's phases and milestones`); assert.equal(a.phase, b.phase, `${what}: not a new phone's phase`); assert.equal(a.map, b.map, `${what}: not a new phone's map`); };

describe('S-027 AC4, L-0157: an unfinished read is no list to use', { concurrency: 2 }, () => {
  test('a good set on offer: it is asked for before any other read, its rows show within 3.5 seconds, and no undated row is ever drawn; phases, milestones and map come, and stand after a reload', async (t) => {
    // GitHub's own delays (AC1), on the phone's own clock: 600 ms for the file, 400 for any other call. The milestones not begun
    // are known with the plan, which may take the next minute's calls
    const { w, p } = await owners(t, { speed: 1, onCall: async (c) => { await sleep(c.path === '/api/ready' ? 600 : 400); } }); const set = await w.putSet(SD); const t0 = w.now(); const s = await p.open(P(SD));
    await s.listed(60000).catch(() => {}); assert.ok(lists(w).length, `the ready-made list was never asked for; after ${Math.round((w.now() - t0) / 1000)} s: ${whole(await full(s)).join('; ')}`);
    const first = reads(w)[0]; assert.ok(!first || first.at >= lists(w)[0].at, 'another read of the project was asked for before the first part'); const f = await painted(s);
    const bad = f.filter((x) => x.undated.length); assert.deepEqual(bad.slice(0, 1).map((x) => x.undated), [], 'rows with no date were drawn'); const rows = f.find((x) => x.ids.length); assert.ok(rows, 'no row was drawn'); assert.ok(rows.t - t0 <= 3500, `the rows came after ${((rows.t - t0) / 1000).toFixed(1)} s, not 3.5`); assert.equal(rows.grey, true, 'its first rows were not greyed'); const first0 = rows.ids;
    assert.ok(w.ready().some((c) => c.query.part === 'reads' && c.query.commit === set.commit), 'its second part was never asked for');
    await s.until('it whole', () => full(s).then((x) => !whole(x).length), 100000).catch(() => {}); await s.settled(); const a = await full(s); assert.deepEqual(whole(a), []); assert.equal(a.grey, false); await sleep(1500);
    const n = lists(w).length; await s.page.reload({ waitUntil: 'commit' }); await s.until('the kept rows', (o) => o.ids.length > 0, 5000); await s.listed(30000); await s.until('it whole', () => full(s).then((x) => !whole(x).length), 100000).catch(() => {}); await s.settled(); const b = await full(s);
    assert.deepEqual(whole(b), []); same(b, a, 'after the reload'); assert.deepEqual((await painted(s)).filter((x) => x.undated.length).slice(0, 1).map((x) => x.undated), [], 'rows with no date were drawn after the reload'); assert.equal(lists(w).length, n, 'the first part was asked for again, though the phone now holds its list'); same(a, await newPhone(w), 'the owner\'s phone'); assert.deepEqual(p.errors, []); assert.deepEqual(first0, await setsRows(w), 'the first rows drawn are not the set\'s own');
  });

  test('home opened first, then the project tapped: the same', async (t) => {
    const { w, p } = await owners(t, { speed: 10 }); await w.putSet(SD); const s = await p.open('#/t/'); await s.until('the project on home', (o) => /Service-Desk/.test(o.text) && o.badge); await s.wait(30000); assert.equal(lists(w).length, 1, 'home, with no list to use here, asks for the first part once (S-036 AC7)');
    await s.go(P(SD)); await s.listed(20000).catch(() => {}); assert.ok(lists(w).length, `the ready-made list was never asked for: ${whole(await full(s)).join('; ')}`); await s.until('it whole', () => full(s).then((x) => !whole(x).length), 15000).catch(() => {}); await s.settled(); assert.deepEqual(whole(await full(s)), []); assert.deepEqual((await painted(s)).filter((x) => x.undated.length).slice(0, 1).map((x) => x.undated), [], 'rows with no date were drawn'); assert.equal(lists(w).length, 1, 'the page asked again for the first part home had'); same(await full(s), await newPhone(w), 'the owner\'s phone');
  });

  test('a read this desk itself left unfinished, no set being there then: once there is one, the next opening asks for it', async (t) => {
    const hist = (e) => e.repo === SD && /\/commits\?/.test(e.url) && /[?&]path=/.test(e.url); const w = await world(t, { start: START, speed: 10 }); let n = 0; const free = w.gh.hold((e) => { if (!hist(e)) return false; n += 1; return n > 20; });
    const p = await w.phone(); await p.context.addInitScript(watchList); for (let i = 0; i < 2; i += 1) { const s = await p.open(P(SD)); await s.wait(100000); await s.hide(true); await sleep(400); if (i) { const k = Object.values((await takeStore(s.page)).db['desk-page-reads'].stores.reads).map(([, v]) => v).find((v) => v.files && v.filesAt === head(w.sd)); assert.ok(k && Object.keys(k.adding || {}).length < Object.keys(k.files).length, 'the setting: the phone holds no unfinished read'); } await s.page.close(); }
    free(); await w.putSet(SD); if (NONE) await dropStore(p, w.desk.url); const m = lists(w).length; const s = await p.open(P(SD)); await s.listed(20000).catch(() => {}); const a = lists(w).slice(m); assert.ok(a.length, `the ready-made list was never asked for: ${whole(await full(s)).join('; ')}`); assert.equal(a[0].status, 200); await s.until('it whole', () => full(s).then((x) => !whole(x).length), 15000).catch(() => {}); await s.settled(); assert.deepEqual(whole(await full(s)), []); assert.deepEqual((await painted(s)).filter((x) => x.undated.length).slice(0, 1).map((x) => x.undated), [], 'rows with no date were drawn'); same(await full(s), await newPhone(w), 'the phone');
  });

  test('a read that gave up on some files, GitHub having refused their histories three times: it is unfinished too, so once there is a set the next opening asks for it', async (t) => {
    const w = await world(t, { start: START, speed: 10 }); const files = ['research/Q-110-memo.md', 'reviews/S-001/plan.md']; const asked = () => files.map((f) => w.gh.log.filter(history(SD, f)).length); const stop = w.gh.fail(any(...files.map((f) => history(SD, f))), { left: 1e9, status: 502 });
    const p = await w.phone(); await p.context.addInitScript(watchList); const u = await p.open(P(SD)); await u.until('the desk giving up on them', () => full(u).then((x) => x.ids.length > 0 && x.grey === false && asked().every((n) => n >= 3)), 60000); await u.wait(20000); await u.hide(true); await sleep(500);
    const k = Object.values((await takeStore(u.page)).db['desk-page-reads'].stores.reads).map(([, v]) => v).find((v) => v.files); assert.ok(k && k.keptAt && files.every((f) => k.files[f] && !k.adding[f]), 'the setting: the phone holds no read that gave up'); await u.page.close(); stop();
    await w.putSet(SD); w.push(SD, 2); if (NONE) await dropStore(p, w.desk.url); if (EXTRA) await p.context.addInitScript(extraRow, EXTRA); const m = lists(w).length; const s = await p.open(P(SD)); await s.listed(20000).catch(() => {}); const a = lists(w).slice(m); assert.ok(a.length, 'the ready-made list was never asked for: the read that gave up was taken for a list'); assert.equal(a[0].status, 200);
    await s.until('it whole', () => full(s).then((x) => !whole(x).length), 15000).catch(() => {}); await s.settled(); assert.deepEqual(whole(await full(s)), []); assert.deepEqual((await painted(s)).filter((x) => x.undated.length).slice(0, 1).map((x) => x.undated), [], 'rows with no date were drawn'); same(await full(s), await newPhone(w), 'the phone');
  });

  test('its guard: a phone that drew its list from a set, with one newer file GitHub never gives, does not ask for the set again at each opening', async (t) => {
    const w = await world(t, { start: START, speed: 10 }); await w.putSet(SD); const file = 'research/Q-190-memo.md'; w.commit(SD, { [file]: '# Memo Q-190\n\nA sample memo.\n' }, 'Add sample memo 90'); const never = history(SD, file); w.gh.fail(never, { left: 1e9, status: 502 }); const tries = () => w.gh.log.filter(never).length;
    const p = await w.phone(); await p.context.addInitScript(watchList); let s = await p.open(P(SD)); await s.until('its rows', () => full(s).then((x) => x.ids.length > 0), 15000); await s.until('the desk giving up on the file', () => tries() >= 3, 60000); await s.wait(30000); assert.equal(lists(w).filter((c) => c.status === 200).length, 1, 'the setting: its list did not come from the set');
    for (const n of ['second', 'third', 'fourth']) { await s.hide(true); await sleep(500); await s.page.close(); if (PROOF === 'forgets') await dropStore(p, w.desk.url); const m = lists(w).length; s = await p.open(P(SD)); await s.until('its rows', () => full(s).then((x) => x.ids.length > 0), 15000); await s.wait(60000); assert.equal(lists(w).length - m, 0, `the ${n} opening asked for the set again`); }
  });

  for (const how of ['is refused', 'never lands']) test(`the only set on offer ${how}: what the phone had read is kept and used (AC5), none of it asked for again, and it ends whole`, async (t) => {
    const { w, p } = await owners(t, { speed: 10 }); const set = await w.putSet(SD, how === 'is refused' ? { put: { list: { digest: `sha256:${'0'.repeat(64)}` } } } : {}); const free = how === 'never lands' ? w.gh.hold(part(w, SD, set.commit, 'list')) : () => {};
    let s = await p.open(P(SD)); await s.wait(15000); assert.ok(lists(w).length, 'the ready-made list was never asked for'); await s.hide(true); await sleep(500); await s.page.close(); // closed while the set is still out: what was read outlives that too
    s = await p.open(P(SD)); await s.listed(60000); await s.until('it whole', () => full(s).then((x) => !whole(x).length), 15000).catch(() => {}); await s.settled(); assert.deepEqual(whole(await full(s)), []); notAgain(w); const a = await full(s); same(a, await newPhone(w), 'the owner\'s phone'); free();
  });

  test('no set to be had: the desk\'s own read goes on from where it stood, asks for nothing the phone holds, and ends whole', async (t) => {
    const { w, p } = await owners(t, { speed: 10 }); const s = await p.open(P(SD)); await s.listed(60000); await s.until('it whole', () => full(s).then((x) => !whole(x).length), 15000).catch(() => {}); await s.settled(); assert.ok(lists(w).length, 'it never asked whether there is a set'); assert.deepEqual(whole(await full(s)), []);
    notAgain(w); same(await full(s), await newPhone(w), 'the owner\'s phone');
  });
});
