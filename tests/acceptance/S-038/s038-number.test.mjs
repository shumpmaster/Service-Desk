// join-test: S-038/J2
// S-038 AC3: what a confirmed row shows of its pull request, the number on the row or the card's heading over it, is the full
// reading's, whatever comes to stand beside it and wherever the line of the older steps stands (point 1, "everything the row
// shows"); and a step folded into another is confirmed only with that one (point 4). Without a browser. Check author, from
// specs/S-038.md (frozen 2026-12-27) and specs/S-035.md, 31 December 2026, written blind to the build's mend.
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
    test(`AC3: ${c.name}: no confirmed row's number or heading moves, and no step is confirmed before the one it is folded into`, { timeout: 600000 }, async (t) => {
      const { s, set } = await given(); const { end, numbers: job } = await full(s); const ids = c.about(s, end); assert.ok(ids.every((x) => x && end.has(x)), `the setting: a row the case is about isn't in the full reading: ${ids}`); const order = [...end.keys()]; assert.deepEqual(ids.map((x) => order.indexOf(x) - order.indexOf(ids[0])), ids.map((x, i) => i), 'the setting: they don\'t stand next to each other in the full reading');
      const d = await open(s, set, { hold: ['reads'] }); const looks = []; const look = async (what) => { await d.unfold(); looks.push({ what, rows: numbers(d), ids: d.rows().map((r) => r.attrs['data-event']) }); };
      await look('at the opening'); for (let i = 0; i < 12 && !FIRST.test(d.text()); i += 1) { await d.pass(5000); await look(`${(i + 1) * 5} seconds on`); } assert.match(d.text(), FIRST, 'the setting: the newest steps were never checked'); const early = rowsOf(d); if (c.line) assert.ok(d.text().includes(OLDER), 'the setting: the line of the older steps isn\'t there');
      const mid = looks.at(-1).rows; const inside = await folds(d); d.go(); for (let i = 0; i < 48 && grey(d); i += 1) { await d.pass(5000); if (grey(d)) await look('while the rest was read'); } assert.ok(!grey(d), 'the setting: the grey never went'); await d.unfold(); const last = numbers(d); const lastRows = rowsOf(d); close();
      for (const x of ids) t.diagnostic(`${say(x)}: ${looks.map((l) => l.rows.find((r) => r.id === x)).map((r) => (r ? `${r.checked ? 'checked' : 'grey'}, ${r.on ? `${r.on} #${r.number}` : 'none'}` : 'not drawn')).filter((y, i, l) => y !== l[i - 1]).join(' > ')} > at the end ${(({ on, number }) => (on ? `${on} #${number}` : 'none'))(last.find((r) => r.id === x) || {})}`);
      assert.ok(mid.filter((r) => r.checked).length > 20, 'the setting: hardly a step was confirmed early');
      if (c.host) { const h = inside.find((f) => f.host === ids[0]); assert.ok(h && h.steps.length === 2, `the setting: nothing is folded in the merge: ${JSON.stringify(h)}`); t.diagnostic(`the merge is ${h.checked ? 'checked' : 'grey'}, and in it ${h.steps.map((x) => (x.checked ? 'checked' : 'grey')).join(', ')}`); }
      const o = { looks, last, inside }; const errs = (x) => [...moved(x.looks, x.last), ...moved(x.looks, job, 'in the full reading'), ...alone(x.inside)];
      // Each run shows that the case can turn red: faults planted in what was read must be found.
      const row = (x, l) => l.find((r) => r.id === ids[0]); const k = looks.findIndex((l) => l.rows === mid); const plant = { 'a number that goes to a heading': (x) => { Object.assign(row(x, x.last), { on: 'heading', number: '7', title: 'A' }); Object.assign(row(x, x.looks[k].rows), { checked: true, on: 'row', number: '7' }); }, 'a number that comes late': (x) => { Object.assign(row(x, x.last), { on: 'row', number: '7' }); Object.assign(row(x, x.looks[k].rows), { checked: true, on: null }); }, 'a heading that changes its words': (x) => { Object.assign(row(x, x.last), { on: 'heading', number: '7', title: 'A' }); Object.assign(row(x, x.looks[k].rows), { checked: true, on: 'heading', number: '7', title: 'B' }); }, 'a step confirmed before its host': (x) => { x.inside = [{ host: 'o/r/merge/x', checked: false, steps: [{ id: 'o/r/commit/y', checked: true }] }]; } };
      for (const [what, f] of Object.entries(plant)) { const x = structuredClone(o); f(x); assert.ok(errs(x).filter((e) => !errs(o).includes(e)).length, `the check itself: the planted fault "${what}" isn't found`); }
      assert.deepEqual(errs(o), []); assert.deepEqual(judge(early, end), []); 
      // The finished page may itself stand apart from the job's reading, as it did before S-038 (README.md, "Where the phone and the job could go apart"): told, not held against it.
      for (const e of judge(new Map([...lastRows].map(([k2, r]) => [k2, { ...r, checked: true }])), end)) t.diagnostic(`the finished page, against the full reading: ${e.slice(0, 260)}`);
    });
    test(`AC3: ${c.name}: nothing goes wrong through the command that only prints`, { timeout: 600000 }, async () => { const { s, set } = await given(); const m = at({ r: s.r, pulls: pullsOf(s), now: NOW }); assert.deepEqual(wrongOf(await prove('whole', m), await prove('phone', { ...m, set: filesOf(set) })), []); });
  }
});
