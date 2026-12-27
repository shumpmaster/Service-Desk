// S-027 AC6: what waits on the owner comes only from the desk's own read, each step as soon as it is known, and a count
// that is not yet whole says so, the same on home, the badge, the pill and the heading. Check author, from the frozen
// spec, before any work exists. Red today because the desk shows a plain, smaller number while sources are still out.
//
// Each source AC6 names is held back in turn, every other one answering; then it is let go and the plain 10 must come.
// Every state the screen passed through is read, one a painted frame, so a number shown for a moment is caught.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, ML, PO, PF, OWNER, P, text, history, ofRepo, any, sleep } from './s027-world.mjs';

const num = (t) => { const m = String(t || '').match(/^(\d+)(\+?)$/); return m ? { n: Number(m[1]), more: m[2] === '+' } : null; };
const sentence = (t) => { const m = String(t || '').match(/^(\d+) things? needs? you( so far)?/); return m ? { n: Number(m[1]), more: !!m[2] } : null; };
const label = (t) => { const m = String(t || '').match(/^Needs you, (\d+) (so far, may be more|waiting)$/); return m ? { n: Number(m[1]), more: m[2] !== 'waiting' } : null; };
const same = (a, b) => (a === null) === (b === null) && (!a || (a.n === b.n && a.more === b.more));
// What is wrong with a painted frame, whatever is still out: the counts drawn on it, at odds with one another.
export function odds(f) {
  const b = num(f.badge); const e = [];
  if (f.badge && !b) e.push(`the badge reads "${f.badge}"`);
  if (!same(b, label(f.badgeLabel))) e.push(`the badge reads "${f.badge}" and is named "${f.badgeLabel}"`);
  if (f.sentence && sentence(f.sentence) && !same(b, sentence(f.sentence))) e.push(`home says "${f.sentence}", the badge "${f.badge}"`);
  const h = num(f.heading); if (h && f.project === null && !same(b, h)) e.push(`the heading reads "${f.heading}", the badge "${f.badge}"`);
  if (h && f.project && num(f.pill) && !same(h, num(f.pill))) e.push(`the project's heading reads "${f.heading}", its pill "${f.pill}"`);
  if (b && b.n === 0) e.push('a count of 0 is drawn');
  return e;
}
// While something is out: no plain number, no 0, no "nothing".
const early = (f) => { const e = odds(f); for (const [k, v] of [['badge', num(f.badge)], ['home', sentence(f.sentence)], ['heading', f.project ? null : num(f.heading)]]) if (v && !v.more) e.push(`${k} shows a plain ${v.n} while a source is still out`); if (f.nothing) e.push('"nothing" is said while a source is still out'); return e; };
const first = (frames, f) => { for (const x of frames) { const e = f(x); if (e.length) return e; } return []; };

const SOURCES = (w) => ({
  'a stop card': text(w, SD, 'queue/P-001-stop-1.md'), 'a decision card': text(w, SD, 'queue/P-002-criteria-2.md'), 'a hand-merge card': text(w, SD, 'queue/Q-900-merge-by-hand.md'),
  'a hold card': text(w, SD, `queue/${w.sd.holdId}.md`), 'an open question': text(w, SD, 'questions/P-001-first-question.md'), 'an answer file': text(w, SD, 'decisions/questions/P-001-answered-question.md'),
  'the commit that added a question': history(SD, 'questions/P-001-second-question.md'), 'the commit that added a card': history(SD, 'queue/P-001-stop-1.md'),
  'the status file that names a missing card': text(w, SD, 'status/P-003.toml'), 'that status file\'s history': history(SD, 'status/P-003.toml'),
  'the open pull requests': any(ofRepo(SD, /\/pulls\?/), (e) => e.repo === SD && /pullRequests/.test(e.body || '')), 'a pull request\'s files': ofRepo(SD, /\/pulls\/701\/files/),
  'the runs on main\'s head': ofRepo(SD, /\/actions\/runs\?/), 'the deployments': ofRepo(SD, /\/deployments\?/), 'a deployment\'s statuses': ofRepo(SD, /\/deployments\/7001\/statuses/),
  'the portfolio': (e) => e.repo === PF, 'a whole project': (e) => e.repo === PO,
});
const NAMES = Object.keys(SOURCES({ sd: {}, blobOf: () => 'x' }));

