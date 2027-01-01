// S-027 AC2, AC3, AC4 and J2's way through: the project's job makes a set, GitHub holds it, the desk's server passes it
// on and a new phone draws it, greyed, until it is confirmed. The set is made by the desk's own maker, the server and
// the page are the desk's own, and only GitHub is stood in for. Check author, from the frozen spec, before any work
// exists. Red today because no page asks for a set: a new phone shows no row until every record is read.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, ML, PO, OWNER, P, E, part, stopRead, release, not, any, ofRepo, clock, sleep, HOUR, NOW } from './s027-world.mjs';

const MADE = '2026-12-20T17:42:00Z'; // 11:42 am in Chicago, the time the spec's own line names
const gate = `${OWNER}/${SD}/gate/queue/P-002-criteria-2.md`;
const newer = (o) => o.ids.filter((id) => /newer/.test((o.rows || []).find((r) => r.id === id)?.text || '')).length;

// AC3's one second is timed, so this one runs alone, before the rest.
test('within a second of the code running the page names the project and says "Checking Service-Desk…"', async (t) => {
  const w = await world(t, { speed: 1 }); w.gh.hold(() => true); const s = await (await w.phone()).open(P(SD)); const o = await s.until('the project\'s name and its Checking line', (x) => /Checking Service-Desk…/.test(x.text), 9000);
  const ran = Math.max(...w.desk.files.filter((f) => /\.js$/.test(f.path)).map((f) => f.done)); const f = (await s.frames()).find((x) => x.project && x.grey); assert.ok(f, 'the project\'s page was drawn'); assert.ok(f.t - ran < 1000, `drawn ${Math.round(f.t - ran)} ms after its last code file arrived`); assert.equal(o.late, false);
});

