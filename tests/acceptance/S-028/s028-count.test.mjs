// S-028 J1, and AC3's "something newly waits": the one waiting list reaches the bar and the panel, with one count in one
// form, and a new step is told once. Check author, from the frozen spec, before any work exists. Red today: no bar, no
// panel. The plus sign ("3+") is S-027 AC6's: the tests that name it need S-027 built first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, ML, PF, P, question, answered, NOW, sleep, commitTo } from './s028-lib.mjs';


// A page whose bar has counted every project, then set to a phone's own pace.
const counted = async (w, hash, n = '10') => { const s = await (await phone(w)).open(hash, { speed: w.speed }); await s.see(`${n} on the bar`, (x) => x.bar.count === n, 20000); await s.pace(1); await s.full(); return s; };
const both = async (s) => { const o = await s.look(); const b = await s.bar(); return { bar: b.there ? b.count : 'gone', badge: o.badge, name: b.name, label: o.badgeLabel }; };
const agree = async (s) => { let e; for (const end = Date.now() + 4000; ;) { e = same(await both(s)); if (!e.length || Date.now() > end) return e; await sleep(80); } };
const same = (x) => { const e = []; if ((x.bar || '') !== (x.badge || '')) e.push(`the bar counts ${x.bar} and the badge ${x.badge}`); if (x.name !== x.label) e.push(`the bar is named "${x.name}" and the badge "${x.label}"`); return e; };
const went = (f) => { const l = f.filter((x, i) => i && x.face && f[i - 1].face && (x.face.w !== f[i - 1].face.w || Math.abs(x.y - f[i - 1].y) > 0.5)).slice(0, 6).map((x) => `${Math.round(x.face.w)} wide at ${Math.round(x.y)}`); return l.length ? `: the bar and the page's place, ${l.join(', ')}` : ''; };
const NEW = (f) => f.filter((x) => x.news);

