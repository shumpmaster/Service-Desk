// S-052 AC1: the line where earlier steps are left out: its words, its look, its place, when it is there and when not.
// Check author, from specs/S-052.md (frozen 2026-12-30), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, slow, timeless, gapErrs, earliest, folded, few, maker, pull, at, E, P, SD, ML } from './s052-gap.mjs';

const BUTTON = '[data-k="tl-list"] [data-k="tl-earlier"]'; const GAP = '[data-k="tl-gap"]';
// The list's button pressed, whatever the page then does; and every picture meanwhile in which the two didn't read the same.
const load = async (s) => { await s.x((q) => { window.__g.begin({ none: 'now' }); document.querySelector(q).click(); }, BUTTON); await s.page.waitForTimeout(900); await s.seen(); const l = await s.x(() => window.__g.end()); return l.filter((f) => f.gap !== f.top).map((f) => `in a picture as steps came in the line read "${f.gap}" and the list's button "${f.top}"`); };
test('S-052 AC1: the gap line', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w);

  await t.test('AC1: from the opening to the first step of all: right above the earliest step, in the words and the look of the list\'s button, moving up as steps come in, and gone when none are left out', async () => {
    const s = await p.at(P(SD)); await s.seen(); const errs = []; const firsts = []; let k = 0;
    for (; k < 12; k += 1) { const o = await s.read(); errs.push(...gapErrs(o, w).map((x) => `after ${k} loads: ${x}`)); if (!o.button) break; firsts.push(earliest(o, w)[0].id); errs.push(...await load(s)); }
    assert.ok(k >= 3 && k < 12 && new Set(firsts).size === firsts.length, `the setting: ${k} loads, from ${new Set(firsts).size} earliest steps`); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1: the same in the dark, and the list\'s button still at the top of the list', async () => {
    const s = await p.at(P(SD), { dark: true }); await s.seen(); const o = await s.read(); const errs = gapErrs(o, w); const i = o.items.findIndex((x) => x.is === 'button'); if (i < 0 || o.items.slice(0, i).some((x) => x.is === 'step' || x.is === 'part')) errs.push('the list\'s button isn\'t at the top of the list'); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1: "Earlier this month: …" on a quiet project, as soon as the list\'s button says so', async () => {
    const s = await p.at(P(ML)); const errs = []; errs.push(...await s.errs('before the desk is done reading')); await s.settle(); const o = await s.read(); assert.match(o.button ? o.button.words : 'none', /^Earlier this month: \d+ more events/, 'the setting: the list\'s button'); errs.push(...gapErrs(o, w)); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1: with a filter that hides some steps, above the earliest one drawn; with one that leaves none, no line, and the list\'s button stays', async () => {
    const errs = []; let s = await p.at(P(SD)); await s.seen(); for (const lane of ['pr:716', 'pr:717']) { assert.equal(await s.x((k) => { const e = () => document.querySelector(`[data-map-panel] [data-map-lane="${k}"]`); e().click(); return e().getAttribute('aria-checked'); }, lane), 'false', `the setting: ${lane} is still on`); await s.page.waitForTimeout(500); await s.seen(); const o = await s.read(); assert.ok(o.button, 'the setting: no button'); errs.push(...gapErrs(o, w).map((x) => `without ${lane}: ${x}`)); }
    s = await p.at(P(ML)); await s.settle(); assert.equal(gapErrs(await s.read(), w).length, 0, `before the filter: ${gapErrs(await s.read(), w)}`); assert.equal(await s.lane('main'), false); await s.page.waitForTimeout(600); const o = await s.read(); assert.equal(o.items.filter((x) => x.is === 'step').length, 0, 'the setting: steps are drawn'); if (!o.button) errs.push('with no step drawn the list\'s button went'); errs.push(...gapErrs(o, w).map((x) => `with no step drawn: ${x}`)); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1: scrolling up loads steps where it does today: not while a step is at the pointer, and once the milestone\'s heading is; the line itself is never the row at the pointer', async () => {
    const s = await p.at(P(SD)); await s.seen(); const errs = []; const opening = (await s.drawnIds()).length; await s.put(at(pull(717))); const look = () => s.x((q) => ({ at: window.__r.at(), n: window.__g.all('[data-event]').length, scroll: scrollY, line: !!document.querySelector(`${q}.is-centre,${q} .is-centre`), under: (() => { const e = document.querySelector(q); const y = window.__b.pointer(); const r = e && e.getBoundingClientRect(); return !!r && r.y < y && r.bottom > y; })() }), GAP); const from = (await look()).n; if (from > opening) errs.push(`steps came in with a step at the pointer, pull request 717, below the line: ${opening} were drawn at the opening, and ${from} are now`); let crossed = 0; let last = await look();
    for (let i = 0; i < 90; i += 1) { await s.drag(-6, 6); const o = await look(); if (o.under) crossed += 1; if (o.line || !o.at) { errs.push(o.line ? 'the gap line is the row at the pointer' : 'no row is at the pointer'); break; } if (o.n > from) { if (last.at.is === 'step' && o.at.is === 'step') errs.push(`steps came in while a step was at the pointer, ${last.at.n}`); break; } last = o; if (o.at.n === '3.2' && i > 80) break; }
    const o = await look(); if (o.n === from && !errs.length) errs.push(`no step came in on the way up, to ${o.at.n}`); if (!crossed && !errs.length) errs.push(`steps came in before the pointer had reached the line, or it was never passed: from ${from} steps to ${o.n}, at ${o.at && o.at.n}`); await s.seen(); errs.push(...await s.errs('after it')); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1: the line is no step: held at the pointer it is not the row being read, and the map has no dot for it', async () => {
    const s = await p.at(P(SD)); await s.seen(); const errs = []; const dots = (o) => o.dots.filter((n) => !w.steps.some((x) => x.n === n)); const o = await s.read(); assert.ok(o.dots.length > 3, 'the setting: no dots on the map'); assert.ok(o.gaps.length, 'there is no gap line'); if (dots(o).length) errs.push(`dots of no step: ${dots(o)}`);
    for (const y of [556, 540, 525]) { await s.toY(GAP, y, false); const r = await s.x((q) => ({ on: !!document.querySelector(`${q}.is-centre,${q} .is-centre`), at: window.__r.at() }), GAP); if (r.on || !r.at || !['step', 'part', 'phase'].includes(r.at.is)) errs.push(`with the line at ${y} px, over the pointer, the row being read is ${r.on ? 'the line' : JSON.stringify(r.at)}`); }
    assert.deepEqual(few(errs), []); await s.page.close();
  });

  assert.deepEqual(p.errors, []);
});

test('S-052 AC1: where the earliest step is the first of a card, the line stands above the card\'s heading, not inside the card', async (t) => {
  // Ten newer commits of no milestone: 3.2 stays folded, and the newest 20 steps begin with pull request 719's card, whose first two steps share their time.
  const w = await world(t, { more: (y) => { const m = maker(y.sd, y.gh, SD, 985); for (let i = 0; i < 10; i += 1) m.record(80 + i, { [`docs/s052-${i}.txt`]: `${i}\n` }, `A newer sample step ${i + 1}`, { spec: null }); m.done(); } }); const p = await phone(w); const s = await p.at(P(SD)); await s.seen(); const o = await s.read(); const first = earliest(o, w); const i = Math.min(...first.map((x) => o.items.findIndex((y) => y.id === x.id))); assert.ok(first.some((x) => x.id === pull(719)) && o.items.slice(0, i).reverse().find((x) => x.is !== 'gap').is === 'heading', `the setting: the earliest step isn't the first of a card with a heading: ${first.map((x) => x.id)}`); assert.deepEqual(few(gapErrs(o, w)), []); assert.deepEqual(p.errors, []);
});

test('S-052 AC1, J1: where a later row holds a step folded into it that is older than every row drawn, the line stands above the earliest row, by the rows\' own times', async (t) => {
  // A branch whose two commits are older than all the list draws at its opening, its pull request opened and merged much later.
  const w = await world(t, { more: (y) => { const m = maker(y.sd, y.gh, SD, 975); const c = m.work('work/tau', 38, 2, { say: 'Tau' }); y.x.pulls[741] = m.pull({ number: 741, title: 'Tau sample branch', branch: 'work/tau', tip: c.at(-1), from: 71.4, to: 73.4, how: 'merged' }); m.done(); } }); const p = await phone(w); const s = await p.at(P(SD)); await s.seen(); const o = await s.read(); const first = earliest(o, w);
  const old = folded(o, w).filter((x) => x.at < first[0].at && !first.some((f) => f.id === x.row)); assert.ok(o.button && old.length, `the setting: no later row holds a step older than the earliest row, ${first.map((x) => x.id)}`); assert.deepEqual(few(gapErrs(o, w)), []); assert.deepEqual(p.errors, []);
});

// What GitHub is asked for once the ready list is here: held, the page draws that list alone.
const HELD = (e) => e.repo === SD && /\/(commits\?|compare\/|git\/blobs)|graphql/.test(e.url);
test('S-052 AC1: a step whose record gives no time is always drawn, and the line passes it by', async (t) => {
  const w = await world(t); const id = pull(716); timeless(w, [id]); const free = w.gh.hold(HELD); const p = await phone(w, { kept: false }); const s = await p.at(P(SD), { wait: false }); await s.until('the list\'s rows', (o) => o.ids.length > 0, 30000); await s.pace(1); await s.page.waitForTimeout(600); const errs = [];
  for (let k = 0; k < 2; k += 1) { const o = await s.read(); assert.ok(o.button && o.items.some((x) => x.id === id), 'the setting: the step without a time isn\'t drawn'); assert.ok(!earliest(o, w).some((x) => x.id === id)); errs.push(...gapErrs(o, w).map((x) => `after ${k} loads: ${x}`)); if (!k) errs.push(...await load(s)); } free(); assert.deepEqual(few(errs), []); assert.deepEqual(p.errors, []);
});

test('S-052 AC1: where the only steps drawn have no time, no line is drawn, and the list\'s button stays', async (t) => {
  // Every branch filtered out. The steps that stand on no branch of the filter are still drawn, so those lose their time.
  // The newest steps are all of merged pull requests, each a branch of the filter; their branches' own rows are not on it.
  const w = await world(t, { more: (y) => { const m = maker(y.sd, y.gh, SD, 965); for (let i = 0; i < 14; i += 1) { const n = 750 + i; const [c] = m.work(`work/new-${i}`, 76 + i / 2, 1, { say: `New ${i}` }); y.x.pulls[n] = m.pull({ number: n, title: `New sample branch ${i}`, branch: `work/new-${i}`, tip: c, from: 76.1 + i / 2, to: 76.3 + i / 2, how: 'merged' }); } m.done(); } }); const free = w.gh.hold(HELD); let o; let timed = [pull(716), ...w.steps.filter((x) => /\/branch\/work\/new-\d+$/.test(x.id)).map((x) => x.id)]; const none = []; const errs = [];
  for (let k = 0; k < 4 && timed.length; k += 1) {
    none.push(...timed); timeless(w, none); const p = await phone(w, { kept: false }); const s = await p.at(P(SD), { wait: false }); await s.until('the list\'s rows', (x) => x.ids.length > 0, 30000); await s.pace(1); await s.page.waitForTimeout(600); errs.push(...gapErrs(await s.read(), w).map((x) => `before the filter: ${x}`));
    const on = await s.x(() => { const l = () => [...document.querySelectorAll('[data-map-panel] [data-map-lane]')]; const keys = l().map((e) => e.dataset.mapLane); for (const n of keys) { const e = l().find((x) => x.dataset.mapLane === n); if (e && e.getAttribute('aria-checked') === 'true') e.click(); } return { all: keys.length, left: l().filter((e) => e.getAttribute('aria-checked') === 'true').length }; }); assert.ok(on.all && !on.left, `the setting: ${on.left} of ${on.all} branches are still on`); await s.page.waitForTimeout(600); await s.seen(); o = await s.read(); errs.push(...gapErrs(o, w).map((x) => `with every branch filtered out: ${x}`)); if (!o.button) errs.push('the list\'s button went');
    const at = new Map(w.steps.map((x) => [x.id, x.at])); timed = o.items.filter((x) => x.is === 'step' && at.get(x.id) !== null).map((x) => x.id); assert.deepEqual(p.errors, []); await s.page.close();
  }
  free(); assert.ok(!timed.length && o.items.some((x) => x.is === 'step'), `the setting: steps with a time are still drawn: ${timed}`); assert.deepEqual(few(errs), []);
});

test('S-052 AC1: while only the newest steps are here: "Show earlier events" in both places, after the "still loading" line, and the number once the whole list is in', async (t) => {
  const w = await slow(t); const free = w.gh.hold(HELD); const p = await phone(w, { kept: false }); const errs = []; const open = async (hash) => { const s = await p.at(hash, { wait: false }); await s.until('the head\'s rows', (o) => o.ids.length > 0, 30000); await s.pace(1); await s.page.waitForTimeout(600); assert.equal(await s.x(() => document.querySelector('[data-k="tl-page"]').hasAttribute('data-head')), true, 'the setting: the whole list is in'); return s; };
  let s = await open(P(SD)); const known = new Set((await s.read()).items.map((x) => x.id)); for (let k = 0; k < 2; k += 1) { const o = await s.read(); assert.equal(o.button && o.button.words, 'Show earlier events', 'the setting: the list\'s button'); errs.push(...gapErrs(o, w).map((x) => `the newest steps alone, after ${k} loads: ${x}`)); if (!k) errs.push(...await load(s)); }
  // Further down the head holds stretches with steps missing between them. Opened at a step some way into one of them, the
  // list begins right there, so a "still loading" line can stand right above the earliest step.
  for (let k = 0; k < 24; k += 1) { if (!(await s.x((q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, BUTTON))) break; await s.page.waitForTimeout(250); }
  const l = (await s.read()).items.filter((x) => !x.part && (x.is === 'step' || x.is === 'loading')); const cuts = l.map((x, i) => i).filter((i) => l[i].is === 'loading' && i > 0 && l.slice(i + 1, i + 13).length === 12 && l.slice(i + 1, i + 13).every((x) => x.is === 'step')); assert.ok(cuts.length, 'the setting: no stretch of 12 steps after a "still loading" line'); let met = 0; const seen = [];
  for (const i of cuts) for (const d of [10, 9, 11, 8, 12]) { if (met) break; s = await open(E(SD, l[i + d].id)); const o = await s.read(); const [e] = earliest(o, w); const up = o.items.slice(0, Math.max(0, o.items.findIndex((x) => x.id === (e || {}).id))).reverse().find((x) => !['gap', 'heading'].includes(x.is)); seen.push(`${d}: ${up && up.is}, ${o.button ? 'button' : 'no button'}`); if (up && up.is === 'loading' && o.button) met += 1; errs.push(...gapErrs(o, w).map((x) => `after a "still loading" line: ${x}`)); }
  assert.ok(met, `the setting: no "still loading" line right above the earliest step: ${seen}`);
  w.line.go(); free(); await s.pace(20); await s.until('the whole list', async () => !(await s.x(() => document.querySelector('[data-k="tl-page"]').hasAttribute('data-head'))), 60000); await s.settle(); const o = await s.read(); assert.match(o.button ? o.button.words : 'none', /^Earlier: \d+ more events/, 'the setting: the list\'s button'); errs.push(...gapErrs(o, w).map((x) => `the whole list: ${x}`)); assert.deepEqual(few(errs), []); assert.deepEqual(p.errors, []);
});