describe('S-027 AC2, AC3, AC4', { concurrency: 5 }, () => {
  // join-test: S-027/J2
  test('J2: a set goes from the project\'s job to a new phone: rows, greyed, with its time, before any other read of GitHub has ended', async (t) => {
    const w = await world(t, { speed: 5 }); const set = await w.putSet(SD, { at: MADE }); const free = w.gh.hold(not(release)); const s = await (await w.phone()).open(P(SD));
    const o = await s.greyed(); assert.ok(o.ids.length >= 15 && o.ids.includes(gate), `the newest rows, its gate among them: ${o.ids.length} rows`); assert.ok(o.levels.length >= 1, 'its phases and milestones'); assert.ok(o.now, 'its Now line');
    assert.match(o.asOf || '', /^As of 11:42 am, checking for anything newer/); assert.equal(o.late, false);
    const first = w.ready()[0]; assert.equal(first.query.part, 'list'); assert.equal(first.query.commit || '', ''); assert.match(first.query.project, new RegExp(`${SD}$`)); assert.equal(Number(first.query.version), set.version);
    await s.wait(8000); assert.equal((await s.look()).grey, true); free();
  });
  test('the set\'s list is the list the desk reads by itself: the same rows with the same words, in the same order and numbers', async (t) => {
    const [a, b] = await Promise.all([0, 1].map(async (set) => { const w = await world(t, { speed: 20 }); if (set) await w.putSet(SD); const s = await (await w.phone()).open(P(SD)); if (set) await s.greyed(); const o = await s.listed(25000); await s.wait(30000); return { grey: set, o: await s.settled() }; }));
    assert.deepEqual(b.o.rows, a.o.rows); assert.deepEqual(b.o.levels, a.o.levels);
  });

  // The grey's three conditions, each held back alone.
  const OUT = {
    'the second part': (w) => part(w, SD, w.set.commit, 'reads'),
    'main\'s newer commits': () => ofRepo(SD, /\/compare\/|\/commits\?(?!.*path=)/),
    'a newer record\'s text': (w) => { const sha = w.blobOf(SD, 'research/newer-2-memo.md'); return (e) => `${e.url} ${e.body || ''}`.includes(sha); },
    'a newer branch': (w) => (e) => e.repo === SD && (`${e.url} ${e.body || ''}`.includes(w.branch) || /\/branches\?|matching-refs/.test(e.url) || /refs\(/.test(e.body || '')),
    'the open pull requests': () => any(ofRepo(SD, /\/pulls\?/), (e) => e.repo === SD && /pullRequests/.test(e.body || '')),
    'the stop record': (w) => stopRead(w),
  };
  for (const [name, hold] of Object.entries(OUT)) {
    test(`the grey stays while only ${name} is out, and goes once it is in`, async (t) => {
      const w = await world(t, { speed: 10 }); w.set = await w.putSet(SD); w.push(SD, 3); w.branch = w.addBranch(SD, 'build/builder/later'); const free = w.gh.hold(hold(w));
      const s = await (await w.phone()).open(P(SD)); await s.greyed(); const end = Date.now() + 5000; while (!free.seen() && Date.now() < end) await sleep(30);
      assert.ok(free.seen() > 0, `the page never asked for ${name}: it cannot know the list is true`);
      await s.wait(20000); const f = (await s.frames()).filter((x) => x.project && x.ids.length); assert.ok(f.length && f.every((x) => x.grey), 'the grey left too soon'); free();
      await s.until('the grey gone', (o) => o.grey === false && o.ids.length > 0 && !o.asOf, 15000);
    });
  }
  test('what is newer joins in one draw: all three pushed records or none on any painted frame, and the row at the pointer stays there', async (t) => {
    const w = await world(t, { speed: 10 }); await w.putSet(SD); w.push(SD, 3); const free = w.gh.hold(ofRepo(SD, /\/compare\//)); const s = await (await w.phone()).open(E(SD, gate));
    let o = await s.until('the gate at the pointer, greyed', (x) => x.grey && x.at.some((a) => a.id === gate)); await s.settled(); const many = async () => (await s.frames()).filter((x) => x.project && x.ids.length).map((x) => x.ids);
    const base = new Set((await many()).flat()); free(); o = await s.listed(20000); o = await s.settled();
    const news = o.rows.filter((r) => /newer.*memo/i.test(r.text)).map((r) => r.id); assert.ok(news.length === 3 && news.every((id) => !base.has(id)), `the three newer records are on the list, each its own row: ${news}`);
    for (const ids of await many()) { const k = news.filter((id) => ids.includes(id)).length; assert.ok(k === 0 || k === 3, `a frame drew ${k} of the 3 newer records`); }
    assert.ok(o.at.some((a) => a.id === gate), `the pointer moved off the gate, to ${o.at.map((a) => a.id)}`);
  });
  test('two pushes in a minute, and 0, 1, 17 and 50 behind: the list ends whole and right each time', async (t) => {
    await Promise.all([0, 1, 17, 50].map(async (n) => {
      const w = await world(t, { speed: 20 }); await w.putSet(ML); if (n) w.push(ML, n); const s = await (await w.phone()).open(P(ML)); await s.greyed(); if (n === 1) { w.push(ML, 1, 'second'); }
      await s.listed(25000); if (n === 1) await s.until('the second push\'s record', (o) => /second.*memo 1/i.test(o.text), 15000);
      const o = await s.settled(); if (n) assert.match(o.text, new RegExp(`newer.*memo ${n}\\b`, 'i'), `${n} behind`);
    }));
  });
  test('a set three days old: every greyed row says what the confirmed row says, or less, so no waiting time or "Running" is the file\'s', async (t) => {
    const w = await world(t, { speed: 10, start: NOW + 72 * HOUR }); await w.putSet(SD, { at: MADE }); const free = w.gh.hold(not(release)); const s = await (await w.phone()).open(P(SD)); await s.greyed(); const a = await s.settled(); free(); await s.listed(20000); const b = await s.settled();
    const errs = []; for (const r of a.rows) { const x = b.rows.find((y) => y.id === r.id); if (!x) continue; for (const l of r.text.split('\n').map((y) => y.trim()).filter(Boolean)) if (!x.text.includes(l)) errs.push(`${r.id}: greyed "${l}", then "${x.text.replace(/\n/g, ' | ')}"`); }
    assert.deepEqual(errs, []);
  });

  // AC3
  test('no answer for 15 seconds: it says the connection is slow and the desk is still trying; and never Late', async (t) => {
    const w = await world(t, { speed: 2, onCall: () => new Promise(() => {}) }); /* slow, so that a busy machine has 3 seconds of its own to spare before the line is due */ const s = await (await w.phone()).open(P(SD)); await s.until('the project being checked', (o) => /Checking Service-Desk/.test(o.text)); await s.wait(9000); assert.doesNotMatch((await s.look()).text, /still trying/i);
    const o = await s.until('the slow line', (x) => /slow/i.test(x.text) && /still trying/i.test(x.text), 6500); assert.equal(o.late, false); assert.ok(!(await s.frames()).some((f) => f.late), 'the Late banner was drawn');
  });
  test('no connection: it says so', async (t) => {
    const w = await world(t, { speed: 5, onCall: () => 'drop' }); const p = await w.phone(); const s = await p.open(P(SD)); await s.until('the project being checked', (o) => /Service-Desk/.test(o.text)); await p.context.setOffline(true);
    await s.until('the line that says there is no connection', (o) => /no connection|not connected|offline/i.test(o.text), 6000);
  });

  // AC4
  test('the first part is asked for before the desk\'s code has loaded, and every code file but the worker\'s is asked for without waiting for another; the worker\'s once app.js runs', async (t) => {
    let open; const gate2 = new Promise((k) => { open = k; }); let release2 = 0; const w = await world(t, { speed: 2, onFile: (f) => (/\.m?js$/.test(f.path) && /timeline\.js|app\.js/.test(f.path) ? gate2 : null) }); await w.putSet(SD);
    const s = await (await w.phone()).open(P(SD)); await sleep(1500); const before = w.ready().filter((c) => c.query.part === 'list').length; const asked = new Set(w.desk.files.filter((f) => /\.js$/.test(f.path)).map((f) => f.path)); release2 = Date.now(); open(); await s.greyed(); assert.ok(release2);
    assert.equal(before, 1, 'the first part was not asked for while the desk\'s code was still held back');
    assert.deepEqual([...new Set(w.desk.files.filter((f) => /\.js$/.test(f.path)).map((f) => f.path))].filter((f) => !asked.has(f) && !/sw\.js/.test(f) && f !== '/tl-build.js'), [], 'code files asked for only after another had come');
    // As the owner changed it under S-038: with a list on its way, the worker's file waits for app.js.
    assert.ok(!asked.has('/tl-build.js'), 'the worker\'s file was asked for before app.js ran, with a list on its way'); await s.until('the worker\'s file asked for, app.js running', () => w.desk.files.some((f) => f.path === '/tl-build.js'));
  });
  for (const [what, hash] of Object.entries({ 'home': '#/t/', 'a project\'s page that is told there is no list': P(SD) })) test(`${what}: every code file, the worker\'s too, is asked for without waiting for another`, async (t) => {
    let open; const gate2 = new Promise((k) => { open = k; }); const w = await world(t, { speed: 2, onFile: (f) => (/\.m?js$/.test(f.path) && /timeline\.js|app\.js/.test(f.path) ? gate2 : null) }); const code = () => [...new Set(w.desk.files.filter((f) => /\.js$/.test(f.path)).map((f) => f.path))];
    const s = await (await w.phone()).open(hash); await sleep(1500); const asked = new Set(code()); open(); await s.until('the desk drawn', (o) => !/^Checking\W*$/.test(o.text.trim())); await sleep(500);
    assert.ok(asked.has('/tl-build.js'), 'the worker\'s file waited for app.js, with no list on its way'); assert.deepEqual(code().filter((f) => !asked.has(f) && !/sw\.js/.test(f)), [], 'code files asked for only after another had come');
  });
  // When the page asks, by its own clock: on a busy machine a request may reach the server more than half a second later.
  const ASKS = () => { const f = window.fetch; window.__asks = []; window.fetch = function (...a) { try { window.__asks.push([String((a[0] && a[0].url) || a[0]), performance.now()]); } catch { /* the page's own call goes on */ } return f.apply(this, a); }; };
  test('the other reads wait for the first part, but not past 3 seconds in which none of it comes; the file still lands', async (t) => {
    const w = await world(t, { speed: 1 }); const set = await w.putSet(SD); const free = w.gh.hold(part(w, SD, set.commit, 'list')); const p = await w.phone(); await p.context.addInitScript(ASKS); const s = await p.open(P(SD)); await s.until('the project being checked', (o) => o.project); const at = () => w.ready()[0]?.at;
    const end = Date.now() + 5000; while (!at() && Date.now() < end) await sleep(20); assert.ok(at(), 'the first part was never asked for');
    const others = () => w.desk.calls.filter((c) => /\/api\/(poll|blobs)$/.test(c.path) && c.at > at()); while (!others().length && Date.now() < end + 6000) await sleep(20);
    const asks = await s.page.evaluate(() => window.__asks); const mine = asks.find(([u]) => /\/api\/ready\?.*part=list/.test(u)); const next = mine && asks.find(([u, k]) => /\/api\/(poll|blobs)(\?|$)/.test(u) && k > mine[1]); const gap = next ? next[1] - mine[1] : others()[0].at - at(); assert.ok(gap >= 2700 && gap <= 5000, `the other reads began ${Math.round(gap)} ms after the first part was asked for`); free(); await s.greyed();
  });
  test('while the first part is coming, however slowly, the other reads go on waiting', async (t) => {
    const w = await world(t, { speed: 1, pace: (r) => (r.path === '/api/ready' && r.query.part === 'list' ? { pieces: 5, every: 1700 } /* so a piece has 1.3 seconds of the desk's 3 to spare */ : null) }); await w.putSet(SD); const s = await (await w.phone()).open(P(SD)); await s.greyed(15000);
    const r = w.ready()[0]; assert.ok(r.done - r.at > 8000, 'the stand-in paced it'); const early = w.desk.calls.filter((c) => /\/api\/(poll|blobs)$/.test(c.path) && c.at > r.at + 50 && c.at < r.done - 1000); assert.deepEqual(early.map((c) => `${c.path} ${Math.round(c.at - r.at)} ms after`), []);
  });
  test('after the first part: what waits on the owner first, then the comparison with main, in calls of its own that do not wait for the next minute', async (t) => {
    const w = await world(t, { speed: 5 }); await w.putSet(SD); w.push(SD, 3); const s = await (await w.phone()).open(P(SD)); await s.listed(20000); assert.ok(w.ready().length, 'the first part was never asked for'); const at = (re) => { const e = w.gh.log.find((x) => x.repo === SD && re.test(`${x.url} ${x.body || ''}`)); return e && e.at; };
    const card = at(new RegExp(w.blobOf(SD, 'queue/P-001-stop-1.md'))); const compare = at(/\/compare\//); assert.ok(card && compare && card <= compare, 'the waiting card was read before the comparison'); const own = w.gh.log.filter((x) => x.call === w.gh.log.find((y) => y.repo === SD && /\/compare\//.test(y.url)).call); const files = ['queue/P-001-stop-1.md', 'queue/P-002-criteria-2.md', 'questions/P-001-first-question.md', 'status/P-003.toml'].map((f) => w.blobOf(SD, f)); assert.deepEqual(own.filter((x) => files.some((f) => x.url.includes(f)) || /\/deployments|\/pulls/.test(x.url)).map((x) => x.url), [], 'the comparison shared a call with what waits on the owner');
    assert.ok(compare - w.ready()[0].at < 30000, `the comparison went ${Math.round((compare - w.ready()[0].at) / 1000)} s after the page began`);
  });
  test('a phone that holds a list draws it before any answer from GitHub and asks for no first part, whether the list came from a set or not', async (t) => {
    for (const set of [true, false]) {
      const w = await world(t, { speed: 20 }); if (set) await w.putSet(PO); const p = await w.phone(); const s = await p.open(P(PO)); await s.listed(25000); await s.wait(40000); await s.page.close(); if (set) assert.ok(w.ready().some((c) => c.query.part === 'list' && c.status === 200), 'the first list did not come from the set'); else await w.putSet(PO); const n = w.ready().length; const free = w.gh.hold(() => true);
      const u = await p.open(P(PO)); const o = await u.until('the kept rows, with GitHub answering nothing', (x) => x.ids.length > 5, 2500); assert.equal(o.grey, true); assert.deepEqual(w.ready().slice(n).filter((c) => c.query.part === 'list'), []); free(); await u.listed();
    }
  });
});