test('S-028 J1, AC3: the count, and what newly waits', { concurrency: 2 }, async (t) => {
  const all = []; const sub = (...a) => all.push(t.test(...a));

  // join-test: S-028/J1
  sub('J1: the waiting list reaches the bar and the panel: one count, in the badge\'s own form and name, as a step is answered with the panel open and as one is asked', async (u) => {
    const w = await world(u); const s = await counted(w, P(SD)); assert.deepEqual(await agree(s), []); assert.equal((await s.bar()).count, '10'); const p = await s.openPanel(); assert.match(p.heading, / 10$/); assert.equal(p.waits.length, 10);
    answered(w, SD, 'P-001-first-question'); await s.pace(4); const o = await s.see('nine steps in the bar and the open panel', (x) => x.panel.open && x.panel.waits.length === 9 && x.bar.count === '9', 90000); assert.match(o.panel.heading, / 9$/); assert.ok(!o.panel.waits.some((x) => /first-question/.test(x.id))); assert.deepEqual(await agree(s), []);
  });

  // join-test: S-028/J1
  sub('J1, awkward: nothing waiting with one project unread: the bar is there with no number, never 0; once that project is read, it goes', async (u) => {
    const w = await world(u, { quiet: true }); const free = w.gh.hold((e) => e.repo === PF); const s = await (await phone(w)).open('#/t/', { wait: false, speed: 20 }); await s.record(); await s.see('the bar with no number', (x) => x.bar.there && !x.bar.count, 15000); await sleep(1200); const b = await s.bar(); assert.ok(b.there && b.count === null, `its count reads ${b.count}`); assert.ok(!/\d/.test(b.name), b.name); await s.tapBar(); const o = await s.see('the panel', (x) => x.panel.open); assert.ok(!/Nothing needs you/.test(o.panel.text) && /portfolio/.test(o.panel.text) && !/\b0\b/.test(o.panel.heading), o.panel.text);
    await s.page.keyboard.press('Escape'); free(); await s.see('the bar gone', (x) => !x.bar.there, 20000);
  });

  // join-test: S-028/J1
  sub('J1, awkward: 100 or more waiting: "99+" on the bar as on the badge, and every one of them in the panel', async (u) => {
    const w = await world(u, { before: ({ samples, gh }) => { many(samples[ML]); gh.move(ML); } }); w.all = '99+'; const s = await counted(w, '#/t/', '99+'); const x = await both(s); assert.deepEqual(await agree(s), []); const p = await s.openPanel(); assert.equal(p.waits.length, 105); assert.match(p.heading, / 99\+$/); assert.ok(p.box.r > 300);
  });

  // join-test: S-028/J1
  sub('J1, awkward, with S-027 AC6: a count that may be more: its plus sign on the bar, in its name and in the panel, as on the badge; the steps found meanwhile are not told as new', async (u) => {
    const w = await world(u); const free = w.gh.hold((e) => e.repo === ML); const s = await (await phone(w)).open('#/t/', { wait: false, speed: 20 }); await s.see('nine, and maybe more', (x) => x.bar.there && x.bar.count === '9+', 20000); await sleep(300); const x = await both(s); assert.equal(x.name, 'Needs you, 9 so far, may be more'); assert.deepEqual(await agree(s), []); await s.tapBar(); const o = await s.see('the panel', (y) => y.panel.open); assert.match(o.panel.heading, / 9\+$/); assert.match(o.panel.text, /Model-Lab/); await s.page.keyboard.press('Escape'); await s.record(); free(); await s.see('ten', (y) => y.bar.count === '10', 20000); await sleep(1200); assert.deepEqual([...new Set(NEW(await s.stopped()).map((f) => f.news))], [], 'it told as new what it had not read yet');
  });

  sub('AC3: something newly waits: the bar is full, once, with "1 new" for 3 seconds; a screen reader hears "1 new thing needs you, 11 in all"; nothing opens', async (u) => {
    const w = await world(u); const s = await counted(w, P(SD)); await s.record(); await s.ask('P-001-brand-new'); await s.pace(8); await s.see('eleven', (x) => x.bar.count === '11', 90000); await s.page.waitForTimeout(12000); const f = await s.stopped(); const n = NEW(f);
    assert.ok(f.every((x) => x.panel === null), 'the panel opened by itself'); assert.ok(n.length > 0, '"1 new" never showed'); assert.deepEqual([...new Set(n.map((x) => x.news))], ['1 new']); assert.ok(n.every((x) => x.full), `it was not full with it${went(f)}`); const long = (n[n.length - 1].t - n[0].t) / 1000; assert.ok(long > 1.8 && long < 4.6, `it stood ${long.toFixed(1)} s, or came twice`); assert.ok(f.some((x) => x.said.includes('1 new thing needs you, 11 in all')), `a screen reader heard: ${[...new Set(f.map((x) => x.said))].join(' / ')}`);
  });

  sub('AC3: a step found while the desk was hidden is told when it is shown again, for 3 seconds of a phone\'s own time', async (u) => {
    const w = await world(u); const s = await counted(w, '#/t/'); await s.pace(20); await s.record(); await s.hide(true); await s.ask('P-001-while-hidden'); await sleep(4500); assert.equal(NEW(await s.stopped()).length, 0, 'it was told while the desk was hidden'); await s.pace(1); await s.record(); await s.hide(false); const at = Date.now(); while (Date.now() - at < 9000 && !(await s.bar()).news) await sleep(60); if (!(await s.bar()).news) { await s.pace(4); await s.see('"1 new"', (x) => x.bar.news === '1 new', 30000); } else { await sleep(3600); const n = NEW(await s.stopped()); const ms = n[n.length - 1].real - n[0].real; assert.ok(ms > 2300 && ms < 3700, `it stood ${Math.round(ms)} ms`); }
    assert.equal((await s.panel()).open, false); assert.equal((await s.bar()).count, '11');
  });

  sub('AC3: a read that brings nothing new that waits never moves it', async (u) => {
    const w = await world(u); const s = await counted(w, P(SD)); await w.quietly(); const polls = w.api('poll').length; await s.record(); w.push(SD, 1); await s.pace(20); const end = Date.now() + 40000; while (Date.now() < end && w.api('poll').length < polls + 2) await sleep(100); await sleep(1500); const f = await s.stopped(); assert.ok(w.api('poll').length >= polls + 2, 'no read came'); assert.deepEqual([...new Set(f.map((x) => JSON.stringify(x.face)))].length, 1, `the bar moved${went(f)}`); assert.equal(NEW(f).length, 0);
  });

  await Promise.all(all);
});
function many(r) { commitTo(r, Object.fromEntries(Array.from({ length: 95 }, (_, i) => [`questions/P-001-q${String(i).padStart(3, '0')}.md`, question(`Sample question number ${i}?`)])), NOW - 36e5, 'Ask ninety-five sample questions'); }
