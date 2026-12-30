// What the year ahead counts (s038-year.mjs), on a small page of our own, watched as a phone's is, not the desk's. Check
// author, 30 December 2026, from specs/S-037.md:53-57 and specs/S-038.md:23.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { browser, closeBrowser } from '../S-027/s027-phone.mjs';
import { greys, ending } from './s038-grey.mjs';
import { watch } from './s038-measured.mjs';
import { headed, newestOfHead, yearOf } from './s038-year.mjs';

after(closeBrowser); const T = { timeout: 60000 }; const ids = (a, n) => Array.from({ length: n }, (_, i) => `${a}${i}`);
const row = (id) => `<div data-event="${id}"><b>${id}</b></div>`; const PAGE = `<!doctype html><div data-k="tl-page" data-head class="reading"><p id="says">Older steps are still being checked</p><div data-k="tl-list">${ids('h', 20).map(row).join('')}</div></div>`;
// The page under its head has the head's 20 rows; the whole list brings 200 other steps. `acts`: what happens, one after the other, each in its own draw.
async function run(...acts) {
  const p = await (await browser()).newPage(); try {
    await p.setContent(PAGE); await p.evaluate(greys); await p.evaluate(ending); await p.evaluate(headed, [...ids('h', 20), 'folded']); await p.evaluate(watch);
    await p.evaluate(() => { window.mark = (a, from, to) => { for (let i = from; i < to; i += 1) document.querySelector(`[data-event="${a}${i}"]`).setAttribute('data-checked', ''); }; window.whole = () => { document.querySelector('[data-k="tl-page"]').removeAttribute('data-head'); document.querySelector('[data-k="tl-list"]').insertAdjacentHTML('beforeend', Array.from({ length: 200 }, (_, i) => `<div data-event="o${i}"><b>o${i}</b></div>`).join('')); }; window.last = () => { document.querySelector('.reading').classList.remove('reading'); document.querySelector('#says').remove(); for (const e of document.querySelectorAll('[data-checked]')) e.removeAttribute('data-checked'); }; });
    const at = []; for (const a of ["document.querySelector('#says').append('.')", ...acts]) { at.push(await p.evaluate(`(() => { ${a}; return Date.now(); })()`)); await p.waitForTimeout(150); } const t = await p.evaluate(() => window.__s038t); return { at: at.slice(1), t, y: yearOf(t) };
  } finally { await p.close(); }
}
const near = (x, at) => assert.ok(x >= at && x < at + 140, `${x - at} ms after the draw it belongs to`);

test('S-037 AC2: the fault: other steps of the two weeks are confirmed first; the head\'s own aren\'t, and the time isn\'t theirs', T, async () => { const r = await run('whole()', "mark('o', 0, 200)", "mark('h', 0, 20)"); assert.equal(r.y.drawn, 20); near(r.y.at, r.at[2]); assert.ok(r.t.n.find(([, k]) => k >= 0.9 * 220)[0] < r.at[2], 'the setting: by the two weeks\' own count they stood confirmed before'); assert.equal(r.y.before, 0); });
test('S-037 AC2: the other way round: the head\'s stand confirmed before the whole list lands, whatever comes late', T, async () => { const r = await run("mark('h', 0, 20)", 'whole()', "mark('o', 0, 200)"); near(r.y.at, r.at[0]); assert.equal(r.y.before, 20); });
test('S-037 AC2: 17 of 20 aren\'t 9 in 10, 18 are; one that shows no row doesn\'t count', T, async () => { const r = await run("mark('h', 0, 17)", 'whole()', "mark('h', 17, 18)"); near(r.y.at, r.at[2]); assert.equal(r.y.before, 17); near(r.y.first, r.at[0]); assert.equal((await run("mark('h', 0, 17)", 'whole()')).y.at, null); });
test('S-037 AC2: a step that is greyed again isn\'t confirmed, and the marks that go with the last grey stay counted', T, async () => { const un = "for (const e of document.querySelectorAll('[data-checked]')) e.removeAttribute('data-checked')"; const r = await run("mark('h', 0, 20)", un, 'whole()', "mark('h', 0, 20)", 'last()'); near(r.y.at, r.at[3]); assert.equal(r.y.early, 20); assert.equal((await run("mark('h', 0, 20)", un)).y.at, null); });
test('S-037 AC2: the older steps a head carries round what waits aren\'t its newest', () => { const e = (id, occurred_at) => ({ id, number: '1', title: 'x', state: 'x', occurred_at }); assert.deepEqual(newestOfHead({ built: { value: { events: [e('new', '2026-12-25T00:00:00Z'), e('old', '2026-03-01T00:00:00Z'), e('edge', '2026-12-12T15:30:00Z')] } } }, '2026-12-26T15:30:00Z'), ['new', 'edge']); });
test('S-037 AC2: a page that draws none of them has no time', () => { const y = yearOf({ whole: 5 }); assert.equal(y.at, null); assert.equal(y.drawn, 0); });
