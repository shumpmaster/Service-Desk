// S-029 AC1, AC2, AC4, AC5 and J2 on the screen: the joined copy in a real browser at 390 by 844, on S-027's sample
// projects, S-027's own desk, GitHub and phone (its files are used as they are, from inside the copy, so they serve the
// copy's src/public/). One browser at a time, and no fast clock: the page's time stands still, or is moved on by hand.
// Check author, from specs/S-029.md (frozen 2026-12-23), before any work exists. Red before the build: no join.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CODE, EARLY, copy, joinedCopy, read, write } from './s029-copy.mjs';

const from = (dir, f) => import(pathToFileURL(path.join(dir, 'tests/acceptance/S-027', f)).href);
let J; let why = null; try { J = await joinedCopy(); } catch (e) { why = e; }
const W = J && await from(J, 's027-world.mjs');
const it = (name, f) => test(name, async (t) => { if (why) throw new Error(`there is no joined copy to open: ${why.message}`); await f(t); });

const START = Date.parse('2026-12-20T18:00:00Z');
// Laid into the page before its code: time stands still at START and is moved on only by __pass(ms), which runs every
// timer that falls due; the timers run at the wall's own pace too. It also notes the workers and every break of the
// content rules. A worker's answer is a message that carries the number of a job the page gave it: a word it says of
// itself, that it has loaded, is none.
const watch = (start) => {
  const R = Date; let now = start; const timers = new Map(); let n = 1e6; const [st, ct] = [window.setTimeout.bind(window), window.clearTimeout.bind(window)];
  window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
  const fire = (id) => { const x = timers.get(id); if (!x) return; ct(x.h); if (x.every === null) timers.delete(id); else { x.due += Math.max(1, x.every); x.h = st(() => fire(id), x.every); } if (typeof x.f === 'function') x.f(...x.a); };
  const set = (f, ms, every, a) => { n += 1; const id = n; const wait = Math.max(0, Number(ms) || 0); timers.set(id, { f, a, every, due: now + wait, h: st(() => fire(id), wait) }); return id; };
  window.setTimeout = (f, ms, ...a) => set(f, ms, null, a); window.setInterval = (f, ms, ...a) => set(f, ms, Math.max(1, Number(ms) || 0), a);
  window.clearTimeout = window.clearInterval = (id) => { const x = timers.get(id); if (x) { ct(x.h); timers.delete(id); } else ct(id); };
  window.__pass = async (ms) => { const end = now + ms; for (;;) { const next = [...timers].filter(([, x]) => x.due <= end).sort((a, b) => a[1].due - b[1].due)[0]; if (!next) break; now = Math.max(now, next[1].due); fire(next[0]); await Promise.resolve(); } now = end; };
  const jobOf = (m) => (m && typeof m === 'object' ? Object.entries(m).filter(([, v]) => typeof v === 'number').map(String) : []);
  const K = window.Worker; window.__workers = []; window.Worker = class extends K { constructor(u, o) { super(u, o); const r = { url: new URL(u, location.href).pathname, answers: 0, said: 0, jobs: new Set() }; window.__workers.push(r); this.addEventListener('message', (e) => { r.said += 1; if (jobOf(e.data).some((j) => r.jobs.has(j))) r.answers += 1; }); this.jobs = r.jobs; } postMessage(m, ...a) { for (const j of jobOf(m)) this.jobs.add(j); super.postMessage(m, ...a); } };
  window.__said = false; new MutationObserver(() => { if (!window.__said && document.body && /The desk couldn['’]t load/.test(document.body.textContent)) window.__said = true; }).observe(document, { subtree: true, childList: true, characterData: true }); // said even for a moment
  window.__broke = []; addEventListener('securitypolicyviolation', (e) => window.__broke.push(`${e.violatedDirective} ${e.blockedURI}`));
};
async function open(t, w, hash, before = null) { const p = await w.phone({ init: `(${watch})(${START})` }); if (before) await before(p.context); const s = await p.open(hash); s.p = p; return s; }
// The screen at rest: the same words, and no request of the page's still out, for a second and a fifth.
async function rest(s, w, what, sel) {
  let was = null; let since = Date.now(); const end = Date.now() + 90000;
  for (;;) {
    const t = await s.page.evaluate((q) => (document.querySelector(q) && !document.querySelector('[data-k="tl-page"].reading') ? document.body.innerText : null), sel).catch(() => null); const out = w.desk.calls.filter((c) => c.status === null || (c.done === null && typeof c.status === 'number')).length;
    const k = JSON.stringify([t, w.desk.calls.length, out]); if (k !== was) { was = k; since = Date.now(); } else if (t && !out && Date.now() - since > 1200) return t;
    if (Date.now() > end) throw new Error(`${what} never came to rest: ${(await s.text()).slice(0, 600)}`); await s.page.waitForTimeout(100);
  }
}
const HOME = '#/t/'; const PROJECT = '#/t/p/Service-Desk'; const SCREENS = { home: '[data-screen="home"]', project: '[data-k="tl-now"]', needs: '[data-screen="needs"]' };
async function tour(s, w) { // home, a project's page and Needs you, by the owner's own way
  const got = { home: await rest(s, w, 'home', SCREENS.home) }; await s.go(PROJECT); got.project = await rest(s, w, 'the project\'s page', SCREENS.project); await s.openNeedsYou(); got.needs = await rest(s, w, 'Needs you', SCREENS.needs); return got;
}
const codeAsked = (w) => [...new Set(w.desk.files.map((f) => f.path).filter((f) => /\.m?js$/.test(f)))].sort();
const joinedOnly = (w) => assert.deepEqual(codeAsked(w).filter((f) => !CODE.map((c) => `/${c}`).includes(f) && f !== '/sw.js'), [], 'code files asked for beside AC1\'s');
const says = (s) => s.text().then((t) => t.replace(/[✕✗×✖⨯]/g, ' ').replace(/\s+/g, ' ').trim());
const FAILED = 'The desk couldn\'t load. Reload';
const failed = (s) => s.until('"The desk couldn\'t load." with Reload, and nothing else', async () => (await says(s)) === FAILED, 20000);
const drawn = (s, w, hash = PROJECT) => rest(s, w, hash, hash === PROJECT ? SCREENS.project : SCREENS.home);

describe('S-029 on the screen', { concurrency: 1 }, () => {
  it('AC2, AC1, AC5: joined, home, a project\'s page and Needs you show the same words as from the separate files; the worker starts and answers; no other code file is asked for; no content rule is broken', async (t) => {
    const D = await copy({ src: false }); const S = await from(D, 's027-world.mjs'); const a = await S.world(t, { speed: 1 }); await a.putSet(S.SD); const x = await open(t, a, HOME); const apart = await tour(x, a);
    assert.ok(codeAsked(a).length > CODE.length + 5, `the separate files were not what was opened: ${codeAsked(a)}`); assert.match(apart.project, /Service-Desk/); await x.page.close(); await (await from(D, 's027-phone.mjs')).closeBrowser();
    const w = await W.world(t, { speed: 1 }); await w.putSet(W.SD); const s = await open(t, w, HOME); const one = await tour(s, w); for (const k of Object.keys(SCREENS)) assert.equal(one[k], apart[k], `${k}, joined, reads otherwise`);
    const got = await s.page.evaluate(() => ({ workers: window.__workers.map(({ url, answers, said }) => ({ url, answers, said })), broke: window.__broke })); assert.ok(got.workers.some((k) => k.url === '/tl-build.js' && k.answers > 0), `no worker of tl-build.js answered: ${JSON.stringify(got.workers)}`); assert.ok(got.workers.every((k) => k.url === '/tl-build.js'));
    for (const h of ['#/', '#/p/Service-Desk', HOME]) { await s.go(h); await s.settled(); } // the desk's older screens too: the code once loaded on demand
    joinedOnly(w); for (const f of CODE) assert.ok(codeAsked(w).includes(`/${f}`), `${f} was never asked for`); assert.deepEqual((await s.page.evaluate(() => window.__broke)), []); assert.deepEqual(s.p.errors, []);
  });
  it('AC5: app.js, the early request\'s file and tl-build.js are all asked for together: the other two while app.js is still on its way', async (t) => {
    let go; const held = new Promise((k) => { go = k; }); const w = await W.world(t, { speed: 1, onFile: (f) => (f.path === '/app.js' ? held : null) }); const s = await open(t, w, HOME);
    try { await s.until('the three files asked for, app.js not yet sent', () => CODE.every((f) => w.desk.files.some((x) => x.path === `/${f}`)), 15000); assert.ok(w.desk.files.filter((f) => f.path === '/app.js').every((f) => f.done === null)); } finally { go(); }
    await drawn(s, w, HOME); joinedOnly(w);
  });

  // join-test: S-029/J2
  it('J2: the joined page takes over what the early request started: the ready-made list\'s first part is asked for once, and the list is drawn', async (t) => {
    const w = await W.world(t, { speed: 1 }); await w.putSet(W.SD); const s = await open(t, w, PROJECT); await drawn(s, w); const asks = w.ready().filter((c) => c.query.part === 'list'); assert.equal(asks.length, 1, 'asks for the first part'); assert.equal(asks[0].status, 200);
    assert.ok(asks[0].at <= Math.min(...w.desk.calls.filter((c) => c !== asks[0]).map((c) => c.at)), 'the early request went first');
  });
  // A browser may itself hold app.js back until the early file has come (Chromium does while that file is asked for in
  // the page's head, before anything else). Then app.js cannot come first, and the check shows only the late early file.
  it('J2: the early request\'s file comes five seconds late, after app.js where the browser lets it: the list is drawn all the same', async (t) => {
    let go; const held = new Promise((k) => { go = k; }); const w = await W.world(t, { speed: 1, onFile: (f) => (f.path === `/${EARLY}` ? held : null) }); await w.putSet(W.SD); const s = await open(t, w, PROJECT);
    await s.page.waitForTimeout(5000); if (process.env.S029_TELL) console.log(`app.js came first: ${w.desk.files.some((f) => f.path === '/app.js' && f.done !== null)}`); go();
    await drawn(s, w); assert.deepEqual(s.p.errors, []);
  });
  const lost = { 'is not found': (r) => r.fulfill({ status: 404, body: '' }), 'is lost on the way': (r) => r.abort('connectionreset'), 'fails as it starts': (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: `throw new Error('S029: planted');\n${read(J, `src/public/${EARLY}`)}` }) };
  for (const [what, f] of Object.entries(lost)) {
    it(`J2: the early request's file ${what}: the desk asks for the list itself and draws it`, async (t) => {
      const w = await W.world(t, { speed: 1 }); await w.putSet(W.SD); const s = await open(t, w, PROJECT, (c) => c.route(`**/${EARLY}`, f)); const text = await drawn(s, w); assert.ok(!/couldn't load/.test(text.replaceAll('’', '\'')));
      joinedOnly(w);
    });
  }

  const app = () => read(J, 'src/public/app.js'); const js = (body) => (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: body() });
  let bad = null; // app.js of a joined copy whose sandbox.js, the code app.js loads on demand among the separate files, throws as it starts
  const sandboxThrows = async (r) => { bad ??= joinedCopy({ plant: (d) => write(d, 'src/public/sandbox.js', `if (globalThis.document) throw new Error('S029: planted in sandbox.js');\n${read(d, 'src/public/sandbox.js')}`) }).then((d) => read(d, 'src/public/app.js')); const body = await bad; assert.ok(body.includes('S029: planted in sandbox.js')); await r.fulfill({ status: 200, contentType: 'text/javascript', body }); };
  // Half a file can still be whole code, by where the half falls. The bracket after it is never closed, so wherever the cut
  // falls (in code, a string, a template, a comment or a pattern) the browser cannot read the file.
  const broken = {
    'is not found (404)': [HOME, (r) => r.fulfill({ status: 404, body: '' })], 'is refused by the server (500), on a project\'s address': [PROJECT, (r) => r.fulfill({ status: 500, body: '' })], 'is lost on the way': [HOME, (r) => r.abort('connectionreset')],
    'fails as it starts, by an error': [HOME, js(() => `throw new Error('S029: planted');\n${app()}`)], 'fails as it starts, cut short': [HOME, js(() => `${app().slice(0, Math.floor(app().length / 2))}\n(`)],
    'holds a sandbox.js that throws as it starts': [HOME, sandboxThrows],
  };
  for (const [what, [hash, f]] of Object.entries(broken)) {
    it(`AC4: app.js ${what}: the page says "The desk couldn't load." with Reload, which loads the desk again`, async (t) => {
      const w = await W.world(t, { speed: 1 }); await w.putSet(W.SD); const s = await open(t, w, hash, (c) => c.route('**/app.js', f)); await failed(s);
      const b = s.page.getByRole('button', { name: 'Reload', exact: true }); assert.equal(await b.count(), 1); assert.ok((await b.boundingBox()).height >= 43.5, 'the button is at least 44 px tall (S-001 AC91 (k))');
      await s.p.context.unroute('**/app.js'); await b.tap(); await drawn(s, w, hash);
    });
  }
  it('AC4: app.js and the early request\'s file both fail: the page stays at "Checking…"', async (t) => {
    const w = await W.world(t, { speed: 1 }); const s = await open(t, w, HOME, async (c) => { for (const f of ['app.js', EARLY]) await c.route(`**/${f}`, (r) => r.fulfill({ status: 404, body: '' })); });
    await s.page.waitForLoadState('load'); await s.page.waitForTimeout(1500); assert.equal(await says(s), 'Checking…');
  });
  // join-test: S-029/J2
  it('AC4, J2: app.js never arrives: after an hour the page still says "Checking…" and never that it couldn\'t load; once the file comes, the desk opens', async (t) => {
    let go; const held = new Promise((k) => { go = k; }); const w = await W.world(t, { speed: 1, onFile: (f) => (f.path === '/app.js' ? held : null) }); await w.putSet(W.SD); const s = await open(t, w, PROJECT);
    try {
      await s.until('app.js asked for', () => w.desk.files.some((f) => f.path === '/app.js'), 15000); await s.page.waitForTimeout(1500); assert.equal(await says(s), 'Checking…');
      for (let i = 1; i <= 60; i += 1) { await s.page.evaluate(() => window.__pass(60000)); assert.equal(await says(s), 'Checking…', `after ${i} minutes`); }
    } finally { go(); }
    await drawn(s, w);
  });
  it('AC4: only app.js failing as it loads or starts says so: not another file that fails, nor an error later on a page that is drawn', async (t) => {
    const w = await W.world(t, { speed: 1 }); await w.putSet(W.SD); const s = await open(t, w, PROJECT, async (c) => { for (const f of ['tl-build.js', 'sandbox.css']) await c.route(`**/${f}`, (r) => r.fulfill({ status: 404, body: '' })); }); await drawn(s, w); assert.equal(await s.page.evaluate(() => window.__said), false, 'it said so while the desk was loading');
    await s.page.evaluate(() => window.dispatchEvent(new ErrorEvent('error', { message: 'S029: planted', filename: `${location.origin}/app.js`, error: new Error('S029: planted') }))); await s.page.waitForTimeout(500); assert.equal(await s.page.evaluate(() => window.__said), false, 'it said so over a page that was drawn');
  });
});
