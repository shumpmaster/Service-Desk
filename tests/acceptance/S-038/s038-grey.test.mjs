// The measuring's own checks, before any time is taken with it: what counts as the last grey (s038-grey.mjs), and that the
// desk's worker starts from the desk's own address, with the lent opener, as slow as the page (s038-worker.mjs,
// s038-slow.mjs). Small pages of our own, not the desk's. Check author, 30 December 2026, for specs/S-038.md AC1 (frozen
// 2026-12-27).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { browser, closeBrowser } from '../S-027/s027-phone.mjs';
import { greys, ending } from './s038-grey.mjs';
import { lendPage, openerOf, servesWorkers } from './s038-worker.mjs';
import { can, slowWorkers, spin } from './s038-slow.mjs';

after(closeBrowser); const sleep = (ms) => new Promise((k) => { setTimeout(k, ms); });
const PAGE = `<!doctype html><style>.reading{color:#999} .pale{color:#999}</style><div data-k="tl-page"><div data-k="tl-branch-map"><i id="mark">1</i></div><div data-k="tl-list">
<h3 id="head">A sprint</h3><div data-event="a" id="a"><b>One</b><button data-roll id="fold">2 steps folded</button></div><div data-event="b" id="b"><b>Two</b><i class="d" id="dot"></i></div>
</div><div class="tl-work" id="work">At work now <i class="d reading"></i> Checking Service-Desk…</div></div>`;
const run = async (js, { late = null } = {}) => {
  const p = await (await browser()).newPage(); try { await p.setContent(PAGE); await p.evaluate(greys); await p.evaluate(ending); await p.evaluate(js); await p.evaluate(() => { window.t = {}; const end = window.__s038Ending(window.t); window.from = Date.now(); setInterval(() => end(!window.__s038Greys().length && !window.__s038Marked()), 50); }); if (late) await p.evaluate(late); await sleep(6500); return await p.evaluate(() => ({ all: window.t.all ? window.t.all - window.from : null, late: window.t.late || [], fade: window.t.fade || 0, work: window.t.work })); } finally { await p.close(); }
};
test('AC1: the dot in "At work now" doesn\'t keep the list from being all confirmed', { timeout: 60000 }, async () => { const r = await run(() => {}); assert.ok(r.all !== null && r.all < 500, `the end: ${r.all} ms`); assert.deepEqual(r.late, []); assert.equal(r.work, true, 'the record says that it was still being read'); });
for (const [what, js] of Object.entries({
  'a grey step': () => document.querySelector('#a').classList.add('reading'), 'the grey line of folded steps': () => document.querySelector('#fold').classList.add('reading'), 'a grey dot in a step, of the same class as the one in "At work now"': () => document.querySelector('#dot').classList.add('reading'),
  'a step that stays grey as GitHub couldn\'t be read': () => document.querySelector('#a').classList.add('asread'), 'a grey heading': () => document.querySelector('#head').classList.add('reading'), 'a grey mark of the map': () => document.querySelector('#mark').classList.add('reading'), 'the whole page grey': () => document.querySelector('[data-k="tl-page"]').classList.add('reading'),
  'a grey step drawn inside "At work now"': () => { const w = document.querySelector('#work'); w.append(document.querySelector('#b')); document.querySelector('#b').classList.add('reading'); }, 'a dashed circle left on a step (S-055)': () => { const c = document.createElement('i'); c.dataset.still = ''; document.querySelector('#a').append(c); }, 'a step still marked as one of the first': () => document.querySelector('#a').setAttribute('data-checked', ''),
})) test(`AC1: ${what} keeps the end from being taken`, { timeout: 60000 }, async () => assert.equal((await run(js)).all, null));
for (const [what, id] of [['a step', '#a b'], ['the line of folded steps', '#fold']]) test(`AC1: ${what} that is grey by another name than the page's own is still found: the end is when it changes`, { timeout: 60000 }, async () => {
  const r = await p2(id); assert.ok(r.all >= 1900 && r.all < 3000, `the end: ${r.all} ms, and it changed at 2000`); assert.deepEqual(r.late, ['a']);
});
const p2 = (id) => run(`document.querySelector('${id}').classList.add('pale')`, { late: `setTimeout(() => document.querySelector('${id}').classList.remove('pale'), 2000)` });

