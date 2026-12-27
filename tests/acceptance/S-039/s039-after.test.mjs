// S-039 AC1, "Once for each push" and "Nothing new, no grey", after a push: the list of branches, read again every five minutes,
// holds main, whose tip is then the commit the page has read and drawn already. That is nothing new, and greys nothing.
// And the push's own grey stays until the list is built again. A normal signal, S-027 AC1's times at GitHub; the page's
// clock runs fast only while it waits for no answer. Check author, from specs/S-039.md (frozen 2026-12-27), added
// after the build's design review. Red on b5b1cedb: the first of the two reads greys the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, normal, fresh, memo, until, settled, greys, sleep, EV } from './s039-lib.mjs';

test('S-039 AC1: one push, then the next two reads of the branches', async (t) => {
  const w = await world(t); w.ready(); const s = await fresh(w); await s.go(EV('/pull request/717')); await s.rest(); await normal(w, s); let sha; let from;
  await t.test('the push greys the page once, and the grey stays while the list is built again', async () => {
    const errs = []; from = await s.begin(); await s.slowBuild(1500); sha = memo(w, 'One push'); await s.run(20, 1, sha, true); await until(s, (b) => !!b.told[sha], 40000); await until(s, (b) => greys({ draws: b.draws.map((d) => ({ ...d, rows: 1 })) }, from.real).some((g) => g.to !== null), 12000); await until(s, (b) => b.built === b.builds, 6000); const ok = await settled(s, sha, 20000); await s.slowBuild(0); const r = await s.all();
    const z = r.told[sha]; if (!z || !ok) errs.push('the setting: the push was not told, or the page never came to rest'); const asked = r.builds.filter((x) => z && x.real > z.real); const there = r.built.filter((x) => z && x.real > z.real); if (!asked.length || !there.length || there.at(-1).real - asked.at(-1).real < 1400) errs.push('the setting: the list was not built again, or as fast as ever');
    const g = greys(r, from.real); if (g.length !== 1) errs.push(`it greyed ${g.length} times for one push`); if (g.length && g[0].to === null) errs.push('its grey never went');
    // Judged by what the page holds in each drawing without grey, never by two clocks: every list it asked for in its hands, and the push's step on it.
    for (const d of g.length ? r.draws.filter((x) => x.rows > 0 && !x.grey && x.real > g[0].from) : []) { if (d.came < r.want) errs.push(`its grey went with ${r.want - d.came} of its ${r.want} lists still to come`); if (!d.pushed.includes(sha)) errs.push(`its grey went with the old steps on the page: ${d.rows}, and not the push's`); } assert.deepEqual([...new Set(errs)], []);
  });
  await t.test('two more reads of the branches, main\'s tip moved and nothing else: not one drawing and not one picture greyed', async (u) => {
    const errs = []; const at = w.gh.p['Service-Desk'].at; if (at !== sha) errs.push('the setting: main is not at the push'); const before = (await s.brief()).rounds; if (before.some((x) => x.knows.includes(sha))) errs.push('the setting: the branches were read again before the page was at rest'); const b = await s.begin(); await s.run(20, 1, 'nothing is pushed'); const n = before.length;
    if (!(await until(s, (x) => x.rounds.length >= n + 2 && !x.out, 150000))) errs.push('the setting: the branches were not read twice more'); await sleep(1500); await s.pace(1); await sleep(300); const r = await s.all(); const rounds = r.calls.filter((c) => c.branches && c.back !== null).slice(n);
    if (!rounds.length || !rounds.every((c) => c.knows.includes(sha))) errs.push('the setting: that list of branches does not hold main at the push'); const polls = r.calls.filter((c) => c.kind === 'poll' && c.real > b.real).length; if (polls < 8) errs.push(`the setting: main was asked for ${polls} times`); if (r.calls.some((c) => c.real > b.real && c.lost)) errs.push('the setting: a question was given up'); if (r.seen < 100) errs.push('the setting: no pictures');
    u.diagnostic(`from the push at rest: ${polls} checks of main; the branches read after ${rounds.map((c) => `${Math.round((c.t - b.t) / 1000)} s`).join(' and ')}`); const g = greys(r, b.real); if (g.length) errs.push(`with nothing new it greyed ${g.length} times: ${g.map((x) => `after ${Math.round((x.fromT - b.t) / 1000)} s for ${x.to === null ? 'good' : `${Math.round(x.to - x.from)} ms`}`).join(', ')}`); if (r.pics.some((p) => p.real >= b.real && p.grey)) errs.push('a picture was greyed'); assert.deepEqual(errs, []);
  });
  assert.deepEqual(s.ph.errors, []);
});
