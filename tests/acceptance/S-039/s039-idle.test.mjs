// S-039 AC1, "Nothing new, no grey": ten minutes of the page's own checks that find nothing new, from the moment the first grey
// ends, and not one drawing greyed. The clock runs at 12: the page's own timers follow it, which is proved here by what
// the page did and not taken for granted. Then one push, so that a page which greys for nothing at all doesn't pass.
// Check author, from specs/S-039.md (frozen 2026-12-27), before any work exists. The ten minutes are green today, for no
// page from a ready-made list ever greys again; they are there for the mend. The push is red today.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, memo, through, greys, against, sleep, SD, EV } from './s039-lib.mjs';

const PACE = 12; const TEN = 600000; const time = (ms) => `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`;
test('S-039 AC1: ten minutes of checks that find nothing new', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') }); let from;
  await t.test('from the first grey\'s end: no drawing and no picture greyed, though the page went on asking', async (u) => {
    const [a, b] = await p.both((s) => s.begin()); from = { a, b }; const l0 = w.gh.log.length; const n0 = w.desk.calls.length; const real0 = Date.now(); await p.both((s) => s.pace(PACE)); await sleep(TEN / PACE + 1500); const now = await p.both((s) => s.clockNow()); await p.both((s) => s.pace(1)); const wall = Date.now() - real0; const [ra, rb] = await p.both((s) => s.all());
    // The proof that the page's own timers ran with the clock: one check a minute, each answered, and its rounds of branches.
    const polls = rb.calls.filter((c) => c.kind === 'poll' && c.real >= b.real); const gaps = polls.slice(1).map((c, i) => c.t - polls[i].t); const lost = rb.calls.filter((c) => c.real >= b.real && c.lost).length; const rounds = w.gh.log.slice(l0).filter((e) => e.repo === SD && /refs\(/.test(e.body || '')).length; const ran = now[1].t - b.t;
    u.diagnostic(`${time(ran)} of the page's clock in ${(wall / 1000).toFixed(0)} s: ${polls.length} checks of main, ${gaps.length ? `${Math.round(Math.min(...gaps) / 1000)} to ${Math.round(Math.max(...gaps) / 1000)} s apart` : ''}, ${lost} given up, ${rounds} pages of branches read, ${rb.seen} pictures`);
    assert.ok(ran >= TEN, `the setting: ${time(ran)} went by on the page's clock`); assert.ok(polls.length >= 8, `the setting: the page's timers did not follow the clock: ${polls.length} checks in ${time(ran)}`); assert.ok(gaps.every((g) => g > 45000 && g < 90000), `the setting: checks ${gaps.map((g) => Math.round(g / 1000)).join(', ')} s apart`); assert.ok(rounds >= 1, 'the setting: the branches were not read again'); assert.equal(lost, 0, 'the setting: a question was given up'); assert.ok(w.desk.calls.length > n0 && rb.seen > 100, 'the setting: nothing was asked, or no picture seen');
    const g = greys(rb, (rb.draws.find((d) => d.rows > 0 && !d.grey) || b).real); assert.equal(g.length, 0, `with nothing new, the page greyed ${g.length} times: ${g.slice(0, 4).map((x) => `at ${time(Math.max(0, x.fromT - b.t))} for ${x.to === null ? 'good' : `${Math.round(x.to - x.from)} ms`}`).join(', ')}; without a ready-made list, ${greys(ra, a.real).length} times`); assert.ok(!rb.pics.some((x) => x.grey), 'a picture was greyed');
  });
  await t.test('then one push: it greys once, as the other page does', async () => {
    const errs = []; const [a, b] = await p.both((s) => s.begin()); from = { a, b }; const sha = memo(w, 'Memo after ten minutes'); await p.both((s) => s.run(20, 3, sha)); await through(p, sha, from); const [ra, rb] = await p.both((s) => s.all()); against(ra, rb, from, [sha], errs, 'after ten minutes', { judge: false }); assert.deepEqual(errs, []);
  });
  assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