test('AC1: a look that still changes within the fade adds to the known error of the end, by as much', { timeout: 60000 }, async () => { const r = await run("document.querySelector('#a b').classList.add('pale')", { late: "setTimeout(() => document.querySelector('#a b').classList.remove('pale'), 700)" }); assert.ok(r.all < 500 && r.fade >= 600 && r.fade <= 1200, `${r.all} ms, and ${r.fade}`); assert.deepEqual(r.late, []); });

// A page with the desk's rule on scripts, and a worker that says whether it can open a packed file.
async function site() {
  const server = http.createServer((q, r) => { const js = /\.js/.test(q.url); r.writeHead(200, { 'content-type': js ? 'text/javascript' : 'text/html', 'content-security-policy': "script-src 'self'" }); r.end(q.url === '/part.js' ? 'export const part = 1;' : js ? `${q.url === '/build.js?module' ? "import { part } from './part.js';" : ''}self.onmessage = () => { let opens = true; try { new DecompressionStream('brotli'); } catch { opens = false; } self.postMessage({ opens, at: self.location.pathname }); };` : '<!doctype html><title>.</title>'); }); await new Promise((k) => { server.listen(0, '127.0.0.1', k); }); return { server, url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((k) => { server.closeAllConnections(); server.close(k); }) };
}
test('AC1: the worker starts from the desk\'s own address, under the page\'s own rule on scripts, and opens packed files', { timeout: 60000 }, async (t) => {
  const s = servesWorkers(await site()); t.after(s.close); s.workers = await openerOf({ slowed: 4 }); t.diagnostic(`${s.workers.length} letters go out before the worker's own file`); const c = await (await browser()).newContext(); t.after(() => c.close()); await lendPage(c, { slowed: 4 }); const p = await c.newPage(); await p.goto(s.url);
  for (const type of ['module', 'classic']) { const r = await p.evaluate((x) => new Promise((k) => { const w = new Worker(`/build.js?${x}`, { type: x }); w.onerror = () => k('refused'); w.onmessage = (e) => k(e.data); w.postMessage(1); }), type); assert.deepEqual(r, { opens: true, at: '/build.js' }, type); }
  assert.deepEqual(s.lentTo, ['/build.js?module', '/build.js?classic'], 'the opener goes out once for each worker, and not with what it imports'); assert.equal(await p.evaluate(() => { try { new DecompressionStream('brotli'); return true; } catch { return false; } }), true, 'the page opens them too');
});
test('AC1: a worker held back is as slow as the page, by the same piece of work, and one left alone is not', { timeout: 120000, skip: can().ok ? false : can().why }, async (t) => {
  const s = await site(); t.after(s.close); const c = await (await browser()).newContext(); t.after(() => c.close()); const p = await c.newPage(); await p.goto(s.url); const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const three = async (x) => { const l = []; for (let i = 0; i < 3; i += 1) l.push((await x.evaluate(spin))[0]); return l.sort((a, b) => a - b)[1]; }; const start = async () => { const w = p.waitForEvent('worker'); await p.evaluate(() => { new Worker('/build.js'); }); return w; };
  const page = await three(p); const free = await three(await start()); const h = slowWorkers(4); const w = await start(); h.now(); const held = await three(w); const did = h.end(); t.diagnostic(`page ${Math.round(page)} ms, worker alone ${Math.round(free)}, held back ${Math.round(held)}; ${JSON.stringify(did)}`);
  assert.ok(free < page * 0.5, 'the setting: a worker left alone is quicker'); assert.ok(held > page * 0.8 && held < page * 1.25, `${(held / page).toFixed(2)} of the page's time`);
});
