// S-049 AC7: what the owner folds and opens is kept on the phone, by the part's own name or id; a link opens for a visit.
// join-test: S-049/J2 (the owner's folds as kept -> what the page draws open). Check author, from specs/S-049.md (frozen
// 2026-12-28), before any work exists. The folds are taken to be kept in the phone's own store (localStorage).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, slow, phone, remake, newer, before, planDoc, P, SD } from './s049-fold.mjs';
import { few } from './s049-ring.mjs';

const FIRST = ['1', '3', '3.2', '4']; const id = (w, n) => w.steps.find((x) => x.n === n).id; const opens = async (s) => (await s.opens()).sort();
// Every phase's own heading is asked for its control first: without one nothing can be kept.
const phaseFolds = async (s) => assert.ok((await s.heads()).filter((h) => h.kind === 'phase').every((h) => h.open !== null), 'the phases have no control to fold them by');
test('S-049 AC7, J2: the folds kept', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w);

  await t.test('AC7: the first time as today; then, opened again and reloaded, every part stands as the owner left it, the oldest and the newest too, a phase folded round an opened milestone, and a sprint', async () => {
    const s = await p.at(P(SD)); assert.deepEqual(await opens(s), FIRST, 'the first time'); await phaseFolds(s); await s.set('3.2.1', true); await s.set('3.2', false); await s.set('4.1', true); await s.set('4', false); await s.set('1.1', true); await s.set('1', false); await s.set('3.1', true); const left = ['3', '3.1']; assert.deepEqual(await opens(s), left);
    await s.page.reload(); await s.ready(); await s.rest(); assert.deepEqual(await opens(s), left, 'after a reload'); const z = await s.reopen(P(SD)); assert.deepEqual(await opens(z), left, 'opened again'); for (const n of ['1', '4', '3.2']) await z.set(n, true); assert.deepEqual(await opens(z), ['1', '1.1', '3', '3.1', '3.2', '3.2.1', '4', '4.1'], 'what was open inside a folded part'); await z.page.close();
  });

  await t.test('AC7, J2: a link or "Show on timeline" into a folded phase and milestone opens both for this visit and lands on the step; a reload keeps them open; at the next opening the owner\'s own folds stand', async () => {
    const s = await p.at(P(SD)); await phaseFolds(s); await s.set('3.2', false); await s.set('4', false); await s.set('3', false); await s.atStep(id(w, '3.1.41')); const now = await opens(s); assert.ok(now.includes('3') && now.includes('3.1'), `after the link: ${now}`); assert.ok(!now.includes('3.2') && !now.includes('4'), `the link opened others too: ${now}`); await s.page.reload(); await s.ready(); await s.rest(); assert.deepEqual(await opens(s), now, 'after a reload');
    const z = await s.reopen(P(SD)); assert.deepEqual(await opens(z), ['1'], 'the next opening, after a link and a reload'); await z.openPanel(); await z.page.locator('[role="dialog"]:visible [data-wait="pr:701"]').getByText('Show on timeline', { exact: true }).tap(); const n = w.steps.find((x) => x.id.endsWith('/pull request/701')).n; await z.until('the pull request\'s own row at the pointer', async () => ((await z.x(() => window.__r.at())) || {}).n === n, 25000); const o = await opens(z); assert.ok(o.includes('3') && o.includes('3.1'), `after "Show on timeline": ${o}`); const y = await z.reopen(P(SD)); assert.deepEqual(await opens(y), ['1'], 'the opening after "Show on timeline"'); await y.page.close();
  });

  await t.test('AC7: a fold of the owner\'s own on what a link opened is kept', async () => {
    const s = await p.at(P(SD)); await s.atStep(id(w, '4.1.5')); await s.set('4.1', false); await s.set('4.1', true); const z = await s.reopen(P(SD)); assert.deepEqual(await opens(z), [...FIRST, '4.1'].sort()); await z.page.close();
  });

  await t.test('AC7: the phase menu goes to a folded phase\'s line and doesn\'t open it', async () => {
    const s = await p.at(P(SD)); await phaseFolds(s); await s.set('1', false); await s.x(() => document.querySelector('[data-k="tl-now"]').scrollIntoView({ block: 'center' })); await s.menu('1'); const o = await s.x(() => ({ ...window.__f.fits('1'), foot: window.__f.due().foot, open: window.__f.read(window.__f.part('1')).open })); assert.equal(o.open, false, 'the menu opened the phase'); assert.ok(o.y >= o.foot - 1 && o.b < 760, `its line stands from ${o.y} to ${o.b}, out of sight`); await s.page.close();
  });

  await t.test('J2: two tabs: a fold in each stands at the next opening, of one part the later wins, and neither tab changes under the reader', async () => {
    const a = await p.at(P(SD)); const b = await p.at(P(SD), { keep: true, beside: true }); await a.page.bringToFront(); await a.set('4.1', true); await b.page.bringToFront(); await b.page.waitForTimeout(500); assert.deepEqual(await opens(b), FIRST, 'the second tab changed under the reader'); await b.set('1.1', true); await b.set('3.2', false); await a.page.bringToFront(); await a.page.waitForTimeout(500); assert.deepEqual(await opens(a), [...FIRST, '4.1'].sort(), 'the first tab changed under the reader'); await a.set('3.2', false); await a.set('3.2', true); await b.page.close(); const z = await a.reopen(P(SD)); assert.deepEqual(await opens(z), ['1', '1.1', '3', '3.2', '4', '4.1']); await z.page.close();
  });

  await t.test('J2: no room to keep the folds: folding still works, nothing is thrown, and the page opens as the first time', async () => {
    const q = await phone(w, { kept: false }); const s = await q.at(P(SD)); await q.context.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; }); const z = await s.reopen(P(SD)); await z.set('3.2', false); await z.set('3.1', true); assert.deepEqual(await opens(z), ['1', '3', '3.1', '4']); const y = await z.reopen(P(SD)); assert.deepEqual(await opens(y), FIRST); assert.deepEqual(q.errors, []); await q.close();
  });

  // From here on the sample itself changes: newer steps first, its own plan last.
  await t.test('J2: folded while the page is greyed, and something new in a folded part: it stays folded, its count grows, and the row read stays where it is', async () => {
    const s = await p.at(P(SD)); await s.set('3.2', false); await s.put('.tl-lv[data-row="3.1"]'); newer(w); const free = await s.check(31); await s.set('3.1', true); await s.set('3.1', false); await s.set('4.1', true); await s.put('.tl-lv[data-row="4.1"]'); const y = await s.x(() => window.__f.y('4.1')); await free(); await s.page.waitForTimeout(600); await s.seen(); const z = await s.x(() => window.__f.y('4.1')); assert.deepEqual(await opens(s), ['1', '3', '4', '4.1']); assert.ok(Math.abs(z - y) <= 3, `the heading read moved ${(z - y).toFixed(0)} px as the new row came`); const h = await s.head('1.1'); assert.match(h.runs.map((r) => r.t).join(' '), /\b5 events/, `the new row isn't counted on the folded line: ${JSON.stringify((await s.heads()).filter((x) => x.runs).map((x) => x.runs.map((r) => r.t).join(' ')))}`); const o = await s.reopen(P(SD)); assert.deepEqual(await opens(o), ['1', '3', '4', '4.1']); await o.page.close();
  });

  await t.test('AC7, J2: numbers that moved since, and two milestones of one name: the folds go with the part\'s own id; a part that is gone is forgotten', async () => {
    const s = await p.at(P(SD)); await s.choose('3.2', false); await s.choose('3.1', true); await s.choose('4.1', true); const doc = planDoc(w); const m1 = doc.match(/^- The first sample milestone .*$/m)[0]; const last = 'docs/projects/P-004.md'; const launch = planDoc(w, last); const m5 = launch.match(/^- The launch sample milestone .*$/m)[0]; const more = m1.replace('(M1)', '(M9)').replace(/ · reached:.*$/, ''); const moved = doc.replace(m1, `${more}\n${m1}`); await before(w, moved, { [last]: launch.replace(m5, m5.replace('(M5)', '(M12)').replace('The launch', 'Another launch')) });
    assert.deepEqual([w.part('M1').n, w.part('M2').n, w.part('M9').n, !!w.part('M5')], ['3.2', '3.3', '3.1', false], 'the setting: the numbers have not moved'); const z = await s.reopen(P(SD)); const o = await opens(z); assert.ok(o.includes('3.2'), `M1, opened as 3.1, is 3.2 now and is folded: ${o}`); assert.ok(!o.includes('3.3') && !o.includes('3.1'), `M2, folded as 3.2, or the new M9, which has M1's name and was never touched, stands open: ${o}`);
    await remake(w, { [last]: launch }, 'Bring the launch milestone back'); const y = await z.reopen(P(SD)); assert.deepEqual(await opens(y), ['1', '3', '3.2', '4'], 'M5, gone and come back, must stand as the first time, and M1 and M2 as the owner left them'); await y.page.close();
  });
  assert.deepEqual(p.errors, []);
});