// The page gives a read up after 30 seconds on its own clock and asks again 5 minutes after the last. So these parts run on
// a clock 4 times the wall's, and 2 times where the panel is opened while held: 7.5 and 15 seconds of the wall's for what
// needs at most 4.5 and 8, and a tap. The quiet waited for is 5 seconds of the page's, as it was at 10 times. A hold that ran past the 30 all the same is told as the setting, not as the desk's.
const GIVES_UP = 30000;
describe('S-027 AC6', { concurrency: 5 }, () => {
  for (const name of NAMES) {
    test(`held back: ${name}; the count carries its plus sign everywhere until it is in, then the plain 10`, async (t) => {
      const opens = /project|portfolio/.test(name); const speed = opens ? 2 : 4; const w = await world(t, { speed }); const source = SOURCES(w)[name]; const free = w.gh.hold(source);
      const s = await (await w.phone()).open('#/t/');
      const end = Date.now() + 9000; while (!free.seen() && Date.now() < end) await sleep(30);
      assert.ok(free.seen() > 0, `the desk never asked for ${name}, so nothing was held back`);
      await w.quietly(5000 / speed, opens ? 8000 : 4500);
      const held = await s.frames(); assert.deepEqual(first(held, early), []); if (opens) await s.openWhatWaits('home'); const now = await s.look();
      const asked = Math.min(...w.gh.log.filter((e) => e.call && source(e)).map((e) => w.desk.calls.find((c) => c.n === e.call).at)); const long = w.now() - asked; free(); assert.ok(long < GIVES_UP, `the setting: ${name} was held for ${(long / 1000).toFixed(0)} s of the page's clock, and the page gives a read up at 30`);
      await s.until('the plain 10', (o) => o.badge === '10' && /^10 things need you,/.test(o.sentence || ''), 15000);
      const all = await s.frames(); assert.deepEqual(first(all, odds), []);
      if (opens) assert.ok(num(now.badge) && num(now.badge).more && now.waits.length > 0, `the steps already known are shown with a plus sign; the badge read "${now.badge}", ${now.waits.length} steps listed`);
    });
  }
  test('the words: "9 things need you so far. Still checking Model-Lab.", "9+", and "Needs you, 9 so far, may be more"; Service-Desk\'s own pill is whole', async (t) => {
    const w = await world(t, { speed: 5 }); const free = w.gh.hold((e) => e.repo === ML && /\/git\/blobs|\/commits\?|graphql/.test(e.url)); const s = await (await w.phone()).open('#/t/'); // its check answers, so the portfolio is read
    const o = await s.until('"9 things need you so far. Still checking Model-Lab."', (x) => x.badge === '9+' && x.sentence === '9 things need you so far. Still checking Model-Lab.', 5000); assert.equal(o.badgeLabel, 'Needs you, 9 so far, may be more'); await s.openWhatWaits('home'); assert.equal((await s.look()).waits.length, 9);
    await s.openNeedsYou(); const n = await s.until('Needs you\'s heading', (x) => x.heading, 3000); assert.equal(n.heading, '9+');
    await s.go(P(SD)); const p = await s.until('the project\'s pill', (x) => x.pill, 3000); assert.equal(p.pill, '9', 'every source of Service-Desk\'s is in, so its own count is plain');
    free();
  });
  test('the pill: while a source of its own project is out, that project\'s count carries the plus sign, though the others are whole', async (t) => {
    const w = await world(t, { speed: 15 }); const free = w.gh.hold(ofRepo(SD, /\/deployments\/7001\/statuses/)); const s = await (await w.phone()).open(P(SD));
    const o = await s.until('a pill with a plus sign', (x) => num(x.pill) && num(x.pill).more, 6000); assert.equal(o.project, `${OWNER}/${SD}`); free();
    await s.until('the plain 9', (x) => x.pill === '9', 15000); assert.deepEqual(first(await s.frames(), odds), []);
  });
  test('with nothing known yet there is no number and no 0; a step shows as soon as its own project\'s are in', async (t) => {
    const w = await world(t, { speed: 15 }); const free = w.gh.hold(() => true); const s = await (await w.phone()).open('#/t/'); await s.until('home drawn', (x) => x.project === null && /Timeline/.test(x.text)); await sleep(800); const o = await s.look(); assert.equal(o.badge, null); assert.doesNotMatch(o.text, /\b0 things|Nothing needs you/i);
    assert.deepEqual(first(await s.frames(), early), []); free();
    await s.until('the plain 10', (x) => x.badge === '10', 20000);
    const seen = (await s.frames()).map((f) => num(f.badge)).filter(Boolean); assert.ok(seen.some((b) => b.more), 'the steps came in with a plus sign, before all of them were known');
  });
  test('a project that cannot be read: the plus sign stays for as long as it cannot, and goes when it can', async (t) => {
    const w = await world(t, { speed: 30 }); const stop = w.gh.fail((e) => e.repo === PO, { left: 1e9, status: 502 }); const s = await (await w.phone()).open('#/t/');
    await s.until('ten steps so far', (o) => o.badge === '10+', 12000); await s.wait(100000); const o = await s.look(); assert.equal(o.badge, '10+'); assert.match(o.sentence, /so far/);
    stop(); await s.until('the plain 10', (x) => x.badge === '10', 12000);
  });
  test('nothing waits anywhere: "Nothing needs you" is said only once every source is in, whichever is last', async (t) => {
    for (const hold of [(e) => e.repo === PF, (e) => e.repo === ML, ofRepo(SD, /\/deployments\?|\/actions\/runs\?/)]) {
      const w = await world(t, { speed: 15, quiet: true }); const free = w.gh.hold(hold); const s = await (await w.phone()).open('#/t/');
      const end = Date.now() + 6000; while (!free.seen() && Date.now() < end) await sleep(30); await w.quietly(300, 1300);
      assert.deepEqual(first(await s.frames(), early), []); free(); await s.until('"Nothing needs you", now everything is in', (o) => o.nothing, 12000); assert.equal((await s.look()).badge, null);
    }
  });
  test('the order: the deployments go in the first call and their statuses in the second; the portfolio starts when the projects\' first checks have answered, not after their calls', async (t) => {
    const w = await world(t, { speed: 5 }); const free = w.gh.hold(ofRepo(SD, /\/deployments\?/)); await (await w.phone()).open('#/t/');
    const end = Date.now() + 9000; while (!free.seen() && Date.now() < end) await sleep(30); assert.ok(free.seen(), 'the deployments were never asked for'); await sleep(900);
    const blobs = () => w.api('blobs').filter((c) => c.body && c.body.project && c.body.project.endsWith(SD)); const nth = (re) => blobs().findIndex((c) => w.gh.log.some((e) => e.call === c.n && re.test(e.url))) + 1;
    assert.equal(nth(/\/deployments\?/), 1, 'the call that carries the deployments');
    const pf = w.gh.log.find((e) => e.repo === PF); assert.ok(pf, 'the portfolio was not asked for while Service-Desk\'s calls were still under way');
    const checks = [SD, ML, PO].map((r) => w.api('poll').find((c) => c.body && c.body.project && c.body.project.endsWith(r))); assert.ok(checks.every((c) => c && c.done !== null && c.done <= pf.at), 'the portfolio started before every project\'s first check had answered');
    free(); await sleep(2500); assert.equal(nth(/\/deployments\/7001\/statuses/), 2, 'the call that carries the statuses');
  });
  test('home asks for the list\'s first file at most once a project, and only once what waits is in (S-036 AC7); no count is drawn from it: with a set up and every read held, no number shows', async (t) => {
    const w = await world(t, { speed: 15 }); await w.putSet(SD); const ph = await w.phone(); const s = await ph.open('#/t/'); await s.until('the ten steps', (o) => o.badge && num(o.badge).n === 10, 15000); await s.wait(30000);
    const asks = w.ready().filter((c) => c.query.part !== 'checks'); assert.deepEqual(asks.filter((c) => c.query.part !== 'list'), [], 'home asked for more than the first file'); for (const r of [SD, ML, PO]) assert.ok(asks.filter((c) => c.query.project.endsWith(r)).length <= 1, `home asked twice for ${r}'s`); assert.equal(num((await s.look()).badge).n, 10, 'the count changed');
    const h = await world(t, { speed: 15 }); await h.putSet(SD); const letGo = h.gh.hold((e) => !/\/releases/.test(e.url) && e.asset === undefined); const q = await (await h.phone()).open('#/t/'); await q.wait(30000); assert.deepEqual(h.ready().map((c) => c.query.part), [], 'home asked for the file before what waits was in'); assert.equal((await q.look()).badge, null, 'a number with every read held'); letGo();
    const v = await world(t, { speed: 15 }); await v.putSet(SD); const free = v.gh.hold((e) => !/\/releases/.test(e.url) && e.asset === undefined); const u = await (await v.phone()).open(P(SD)); await sleep(1500);
    assert.deepEqual(first(await u.frames(), early), []); const o = await u.look(); assert.equal(o.badge, null); assert.equal(o.waits.length, 0, 'a waiting step was drawn from the file'); free();
  });
});
