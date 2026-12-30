// S-052 AC3 and J1: the gap line keeps to the list's own steps, whatever is folded or opened; and the awkward cases of the
// list's window: an old step's address, steps at one moment, a push as the line is pressed.
// Check author, from specs/S-052.md (frozen 2026-12-30), before any work exists.
// join-test: S-052/J1
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { git } from '../S-049/s049-fold.mjs';
import { world, phone, few, pull, at, part, earliest, gapErrs, maker, P, SD, ML, REPO, FIRST, HOUR } from './s052-gap.mjs';

const stands = (o) => { const i = o.items.findIndex((x) => x.is === 'gap'); return i < 0 ? undefined : o.items[i].part; };
test('S-052 AC3, J1: folds', { concurrency: 1 }, async (t) => {
  const w = await world(t); const p = await phone(w); const id = (n) => w.steps.find((x) => x.n === n).id;

  await t.test('AC3: a milestone the owner opened keeps its own "Earlier here"; its steps are not in the line\'s number, and the line never stands above one of them', async () => {
    const s = await p.at(P(SD)); await s.seen(); const was = await s.read(); await s.choose('3.1', true); const opened = ['3.1']; const o = await s.read(); const errs = gapErrs(o, w, { opened }); const here = (x) => x.items.filter((y) => y.is === 'here' && y.part === '3.1'); assert.ok(o.items.filter((x) => x.part === '3.1' && x.is === 'step').length >= 20, 'the setting: 3.1 shows few steps'); if (here(o).length !== 1) errs.push(`${here(o).length} lines "Earlier here" in it`);
    const own = (x) => { const drawn = new Set(x.items.filter((y) => y.is === 'step').map((y) => y.id)); return drawn; }; const n = (x) => Number((x.gaps[0] || { words: '' }).words.replace(/.*?(\d+) more.*/, '$1')); if (n(o) > n(was)) errs.push(`the line counted ${n(was)} before it was opened, and ${n(o)} after`);
    const shown = own(o).size; await s.x(() => { const b = window.__g.all('button').find((e) => /^Earlier here/.test(e.innerText.trim())); b.click(); }); await s.page.waitForTimeout(900); await s.seen(); const z = await s.read(); assert.ok(own(z).size > shown, 'the setting: "Earlier here" brought nothing in'); errs.push(...gapErrs(z, w, { opened }).map((x) => `after "Earlier here": ${x}`)); if (n(z) !== n(o)) errs.push(`"Earlier here" changed the line's number from ${n(o)} to ${n(z)}`);
    await s.put(at(pull(720))); const q = await s.press('gap', 'script'); errs.push(...q.errs, ...gapErrs(q.now, w, { opened }).map((x) => `after a press: ${x}`)); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC3: folding the milestone the line stands in takes it along, and it stands above the earliest step still drawn; opened again by the owner, the milestone is theirs and the line stays out of it', async () => {
    const s = await p.at(P(SD)); await s.seen(); const o = await s.read(); assert.ok(earliest(o, w).some((x) => x.part === '3.2'), 'the setting: the earliest step isn\'t in 3.2'); const errs = gapErrs(o, w).map((x) => `at the opening: ${x}`); await s.set('3.2', false); const a = await s.read(); assert.ok(a.button, 'the setting: nothing is left out'); errs.push(...gapErrs(a, w).map((x) => `3.2 folded: ${x}`)); await s.set('3.2', true); const b = await s.read(); errs.push(...gapErrs(b, w, { opened: ['3.2'] }).map((x) => `3.2 opened by the owner: ${x}`)); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC3: folding the phase does the same', async () => {
    const s = await p.at(P(SD)); await s.seen(); await s.set('3', false); const o = await s.read(); const errs = gapErrs(o, w).map((x) => `phase 3 folded: ${x}`); await s.set('3', true); errs.push(...gapErrs(await s.read(), w).map((x) => `and opened again: ${x}`)); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1, AC3: where the newest steps all stand in the milestone the owner opened, the list draws none of its own: no line, and the list\'s button stays', async () => {
    let s = await p.at(P(ML)); await s.settle(); await s.choose('3.1', true); s = await s.reopen(P(ML)); await s.settle(); const o = await s.read(); assert.ok(o.button && o.items.some((x) => x.is === 'step') && o.items.filter((x) => x.is === 'step').every((x) => x.part === '3.1'), `the setting: ${o.button && o.button.words}, ${o.items.filter((x) => x.is === 'step' && x.part !== '3.1').length} steps outside it`); assert.deepEqual(few(gapErrs(o, w, { opened: ['3.1'] })), []); await s.page.close();
  });

  await t.test('J1: a list drawn round an old step, with later steps left out too, and steps at one moment', async () => {
    const errs = []; for (const n of ['30', '3.1.20', '3.2.1.3']) { const s = await p.at(P(SD)); await s.atStep(id(n)); const o = await s.read(); assert.ok(o.button && o.items.some((x) => x.is === 'later'), `the setting: at ${n}: nothing left out on both sides`); errs.push(...gapErrs(o, w).map((x) => `at ${n}: ${x}`)); const row = await s.rowRead(); assert.equal(row.step, id(n)); const z = await s.press('gap', 'script'); errs.push(...z.errs.map((x) => `at ${n}: ${x}`), ...(await s.errs(`at ${n}, after a press`))); await s.page.close(); } assert.deepEqual(few(errs), []);
  });
  assert.deepEqual(p.errors, []);
});

test('S-052 AC3, J1: a sprint the page opened inside a milestone the owner opened: its steps are the list\'s own, and the line stands in it', async (t) => {
  // A second sprint, its pull request opened before all else the list draws of its own, and merged last.
  const w = await world(t, { more: (y) => { const m = maker(y.sd, y.gh, SD, 990); const plan = git(y.sd.dir, ['show', 'main:docs/projects/P-001.md']); assert.ok(plan.includes('sprints: PR #710')); m.record(-7, { 'docs/projects/P-001.md': plan.replace('sprints: PR #710', 'sprints: PR #710, PR #740') }, 'Name a second sprint', { spec: null }); const [c] = m.work('work/sigma', 47.2, 1, { say: 'Sigma' }); y.x.pulls[740] = m.pull({ number: 740, title: 'Sigma sample branch', branch: 'work/sigma', tip: c, from: 47.6, to: 100, how: 'merged' }); m.done(); } });
  const p = await phone(w); let s = await p.at(P(SD)); await s.seen(); const sprint = w.steps.find((x) => x.id === pull(740)).n.split('.').slice(0, 3).join('.'); await s.choose('3.2', true); s = await s.reopen(P(SD)); await s.seen(); const o = await s.read(); const open = o.items.find((x) => x.is === 'part' && x.n === sprint); assert.ok(open && open.open && sprint.split('.').length === 3, `the setting: the sprint ${sprint} isn't open`); const [e] = earliest(o, w, ['3.2']); assert.equal(e.part, sprint, 'the setting: the earliest step isn\'t in the sprint');
  assert.deepEqual(few(gapErrs(o, w, { opened: ['3.2'] })), []); assert.equal(stands(o), sprint); assert.deepEqual(p.errors, []);
});

test('S-052 J1: a push that lands as the line is pressed: the row being read stays, the line stands right, and both the older steps and the new one are there', async (t) => {
  const w = await world(t); const p = await phone(w); const s = await p.at(P(SD)); await s.seen(); await s.put(at(pull(720))); let sha = null; const push = () => { const m = maker(w.sd, w.gh, SD, 995); sha = m.record((w.now() - 60000 - FIRST) / HOUR, { 'docs/s052-landed.txt': 'landed\n' }, 'A step that lands as the line is pressed', { spec: null }); m.done(); w.moved(SD); return `${REPO}/commit/${sha}`; };
  await s.pace(20); const o = await s.press('gap', 'script', { meanwhile: push }); await s.x((r) => window.__g.begin(r), o.row); const id = `${REPO}/commit/${sha}`; await s.until('the step that was pushed', async () => (await s.drawnIds()).includes(id), 40000); await s.page.waitForTimeout(500); await s.pace(1); await s.seen(); const l = await s.x(() => window.__g.end()); const z = await s.read(); const errs = [...o.errs, ...gapErrs(z, w)]; const f = await s.focus(); if (f !== `the step ${o.row.step}`) errs.push(`the push has landed, and the focus is on ${f}, not on the row being read`);
  const ids = z.items.filter((x) => x.is === 'step').map((x) => x.id); const lost = o.now.items.filter((x) => x.is === 'step' && !ids.includes(x.id)); if (lost.length) errs.push(`${lost.length} steps went as the push landed`); const y = l.filter((f) => f.y !== null).map((f) => f.y); if (Math.max(...y) - Math.min(...y) > 2) errs.push(`the row being read moved ${(Math.max(...y) - Math.min(...y)).toFixed(1)} px as the push landed`); if (l.some((f) => f.gap !== f.top)) errs.push('in some pictures the two controls didn\'t read the same'); assert.deepEqual(few(errs), []); assert.deepEqual(p.errors, []);
});