test('S-049 J2: a fold made while the steps are still loading stands when they have come, and at the next opening', async (t) => {
  const w = await slow(t); const p = await phone(w, { kept: false }); const s = await p.at(P(SD), { wait: false }); await s.until('the head\'s rows', (o) => o.ids.length > 0, 30000); await s.pace(1); assert.equal(await s.x(() => document.querySelector('[data-k="tl-page"]').hasAttribute('data-head')), true, 'the setting: the whole list is in'); const was = await opens(s); const n = '3.1'; assert.ok(!was.includes(n) && was.includes('4'), `the setting: ${was}`); await s.menu('3'); await s.tapHead(n); await s.menu('4'); await s.tapHead('4'); const want = await opens(s); w.line.go(); await s.pace(20); await s.ready(); await s.pace(1); await s.rest(); assert.deepEqual(await opens(s), want); w.line.how = () => null; const z = await s.reopen(P(SD)); assert.deepEqual(await opens(z), want); assert.deepEqual(p.errors, []);
});

// AC7: "A part that isn't there any more is forgotten", and only such a part: not one that an older tab has never heard of,
// nor every part, because one reading has none.
test('S-049 AC7, J2: an older tab forgets nothing a newer one has kept, and a reading with no parts at all empties nothing', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w, { kept: false }); const doc = planDoc(w); const last = 'docs/projects/P-004.md'; const launch = planDoc(w, last); const names = async (s) => s.x(() => document.querySelector('[data-k="tl-list"]').innerText); const FRESH = 'A milestone only the newer list has';

  await t.test('a part opened in a tab with the newer list stands, though a tab with the older one is drawn again after it', async () => {
    const a = await p.at(P(SD)); await a.set('3.1', true); await a.page.route('**/api/**', () => {}); /* the older tab's own reads hang from here, as on a poor signal: it goes on with the list it has */ const m1 = doc.match(/^- The first sample milestone .*$/m)[0]; await before(w, doc.replace(m1, `${m1.replace('The first sample milestone', FRESH).replace('(M1)', '(M9)').replace(/ · reached:.*$/, '')}\n${m1}`), {}); const nine = w.part('M9').n; const b = await p.at(P(SD), { keep: true, beside: true }); await b.page.bringToFront(); assert.ok((await names(b)).includes(FRESH), 'the setting: the newer tab lacks the new milestone'); assert.equal((await b.head(nine)).open, false); await b.set(nine, true); await b.page.waitForTimeout(400);
    await a.page.bringToFront(); await a.set('4.1', true); await a.go('#/t/'); await a.go(P(SD)); await a.listed(); await a.set('1.1', true); await a.page.waitForTimeout(400); assert.ok(!(await names(a)).includes(FRESH), 'the setting: the older tab has the new milestone too'); await b.page.close(); const z = await a.reopen(P(SD)); const o = await opens(z); assert.ok(o.includes(nine), `the new milestone ${nine}, opened in the newer tab, is folded again: ${o}`); assert.ok(o.includes('4.1') && o.includes('1.1') && o.includes(w.part('M1').n), `what was opened in the older tab is folded again: ${o}`); await z.page.close();
  });

  await t.test('a reading with no parts at all: once they are back, every part stands as the owner left it', async () => {
    const s = await p.at(P(SD), { keep: true }); const was = await opens(s); assert.ok(was.length >= 5, `the setting: ${was}`); const now = planDoc(w); await remake(w, { 'docs/projects/P-001.md': null, [last]: null }, 'Take the plans away'); const y = await s.reopen(P(SD)); assert.deepEqual((await y.heads()).map((h) => h.n), [], 'the setting: parts stand in the list'); await y.go('#/t/'); await y.go(P(SD)); await y.listed(); await remake(w, { 'docs/projects/P-001.md': now, [last]: launch }, 'Bring the plans back'); const z = await y.reopen(P(SD)); assert.deepEqual(await opens(z), was); await z.page.close();
  });
  assert.deepEqual(p.errors, []); await p.close();
});
