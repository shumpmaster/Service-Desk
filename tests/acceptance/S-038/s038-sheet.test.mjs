// S-038 AC3, by the ruling of 31 December 2026 under it (L-0305): nothing unchecked looks checked. The plan names the row only;
// the ruling adds what a step's sheet shows of its session and of what is rolled up in it, "Show N more steps", the sessions sheet
// and the reader's word on who recorded it. While anything is still being checked they stand grey, as the fold's line does; once
// all is read they are plain; and no word of them changes. In a browser. Check author, 31 December 2026, written blind to the
// build's mend.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, newest, settle, all, rows, finished, flat, PAGE, FIRST } from './s038-world.mjs';
import { filled, PLACES, takeAll, wrongGrey } from './s038-sheet.mjs';

describe('S-038, a step\'s sheet while the rest is still being checked', { concurrency: 1 }, () => {
  test('AC3, L-0305: what a sheet, a long fold, the sessions sheet and the reader show that rests on all the records stands grey until all is read, and its words stay', { timeout: 300000 }, async (t) => {
    const w = await world(t, { sample: { big: 0, onBig: 0 }, before: filled }); const places = PLACES(w); const go = w.hold('reads'); const s = await w.device.open(PAGE); await newest(w, s); await all(s); await settle(s);
    const over = await takeAll(s, places, PAGE, rows); assert.match(await flat(s), FIRST, 'the setting: the check ended while the sheets were read'); go(); await finished(w, s); const then = await takeAll(s, places, PAGE, rows);
    for (const p of places) if (p.step) assert.equal(over.checked[p.name], true, `the setting: ${p.name}: its step isn't confirmed early`); assert.match(over.grey || '', /^rgb/, 'the setting: no line of what is folded in the merge'); assert.notEqual(over.grey, then.grey, 'the setting: the line of the fold isn\'t grey while it is checked');
    // Each run shows that the case can turn red: from a reading made right, one fault at a time.
    const right = structuredClone(over); const done = structuredClone(over); for (const p of places) for (const q of p.words) for (const [o, look] of [[right, over.grey], [done, q.dark ? 'dark' : over.grey]]) for (const y of o.places[p.name]) if ((!q.part || y.part === q.part) && q.re.test(y.text)) y.look = look; assert.deepEqual(wrongGrey(places, right, done), [], 'the check itself: a right page is found wrong');
    for (const p of places) for (const q of p.words) { const hit = (o) => o.places[p.name].find((y) => (!q.part || y.part === q.part) && q.re.test(y.text)); for (const [what, f] of [['not grey', (a) => { hit(a).look = 'dark'; }], ['other words', (a, z) => { hit(z).text = 'It took: 3 h'; }], ...(q.dark ? [['grey for good', (a, z) => { hit(z).look = over.grey; }]] : [])]) { const a = structuredClone(right); const z = structuredClone(done); f(a, z); assert.equal(wrongGrey(places, a, z).length, 1, `the check itself: ${p.name}, ${q.what}, ${what}: not found`); } }
    // A confirmed step's own title on its sheet is no part of it: it stays as it is at the end.
    assert.deepEqual([...wrongGrey(places, over, then), ...places.filter((p) => p.step && !p.fold && /^the sheet/.test(p.name) && over.title[p.name] !== then.title[p.name]).map((p) => `${p.name}: its title is grey, and its step is confirmed`)], []);
  });
});
