// S-040 AC2's telling, and AC3: a step that newly waits is told on home without a bar, and the bar is there or gone in the
// first picture of each screen. Check author, from the frozen spec, before any work exists. Red today: the bar stands on home.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, open, homeErrs, barErrs, times, SD, P } from './s040-lib.mjs';

const NEW = /1 new thing needs you, 11 in all/;
const once = (f, errs, when) => { const n = times(f, NEW); if (n !== 1) errs.push(`${when}: "1 new thing needs you, 11 in all" was said ${n} times`); };

// join-test: S-040/J1
test('S-040 J1, AC2: something newly waits on home', { concurrency: 1 }, async (t) => {
  await t.test('home scrolled down: the number goes up in home\'s line and on the tab, a screen reader hears it once, and no bar comes', async (u) => {
    const w = await world(u); const ph = await phone(w); const s = await open(ph, '#/t/', { size: { width: 390, height: 600 } }); await s.drag(200, 10); await s.watch(); await s.ask('P-001-brand-new'); await s.pace(8); await s.heard(NEW, 90000); await s.page.waitForTimeout(3000); const f = await s.watched(); const errs = homeErrs(f, 'as it came'); once(f, errs, 'on home'); assert.deepEqual(errs, []);
    assert.match((await s.line()).text, /^11 things need you/); assert.equal((await s.look()).badge, '11'); assert.equal((await s.panel()).open, false); assert.deepEqual(ph.errors, []);
  });
  await t.test('the desk hidden: nothing is said until it is shown, and then once; the panel open: the new card joins it, and closing it leaves home with no bar', async (u) => {
    const w = await world(u); const ph = await phone(w); const s = await open(ph, '#/t/'); await s.watch(); await s.filedWhileHidden('P-001-while-hidden'); assert.equal(times(await s.watched(), NEW), 0, 'it was said while the desk was hidden'); await s.watch(); await s.hide(false); await s.heard(NEW, 40000); await s.page.waitForTimeout(4500); const f = await s.watched(); const errs = homeErrs(f, 'shown again'); once(f, errs, 'shown again'); assert.deepEqual(errs, []);
    await s.openPanel(); await s.watch(); await s.ask('P-001-with-the-panel-open'); await s.pace(8); await s.see('twelve cards in the open panel', (o) => o.panel.open && o.panel.waits.length === 12, 90000); await s.heard(/1 new thing needs you, 12 in all/, 4000); await s.pace(1); await s.tapClose(); await s.shut(); assert.deepEqual(homeErrs(await s.watched(), 'with the panel open'), []); assert.deepEqual(ph.errors, []);
  });
  await t.test('AC3: a project opened within those 3 seconds shows "1 new" on its bar for what is left of them, and it is not said again', async (u) => {
    const w = await world(u); const ph = await phone(w); const s = await open(ph, '#/t/'); await s.filedWhileHidden('P-001-while-hidden'); await s.watch(); await s.hide(false); await s.heard(NEW, 40000); await s.toProject(SD); await s.wait('the project\'s page', (o) => o.screen === 'project'); await s.page.waitForTimeout(4500); const f = await s.watched(); const errs = [...homeErrs(f, 'before'), ...barErrs(f, 'the project\'s page')]; once(f, errs, 'home and the project');
    const t0 = f.find((x) => NEW.test(x.said)); const on = f.filter((x) => x.screen === 'project'); const n = on.filter((x) => x.news); if (!on.length || on[0].real - t0.real > 2200) errs.push('the setting: the project opened too late to tell'); else { if (!n.length || n[0] !== on.find((x) => x.bar)) errs.push('"1 new" does not stand on the project\'s bar from its first picture'); if (n.some((x) => x.news !== '1 new')) errs.push(`it reads ${n.map((x) => x.news)[0]}`); if (n.length && (n.at(-1).real - t0.real > 3700 || n.at(-1).real - t0.real < 2300)) errs.push(`"1 new" ended ${Math.round(n.at(-1).real - t0.real)} ms after it was told, not 3000`); }
    assert.deepEqual(errs, []); assert.deepEqual(ph.errors, []);
  });
});

test('S-040 AC3: the bar is there or gone in the first picture of the new screen', { concurrency: 1 }, async (t) => {
  const w = await world(t); const ph = await phone(w); await (await ph.open('#/t/')).page.close();
  await t.test('home to a project by its card, and back by the tab, by the phone\'s Back and by an address', async () => {
    const s = await open(ph, '#/t/'); const errs = [];
    for (const [how, back] of [['the tab', () => s.tab('Home')], ['Back', () => s.x(() => history.back())], ['its address', () => s.x(() => { location.hash = '#/t/'; })]]) {
      await s.watch(); await s.toProject(SD); await s.wait('the project\'s page', (o) => o.screen === 'project'); await s.page.waitForTimeout(900); let f = await s.watched(); errs.push(...homeErrs(f, `leaving home, before ${how}`), ...barErrs(f, `the project's page, before ${how}`));
      await s.watch(); await back(); await s.wait(`home by ${how}`, (o) => o.screen === 'home'); await s.page.waitForTimeout(900); f = await s.watched(); errs.push(...homeErrs(f, `back by ${how}`)); if (f.some((x) => x.screen === 'project')) errs.push(...barErrs(f, `the project's page, left by ${how}`)); // home may stand in the first picture already
    }
    await s.page.close(); assert.deepEqual([...new Set(errs)], []);
  });
  await t.test('the bell, More and the Words sheet opened from home have their bar; closed, home has none; the Needs you tab has none', async () => {
    const s = await open(ph, '#/t/'); const errs = [];
    for (const h of ['#/t/bell', '#/t/more', '#/t/words', P(SD)]) { await s.go(h); await s.see(`the bar on ${h}, opened from home`, (o) => o.bar.full, 3000).catch((e) => errs.push(e.message)); await s.watch(); await s.x(() => history.back()); await s.wait('home', (o) => o.screen === 'home'); await s.see('no bar', (o) => !o.bar.there, 1500).catch(() => {}); await s.page.waitForTimeout(400); const f = await s.watched(); const at = f.filter((x) => x.screen === 'home'); const last = at.slice(-10); if (last.some((x) => x.bar || x.floats.length)) errs.push(`${h} closed: the bar stands on home`); }
    await s.go('#/t/needs'); await s.see('no bar on Needs you', (o) => !o.bar.there, 1500).catch((e) => errs.push(e.message)); await s.page.close(); assert.deepEqual(errs, []);
  });
  assert.deepEqual(ph.errors, []);
});
