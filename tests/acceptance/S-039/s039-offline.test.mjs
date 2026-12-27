// join-test: S-039/J1
// S-039 AC1 and J1: the connection gone while the page reads a push, from a ready-made list, beside the page without one.
// Check author, from specs/S-039.md (frozen 2026-12-27), before any work exists. Red today: it never greys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, pair, memo, until, greys, told, sleep, HELD, EV } from './s039-lib.mjs';

const NONE = /There is no connection\. The desk goes on once there is one\./;
test('S-039 AC1, J1: the connection gone while a push is read: greyed, the page says so in the other page\'s words; once it is back, the grey goes', async (t) => {
  const w = await world(t); const p = await pair(w, { hash: EV('/pull request/717') }); const errs = []; const [a, b] = await p.both((s) => s.begin()); const from = { a, b }; const free = w.gh.hold(HELD); const sha = memo(w, 'Offline memo'); await p.both((s) => s.run(20, 3, sha));
  for (const s of [p.a, p.b]) if (!(await until(s, (x) => !!x.told[sha], 40000))) throw new Error('the setting: a page was never told of the push');
  // A page is drawn when any project's check ends or a wait gets long, not at each answer: so held it greys at the latest with the first long wait, at 15 seconds.
  const grey = (s, f, ms) => until(s, (x) => x.draws.some((d) => d.grey && d.real >= f.real), ms); if (!(await grey(p.a, a, 9000))) errs.push('the setting: the page without a ready-made list did not grey while the push was held'); if (!(await grey(p.b, b, 6500))) errs.push('held, the page did not grey'); if (errs.length) { free(); assert.deepEqual(errs, []); }
  await p.both((s) => s.pace(1)); await p.both((s) => s.ph.context.setOffline(true)); const says = async (s, ms) => { for (const end = Date.now() + ms; ;) { const l = ((await s.line()) || {}).t || ''; if (NONE.test(l) || Date.now() > end) return l; await sleep(80); } }; const la = await says(p.a, 8000); const lb = await says(p.b, 4000); const [ra, rb] = await p.both((s) => s.all());
  if (!NONE.test(la)) errs.push(`the setting: without a connection, the page without a ready-made list says "${la}"`); if (la !== lb) errs.push(`without a connection it says "${lb}", the other page "${la}"`); if (greys(rb, b.real).length !== 1 || greys(rb, b.real)[0].to !== null) errs.push('it does not stand greyed while there is no connection'); told(rb, [sha], errs, 'held', 6500);
  await p.both((s) => s.ph.context.setOffline(false)); free(); await p.both((s) => s.pace(5)); for (const [s, n] of [[p.a, 'the setting: the page without a ready-made list'], [p.b, 'the page']]) if (!(await until(s, (x) => !x.draws.at(-1).grey, 30000))) errs.push(`the connection back, ${n} stays greyed`); void ra;
  assert.deepEqual(errs, []); assert.deepEqual([...p.a.ph.errors, ...p.b.ph.errors], []);
});
