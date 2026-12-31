// join-test: S-038/J2
// S-038 AC3 as S-056 AC2 changes it: which pull request a confirmed row stands under, or none, is the full reading's, whatever
// comes to stand beside it and wherever the line of the older steps stands. Whether the row or a heading says the number isn't
// compared. And a step folded into another is confirmed only with that one (point 4). Without a browser. Check author, from
// specs/S-038.md (frozen 2026-12-27), S-035 and S-056 (frozen 2026-12-31), written blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { NOW, copy } from './s038-story.mjs';
import { open, setOf, isCut, pullsOf, rowsOf, judge, grey, close, FIRST, OLDER } from './s038-desk.mjs';
import { filesOf, wrongOf } from './s038-door.mjs';
import { prove, at } from './s038-prove.mjs';
import { CASES, numbers, full, moved, folds, alone } from './s038-number.mjs';

after(close); const say = (x) => x.split('/').slice(2).join('/').slice(-60);
describe('S-038, a pull request\'s number beside what changes', { concurrency: 1 }, () => {
  for (const c of CASES) {
    let kept = null; const given = async () => (kept ||= await (async () => { const was = c.make(); const set = isCut(await setOf(was)); const s = Object.assign(copy(was), { host: was.host, from: was.from }); c.newer(s); return { s, set }; })());
    test(`AC3: ${c.name}: no confirmed row stands under another pull request than at the end, and no step is confirmed before the one it is folded into`, { timeout: 600000 }, async (t) => {
      const { s, set } = await given(); const { end, numbers: job } = await full(s); const ids = c.about(s, end); assert.ok(ids.every((x) => x && end.has(x)), `the setting: a row the case is about isn't in the full reading: ${ids}`); const order = [...end.keys()]; assert.deepEqual(ids.map((x) => order.indexOf(x) - order.indexOf(ids[0])), ids.map((x, i) => i), 'the setting: they don\'t stand next to each other in the full reading');
      const d = await open(s, set, { hold: ['reads'] }); const looks = []; const look = async (what) => { await d.unfold(); looks.push({ what, rows: numbers(d), ids: d.rows().map((r) => r.attrs['data-event']) }); };
      await look('at the opening'); for (let i = 0; i < 12 && !FIRST.test(d.text()); i += 1) { await d.pass(5000); await look(`${(i + 1) * 5} seconds on`); } assert.match(d.text(), FIRST, 'the setting: the newest steps were never checked'); const early = rowsOf(d); if (c.line) assert.ok(d.text().includes(OLDER), 'the setting: the line of the older steps isn\'t there');
      const mid = looks.at(-1).rows; const inside = await folds(d); d.go(); for (let i = 0; i < 48 && grey(d); i += 1) { await d.pass(5000); if (grey(d)) await look('while the rest was read'); } assert.ok(!grey(d), 'the setting: the grey never went'); await d.unfold(); const last = numbers(d); const lastRows = rowsOf(d); close();
      for (const x of ids) t.diagnostic(`${say(x)}: ${looks.map((l) => l.rows.find((r) => r.id === x)).map((r) => (r ? `${r.checked ? 'checked' : 'grey'}, ${r.on ? `${r.on} #${r.number}` : 'none'}` : 'not drawn')).filter((y, i, l) => y !== l[i - 1]).join(' > ')} > at the end ${(({ on, number }) => (on ? `${on} #${number}` : 'none'))(last.find((r) => r.id === x) || {})}`);
      assert.ok(mid.filter((r) => r.checked).length > 20, 'the setting: hardly a step was confirmed early');
      if (c.gains) { const l = looks[0].rows.find((r) => r.id === ids[0]); assert.deepEqual([l?.number ?? null, job.find((r) => r.id === ids[0]).number, last.find((r) => r.id === ids[0])?.number], [null, c.gains, c.gains], 'the setting: the spec\'s number doesn\'t come with what is newer'); const m = mid.find((r) => r.id.endsWith(`/merge/${s.host}`)); assert.ok((m || c.unseen) && !m?.checked, /* a new step that waits may be left out till the end */ `the setting: the merge isn't there, or is checked: ${JSON.stringify(m)}`); }
      if (c.host) { const h = inside.find((f) => f.host === ids[0]); assert.ok(h && h.steps.length === 2, `the setting: nothing is folded in the merge: ${JSON.stringify(h)}`); t.diagnostic(`the merge is ${h.checked ? 'checked' : 'grey'}, and in it ${h.steps.map((x) => (x.checked ? 'checked' : 'grey')).join(', ')}`); }
      const o = { looks, last, inside, job }; const errs = (x) => [...moved(x.looks, x.last), ...moved(x.looks, x.job, 'in the full reading'), ...alone(x.inside)];
      // Each run shows that the case can turn red: faults planted in what was read must be found.
      const set1 = (early, late) => (x) => { if (!x.looks.some((l) => l.rows.some((r) => r.id === ids[0]))) x.looks.at(-1).rows.push({ id: ids[0] }); /* one that the page never drew early */ for (const l of x.looks) for (const r of l.rows) if (r.id === ids[0]) Object.assign(r, { checked: true, title: null }, early); for (const l of [x.last, x.job]) Object.assign(l.find((r) => r.id === ids[0]), { title: null }, late); };
      const row = { on: 'row', number: '7' }; const head = { on: 'heading', number: '7', title: 'A' }; const none = { on: null, number: null }; const more = (f) => { const x = structuredClone(o); f(x); return errs(x).filter((e) => !errs(o).includes(e)); };
      const plant = { 'another number': set1(row, { ...row, number: '8' }), 'another number on the heading': set1(head, { ...head, number: '8' }), 'a number that comes late': set1(none, row), 'a heading that comes late to a row with no number': set1(none, head), 'a number that goes': set1(row, none), 'a step confirmed before its host': (x) => { x.inside = [{ host: 'o/r/merge/x', checked: false, steps: [{ id: 'o/r/commit/y', checked: true }] }]; } };
      for (const [what, f] of Object.entries(plant)) assert.ok(more(f).length, `the check itself: the planted fault "${what}" isn't found`);
      // And what S-056 allows must not be found: the number only moves, or the heading's words change.
      for (const [what, f] of Object.entries({ 'a number that goes to a heading': set1(row, head), 'a number that leaves the heading': set1(head, row), 'a heading that changes its words': set1(head, { ...head, title: 'B' }) })) assert.deepEqual(more(f), [], `the check itself: ${what} is found, and it only moves`);
      assert.deepEqual(errs(o), []); assert.deepEqual(judge(early, end), []); 
      // The finished page may itself stand apart from the job's reading, as it did before S-038 (README.md, "Where the phone and the job could go apart"): told, not held against it.
      for (const e of judge(new Map([...lastRows].map(([k2, r]) => [k2, { ...r, checked: true }])), end)) t.diagnostic(`the finished page, against the full reading: ${e.slice(0, 260)}`);
    });
    test(`AC3: ${c.name}: nothing goes wrong through the command that only prints`, { timeout: 600000 }, async () => { const { s, set } = await given(); const m = at({ r: s.r, pulls: pullsOf(s), now: NOW }); assert.deepEqual(wrongOf(await prove('whole', m), await prove('phone', { ...m, set: filesOf(set) })), []); });
  }
});
