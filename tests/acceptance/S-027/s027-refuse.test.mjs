// S-027 AC5 and J2's checks: a set that cannot be had or trusted. No row of a refused list is ever painted, or it is
// taken away; the next newest set is tried; with none, today's reading starts and says how long it can take; and a file
// that comes late still wins. Check author, from the frozen spec, before any work exists. Red today because no page
// asks for a set.
//
// Each bad set is made by the desk's own maker and then damaged. The bad one stands at main's head, and its list ends
// with a memo the older, good one has not got, so any painted frame shows which list a row came from.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { world, SD, ML, PO, OWNER, P, E, part, release, not, ofRepo, stopRead, listLines, sleep, STOP_FILE, stopRecord, git } from './s027-world.mjs';
import { changed, strings, gitBlob } from './s027-set.mjs';

const GOOD = '2026-12-20T15:05:00Z'; const BAD = '2026-12-20T17:42:00Z';
const BADLINE = /11:42 am/; const GOODLINE = /9:05 am/;
const LAST = 'the last memo, which only the refused set holds';
// A project with a good set behind main's head and a damaged one at it.
async function two(t, damage, o = {}) {
  const w = await world(t, { speed: 10, ...o.world }); const repo = o.repo || ML;
  if (o.good !== false) w.good = await w.putSet(repo, { at: GOOD });
  w.lastSha = w.commit(repo, { 'research/Q-199-memo.md': `# Sample memo 199: ${LAST}\n\nMilestone: M1\n` }, `Add ${LAST}`);
  const s = await w.makeSet(repo, { at: BAD }); w.bad = s; const d = await damage(s, w); w.gh.putSet(repo, { ...s, ...(d.set || {}) }, { at: Date.parse(BAD), list: d.list, reads: d.reads }); w.repo = repo; return w;
}
const badRow = (w, f) => f.ids.some((id) => id.includes(w.lastSha));
const painted = async (s) => (await s.frames()).filter((f) => f.project && f.ids.length);
// A second part whose text no longer matches its own fingerprint, and one whose text and fingerprint agree with each
// other but not with main's tree.
function breakText(set, sha, keepSha) {
  return changed(set, 'reads', (o) => {
    if (set.placeholder) return { ...o, broken: true };
    const text = textOf(o, sha); assert.ok(text !== null, `the second part holds the text of ${sha}, under its fingerprint`);
    const bad = text.replace('sample', 'simple'); const j = JSON.stringify(o).split(JSON.stringify(text)).join(JSON.stringify(bad)); return JSON.parse(keepSha ? j : j.split(sha).join(gitBlob(bad)));
  });
}
function textOf(o, sha) { let t = null; strings(o, (x) => { if (t === null && gitBlob(x) === sha) t = x; }); return t; }

const listAsks = (w) => w.ready().filter((c) => c.query.part === 'list').map((c) => c.at);
const gaps = (a) => a.slice(1).map((x, i) => Math.round((x - a[i]) / 100) / 10);

