// S-052 AC2: the gap line and the list's button pressed by touch, by key and by script: the next steps come in, the row
// being read stays to 2 px in every picture, and where the keyboard's or the screen reader's place goes. A script's press
// stands in for VoiceOver's. Check author, from specs/S-052.md (frozen 2026-12-30), before any work exists.
// join-test: S-052/J1
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, few, pull, at, part, P, SD } from './s052-gap.mjs';

test('S-052 AC2, J1: both controls, pressed in every way', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w);
  // Where the page stands before the press. What is being read is checked, so a case can't slip into another.
  const PLACE = {
    'a step below the line': async (s) => { await s.put(at(pull(716))); return { step: pull(716) }; },
    // One load first, by the owner's scroll up to 3.2: the line then stands under the folded 4.1, as in the owner's picture.
    'a heading above the line': async (s) => { await s.put(part('3.2')); await s.put(part('4.1')); const o = await s.read(); const i = o.items.findIndex((x) => x.is === 'gap'); if (i >= 0) assert.equal(o.items[i - 1].n, '4.1', 'the setting: the line isn\'t right under 4.1'); return { part: '4.1' }; },
    'a step far below': async (s) => { await s.put(at(pull(720))); return { step: pull(720) }; },
    'a heading far below': async (s) => { await s.put(part('4.1')); return { part: '4.1' }; },
    'a tall step that starts under the bar': async (s) => { await s.put(at(w.tall)); for (let i = 0; i < 6; i += 1) { const y = await s.x((q) => document.querySelector(q).getBoundingClientRect().y, at(w.tall)); if (Math.abs(y - 250) < 2) break; await s.to((await s.x(() => scrollY)) + y - 250); await s.page.waitForTimeout(150); } await s.seen(); const o = await s.x((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { y: r.y, b: r.bottom, foot: window.__g.foot(), bar: !!window.__f.bar() }; }, at(w.tall)); assert.ok(o.bar && o.y < o.foot - 40 && o.b > 700, `the setting: ${JSON.stringify(o)}`); return { step: w.tall }; },
    'no row being read, at Now': async (s) => { await s.seen(); return { none: 'now' }; },
    'no row being read, in the plan': async (s) => { await s.put('[data-k="tl-ah-notyet"]'); return { none: 'plan' }; },
    'the top of the list': async (s) => { await s.to(0); await s.page.waitForTimeout(500); await s.seen(); return null; },
  };
  const go = async (where, which, how) => { const s = await p.at(P(SD)); await s.seen(); const want = await PLACE[where](s); const row = await s.rowRead(); if (want) assert.deepEqual(row, want, `the setting: ${where}`); else assert.ok(row && row.part, `the setting: ${where}: ${JSON.stringify(row)}`); const o = await s.press(which, how); assert.deepEqual(o.row, row, 'the setting: the page moved on before the press'); const errs = [...o.errs, ...(await s.errs(`after ${o.say}`))]; return { s, o, errs, ids: await s.drawnIds() }; };
  const CASES = [
    ['a step below the line', 'gap', 'touch'], ['a step below the line', 'gap', 'key'], ['a heading above the line', 'gap', 'touch'], ['a heading above the line', 'gap', 'key'],
    ['a step far below', 'gap', 'script'], ['a heading far below', 'gap', 'script'], ['a tall step that starts under the bar', 'gap', 'script'], ['no row being read, at Now', 'gap', 'script'], ['no row being read, in the plan', 'gap', 'script'],
    ['the top of the list', 'button', 'touch'], ['the top of the list', 'button', 'key'],
    ['a step far below', 'button', 'script'], ['a heading far below', 'button', 'script'], ['a tall step that starts under the bar', 'button', 'script'], ['no row being read, at Now', 'button', 'script'], ['no row being read, in the plan', 'button', 'script'],
  ];
  const drawn = {};
  for (const [where, which, how] of CASES) await t.test(`AC2: ${which === 'gap' ? 'the gap line' : 'the list\'s button'} by ${how}, with ${where}`, async () => {
    const { s, o, errs, ids } = await go(where, which, how); drawn[`${where}, ${which}`] = ids;
    // By key too for the gap line under a heading, where the list's button stands far above.
    if (how === 'script' || (how === 'key' && where === 'a heading above the line')) assert.ok(o.away < 0, `the setting: the list's button isn't off the screen: ${o.away}`); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC2: the same steps come in from the gap line as from the list\'s button', () => {
    for (const where of ['a step far below', 'a tall step that starts under the bar']) { const [a, b] = [drawn[`${where}, gap`], drawn[`${where}, button`]]; assert.ok(a && b && a.length, `the setting: ${where}: a press before this one gave nothing`); assert.deepEqual(a, b, `with ${where}`); }
  });

  await t.test('AC2, J1: pressed on by script until nothing is left out: every time the row being read stays and has the focus, also when the line itself goes', async () => {
    const s = await p.at(P(SD)); await s.seen(); await PLACE['a step far below'](s); const errs = []; let k = 0; for (; k < 10; k += 1) { const o = await s.press('gap', 'script'); errs.push(...o.errs.map((x) => `press ${k + 1}: ${x}`), ...(await s.errs(`after press ${k + 1}`))); if (!o.now.button || errs.length) break; } assert.deepEqual(few(errs), []); assert.ok(k >= 2 && k < 10, `the setting: ${k + 1} presses`); await s.page.close();
  });

  await t.test('AC2: where the owner moves the focus themselves, a row is still never left under the bar (S-049 AC9)', async () => {
    const s = await p.at(P(SD)); await s.seen(); await PLACE['a tall step that starts under the bar'](s); const o = await s.press('gap', 'script'); assert.deepEqual(few(o.errs), []); const errs = []; let n = 0;
    for (let i = 0; i < 8; i += 1) { await s.page.keyboard.press('Shift+Tab'); await s.page.waitForTimeout(300); const f = await s.x(() => { const e = document.activeElement; if (!e || !e.closest('[data-k="tl-list"]') || e.dataset.event) return null; const r = e.getBoundingClientRect(); return { y: r.y, name: window.__x.name(e).slice(0, 40), foot: window.__g.foot() }; }); if (!f) continue; n += 1; if (f.y < f.foot - 2) errs.push(`"${f.name}" has the focus at ${f.y.toFixed(0)} px, under the bar, which ends at ${f.foot.toFixed(0)}`); }
    assert.ok(n >= 3, `the setting: the focus was in the list ${n} times`); assert.deepEqual(few(errs), []); await s.page.close();
  });
  assert.deepEqual(p.errors, []);
});