describe('S-027 AC5', { concurrency: 3 }, () => {
    const FIRST = {
    'a first part that is not a gzipped file': (s) => ({ set: { list: Buffer.from('not a list') } }),
    'a first part that is not JSON inside': (s) => ({ set: { list: zlib.gzipSync('{"project":') } }),
    'a first part cut short': (s) => ({ set: { list: s.list.subarray(0, Math.floor(s.list.length / 2)) } }),
    'a first part of another project': (s) => ({ set: { list: changed(s, 'list', (o) => { o.project = `${OWNER}/${PO}`; }).list } }),
    'a first part of another version': (s) => ({ set: { list: changed(s, 'list', (o) => { o.version += 1; }).list } }),
    'a first part made at another commit than its name says': (s) => ({ set: { list: changed(s, 'list', (o) => { o.commit = 'a'.repeat(40); }).list } }),
    'a first part whose run is not the one GitHub\'s record names': (s) => ({ list: { label: `1${s.run} ${s.at}` } }),
    'a first part made at another time than GitHub\'s record names': (s) => ({ list: { label: `${s.run} 2026-12-20T17:41:00Z` } }),
    'bytes that do not match GitHub\'s SHA-256': () => ({ list: { digest: `sha256:${'0'.repeat(64)}` } }),
    'a file GitHub records no SHA-256 for': () => ({ list: { digest: null } }),
    'a file put up by someone other than the job\'s account': () => ({ list: { uploader: { login: OWNER, id: 7, type: 'User' } } }),
    'a file that only looks like the job\'s: a user named like it': () => ({ list: { uploader: { login: 'github-actions', id: 8, type: 'User' } } }),
  };
  for (const [name, damage] of Object.entries(FIRST)) {
    test(`${name}: no row of it is painted, and the next newest set is drawn`, async (t) => {
      const w = await two(t, damage); const free = w.gh.hold(not(release)); const s = await (await w.phone()).open(P(w.repo)); const o = await s.greyed();
      assert.ok(!badRow(w, o)); assert.match(o.asOf || '', GOODLINE); for (const f of await painted(s)) { assert.ok(!badRow(w, f), 'a row of the refused list was painted'); assert.doesNotMatch(f.asOf || '', BADLINE); }
      free(); await s.until('main\'s last memo, read from GitHub', (x) => x.grey === false && x.text.includes(LAST), 15000);
      if (name.includes('cut short')) { const l = await listLines(s); assert.equal(l.length, 1, 'one "list" line in the device\'s log'); assert.ok(JSON.stringify(l[0].refused || '').includes(w.bad.commit), `the refusal is in the device's log: ${JSON.stringify(l[0])}`); }
    });
  }
  const LATER = {
    'a second part with a text that does not match its own fingerprint': async (s, w) => ({ set: { reads: breakText(s, w.blobOf(ML, 'research/Q-103-memo.md'), true).reads } }),
    'a second part whose text main\'s tree does not hold at that path': async (s, w) => ({ set: { reads: breakText(s, w.blobOf(ML, 'research/Q-103-memo.md'), false).reads } }),
    'a second part of another commit': async (s) => ({ set: { reads: changed(s, 'reads', (o) => { o.commit = 'b'.repeat(40); }).reads } }),
    'a second part of another run than GitHub\'s record names': async (s) => ({ reads: { label: `1${s.run} ${s.at}` } }),
    'a second part whose bytes do not match GitHub\'s SHA-256': async () => ({ reads: { digest: `sha256:${'1'.repeat(64)}` } }),
    'a set the stop record names': async (s, w) => { w.commit(SD, { [STOP_FILE]: stopRecord({ withdrawn: [{ project: `${OWNER}/${ML}`, version: s.version, commit: s.commit }] }) }, 'Withdraw a list'); return {}; },
  };
  const taken = async (w, s) => {
    await s.greyed(); await s.until('the older, good set in its place', (o) => o.grey && !badRow(w, o) && GOODLINE.test(o.asOf || ''), 9000);
    const f = await painted(s); assert.ok(!f.some((x) => badRow(w, x) && x.grey === false && !GOODLINE.test(x.asOf || '') && f.indexOf(x) < f.findIndex((y) => GOODLINE.test(y.asOf || ''))), 'the refused list lost its grey');
  };
  for (const [name, damage] of Object.entries(LATER)) {
    test(`${name}: its rows are taken away and the next newest set takes their place`, async (t) => {
      const w = await two(t, damage); const free = w.gh.hold((e) => e.repo === ML && /\/compare\//.test(e.url)); const s = await (await w.phone()).open(P(ML)); await taken(w, s); free();
      await s.until('the list whole, its last memo read from GitHub', (o) => o.grey === false && o.text.includes(LAST), 15000);
    });
  }
  test('main no longer holds the set\'s commit: its rows are taken away, and the lost record never comes back', async (t) => {
    const w = await two(t, async () => ({})); const back = git(w.samples[ML].dir, ['rev-parse', 'main~1']).trim(); w.gh.rewrite(ML, back); w.commit(ML, { 'research/Q-198-memo.md': '# Sample memo 198\n\nMilestone: M1\n' }, 'Add another memo in its place'); const free = w.gh.hold(not(release)); const s = await (await w.phone()).open(P(ML)); await s.greyed(); assert.match((await s.look()).asOf || '', BADLINE); free();
    await s.until('the good set, or the list read from GitHub', (o) => o.ids.length > 0 && !badRow(w, o), 12000); await s.listed(15000); const o = await s.settled(); assert.ok(!o.text.includes(LAST));
  });

  // asking again
  test('a failed request for the first part is made again at once, then every 15 seconds; none while the page is hidden', async (t) => {
    const w = await world(t, { speed: 5, onCall: (r) => (r.path === '/api/ready' ? { status: 502 } : null) }); const s = await (await w.phone()).open(P(ML)); await sleep(6000);
    const a = listAsks(w); assert.ok(a.length >= 3, `asked ${a.length} time(s) in 30 seconds`); const ran = Math.max(a[0], ...w.desk.files.filter((f) => /\.js$/.test(f.path)).map((f) => f.done)); assert.ok(a[1] - ran < 5000, `the second ask came ${Math.round(a[1] - ran)} ms after the page could make it`); const g = gaps(a)[1]; assert.ok(g >= 13 && g <= 19, `the third came ${g} s after the second`);
    await s.hide(true); await sleep(150); const n = listAsks(w).length; await sleep(5000); assert.equal(listAsks(w).length, n, 'asked while hidden');
  });
  test('GitHub refuses the part for its rate limit: the page waits the time GitHub names', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(ML); const stop = w.gh.fail((e) => release(e) && e.repo === ML, { left: 1e9, status: 429, headers: { 'retry-after': '24' }, message: 'You have exceeded a secondary rate limit' }); await (await w.phone()).open(P(ML)); const till = async (n, ms) => { const end = Date.now() + ms; while (listAsks(w).length < n && Date.now() < end) await sleep(30); }; await till(1, 9000); await till(2, 12000); stop();
    const g = gaps(listAsks(w)); assert.ok(g.length >= 1, 'never asked again'); assert.ok(g[0] >= 23, `asked again after ${g[0]} s, though GitHub named 24`);
  });
  test('no set at all: today\'s reading starts at once, and its line says how long, by the project', async (t) => {
    await Promise.all([[SD, /over half an hour/], [ML, /about 5 minutes/], [PO, /about 5 minutes/]].map(async ([repo, how]) => {
      const w = await world(t, { speed: 5 }); const free = w.gh.hold((e) => e.repo === repo && /\/commits\?path=research/.test(e.url)); const s = await (await w.phone()).open(P(repo));
      const o = await s.until(`${repo}'s line`, (x) => /Reading every record/.test(x.text), 4000); const l = o.text.split('\n').find((x) => /Reading every record/.test(x)); assert.ok(l.startsWith(`Checking ${repo}… Reading every record, which can take`), l); assert.match(l, how); assert.equal(o.ids.length, 0); free(); await s.listed(40000);
    }));
  });
  test('the file lands late, over today\'s reading: the greyed list takes the line\'s place in one draw, at Now; the reading stops, and what it had read is not read again', async (t) => {
    const w = await world(t, { speed: 10 }); const set = await w.putSet(SD); const free = w.gh.hold(part(w, SD, set.commit, 'list')); const one = w.gh.hold(ofRepo(SD, /path=research%2FQ-124/)); const stop = w.gh.hold(stopRead(w)); const s = await (await w.phone()).open(P(SD)); await s.until('today\'s reading', (o) => o.reading, 9000);
    const end = Date.now() + 5000; while (w.gh.log.filter((e) => e.repo === SD && /path=research/.test(e.url)).length < 6 && Date.now() < end) await sleep(20); const hist = () => w.gh.log.filter((e) => e.repo === SD && /\/commits\?path=research/.test(e.url)); free();
    const o = await s.greyed(9000); assert.doesNotMatch(o.text, /Reading every record/); const f = await s.frames(); const i = f.findIndex((x) => x.ids.length); assert.ok(f.slice(i).every((x) => x.ids.length > 0), 'the list came in one draw'); assert.ok((await s.settled()).atNow, 'at Now');
    await sleep(600); const n = hist().length; one(); stop(); await s.listed(15000); assert.ok(hist().length - n <= 2, `today's reading went on: ${hist().length - n} more histories`);
    const blobs = w.gh.log.filter((e) => e.repo === SD && /\/git\/blobs\//.test(e.url)).map((e) => e.url); assert.deepEqual(blobs.filter((u, k) => blobs.indexOf(u) !== k), [], 'read twice');
  });
  test('the file lands late and the owner had asked for a step: the greyed list comes at that step', async (t) => {
    const w = await world(t, { speed: 10 }); const set = await w.putSet(SD); const free = w.gh.hold(part(w, SD, set.commit, 'list')); w.gh.hold(ofRepo(SD, /path=research%2FQ-124/)); w.gh.hold(stopRead(w)); const gate = `${OWNER}/${SD}/gate/queue/P-002-criteria-2.md`; const s = await (await w.phone()).open(E(SD, gate)); await s.until('today\'s reading', (o) => /Reading every record/.test(o.text), 9000); free(); await s.greyed(9000); const o = await s.settled(); assert.ok(o.at.some((a) => a.id === gate), JSON.stringify(o.at));
  });
  test('while today\'s reading runs the page asks for the file once a minute, and stops when that reading is done', async (t) => {
    const w = await world(t, { speed: 30 }); const free = w.gh.hold((e) => e.repo === ML && /path=research%2FQ-108/.test(e.url)); const s = await (await w.phone()).open(P(ML)); await sleep(9000); const a = listAsks(w); const g = gaps(a).slice(1); assert.ok(a.length >= 3, `asked ${a.length} time(s) in four and a half minutes`); for (const x of g) assert.ok(x >= 50, `asked ${x} s apart: ${g}`);
    free(); await s.listed(20000); const n = listAsks(w).length; await sleep(5000); assert.equal(listAsks(w).length, n, 'asked after the reading was done');
  });
  test('the first part lands after today\'s reading is done: the confirmed list stays as it is, never greyed and never replaced', async (t) => {
    const w = await world(t, { speed: 5 }); const set = await w.putSet(ML); const free = w.gh.hold(part(w, ML, set.commit, 'list')); const s = await (await w.phone()).open(P(ML)); const end = Date.now() + 6000; while (!w.ready().length && Date.now() < end) await sleep(20); const [ask] = w.ready(); assert.ok(ask, 'the first part was never asked for');
    const a = await s.listed(25000); assert.ok(w.now() - ask.at < 88000, `today's reading took ${Math.round((w.now() - ask.at) / 1000)} s, so the request had run out before it could land`); assert.equal(ask.done, null, 'the first part had landed already'); free(); await s.wait(30000);
    const f = await s.frames(); const after = f.slice(f.findIndex((x) => x.ids.length && x.grey === false)); assert.deepEqual(after.filter((x) => x.grey || x.asOf || !x.ids.length).map((x) => `${x.grey ? 'greyed' : 'not greyed'}, ${x.ids.length} rows, ${x.asOf}`), []); assert.deepEqual((await s.look()).ids, a.ids);
  });
  test('the second part does not come: the rows stay, greyed; its set gone from the release, the newest set takes the list\'s place in one draw', async (t) => {
    const w = await world(t, { speed: 10 }); const old = await w.putSet(ML, { at: GOOD, put: { only: 'list' } }); w.good = old; const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.wait(20000); let o = await s.look(); assert.equal(o.grey, true); assert.ok(o.ids.length > 0);
    w.lastSha = w.push(ML, 1); w.gh.dropSet(ML, old.commit); w.set2 = await w.putSet(ML, { at: BAD }); await s.until('the newest set\'s record', (x) => /newer.*memo 1/i.test(x.text), 9000); const f = await s.frames(); assert.deepEqual(f.slice(f.findIndex((x) => x.ids.length)).filter((x) => !x.ids.length).map((x) => x.hash), [], 'a blank between the two lists'); await s.listed(15000);
  });
});

// Two tests of the desk's own times, one after the other once the rest are done, on a clock only twice as fast as the
// wall's: a second the machine loses then counts as two, not five or ten. The limits are as they were (README.md).
const SLOW = 2;
describe('S-027 AC5, the times', { concurrency: 1 }, () => {
  test('the second part fails once, then takes a minute to come: it is asked for again at once and waited for, the grey goes, and no first part is asked for again', async (t) => {
    let failed = 0; const w = await world(t, { speed: SLOW, onCall: (r) => (r.path === '/api/ready' && r.query.part === 'reads' && !failed ? (failed = r.at, { status: 502 }) : null), pace: (r) => (r.path === '/api/ready' && r.query.part === 'reads' ? { pieces: 12, every: 5000 / SLOW } : null) });
    await w.putSet(ML); const s = await (await w.phone()).open(P(ML)); await s.greyed(); await s.listed(150000 / SLOW); const r = w.ready().filter((c) => c.query.part === 'reads');
    assert.ok(failed, 'the second part was never failed'); if (process.env.S027_TELL && r[1]) console.log(`TOOK again ${((r[1].at - failed) / 1000).toFixed(1)}`); assert.equal(r.length, 2, `the second part was asked for ${r.length} times`); assert.ok(r[1].at - failed < 6000, `asked again after ${Math.round((r[1].at - failed) / 1000)} s, not at once`); assert.ok(r[1].done - r[1].at >= 55000, 'the stand-in did not take its minute');
    assert.equal(listAsks(w).length, 1, 'the first part was asked for again'); const f = await s.frames(); assert.ok(f.slice(f.findIndex((x) => x.ids.length)).every((x) => x.ids.length), 'the rows were taken away');
  });
  test('none within 30 seconds: today\'s reading starts then, not before; time offline and time hidden do not count', async (t) => {
    await Promise.all(['shown', 'offline', 'hidden'].map(async (how) => {
      const w = await world(t, { speed: SLOW }); const set = await w.putSet(ML); w.gh.hold(part(w, ML, set.commit, 'list')); w.gh.hold(ofRepo(ML, /path=research/)); const p = await w.phone(); const s = await p.open(P(ML)); await s.until('the project being checked', (o) => o.project);
      const end = Date.now() + 20000; while (!w.ready().length && Date.now() < end) await sleep(20); assert.ok(w.ready().length, 'the first part was never asked for'); await s.wait(8000); let out = 0;
      const off = async (x) => { if (how === 'offline') await p.context.setOffline(x); if (how === 'hidden') await s.hide(x); }; if (how !== 'shown') { out = w.now(); await off(true); await s.wait(40000); await off(false); out = w.now() - out; }
      await s.until(`${how}: today's reading`, (o) => o.reading, 90000 / SLOW); let f; for (const by = Date.now() + 20000; !(f = (await s.frames()).find((x) => x.reading)) && Date.now() < by;) await sleep(30); /* the frame that showed it, once the page has noted it */ const ahead = w.now() - p.now(); /* the page's clock starts when the browser is up, the desk's before */ const took = (f.t + ahead - w.ready()[0].at - out) / 1000; if (process.env.S027_TELL) console.log(`TOOK ${how} ${took.toFixed(1)}`); assert.ok(took >= 26 && took <= 42, `${how}: today's reading began ${took.toFixed(1)} s after the file was asked for, ${how === 'shown' ? '' : `the ${Math.round(out / 1000)} s ${how} left out`}`);
    }));
  });
});
