// What s049-one.mjs puts in the place of S-037's own around S-027's measurement: the same phone and the same lent opener
// (s037-measured.mjs, locked and unchanged), each opening written down for s049-measure.mjs, the page's code weighed as it
// went out, and, with S049_UNFOLDED=1, a phone that remembers every part unfolded and holds nothing else. Check author,
// from specs/S-049.md (frozen 2026-12-28, AC10). Not a test file.
import fs from 'node:fs';
import * as theirs from '../S-037/s037-measured.mjs';
import * as edges from '../S-027/s027-edge.mjs';
import { browser as plain } from '../S-027/s027-phone.mjs';

export * from '../S-037/s037-measured.mjs';
const OUT = process.env.S049_OUT; const LATE = Number(process.env.S049_LATE || 0); const FAT = Number(process.env.S049_FAT || 0); // the proof's: a page so many seconds slower, or bytes heavier
const GATE = process.env.S049_GATE; let turn = 0; let edge = null; const learnt = new Map(); const wait = (ms) => new Promise((k) => { setTimeout(k, ms); }); const REPO = process.env.S049_REPO; const SIGNAL = process.env.S049_SIGNAL;
export async function startEdge(...a) { edge = await edges.startEdge(...a); return edge; }

// Every part opened by its own control, on a quick phone; then what of the phone's store holds that, found by trying it.
const all = () => { const l = [...document.querySelectorAll('[data-k="tl-list"] .tl-lv[data-row]')].filter((e) => e.getClientRects().length).map((e) => ({ n: e.dataset.row, c: e.matches('details') ? e.querySelector('summary') : [...e.querySelectorAll('button[aria-expanded]')].find((b) => b.closest('.tl-lv') === e), open: e.matches('details') ? e.open : null })); return l.map((x) => ({ ...x, open: x.open === null ? !x.c || x.c.getAttribute('aria-expanded') === 'true' : x.open })); };
async function learn(url, repo) {
  const b = await plain(); const make = async (seed) => { const c = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago', serviceWorkers: 'block' }); if (seed) await c.addInitScript((o) => { if (window.top === window) for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, seed); const p = await c.newPage(); await p.goto(`${url}/#/t/p/${repo}`); await p.waitForFunction(() => { const g = document.querySelector('[data-k="tl-page"]'); return g && !g.classList.contains('reading') && document.querySelector('[data-k="tl-list"] [data-event]'); }, null, { timeout: 240000, polling: 200 }); await wait(500); return { c, p }; };
  const shut = (p) => p.evaluate(`(${all})().filter((x) => !x.open).map((x) => x.n)`); const store = (p) => p.evaluate(() => Object.fromEntries(Object.entries(localStorage))); const { c, p } = await make(null); const before = await store(p); const parts = await p.evaluate(`(${all})().length`); const first = (await shut(p)).length;
  if (!first) { await c.close(); console.log(`  ${repo}: none of its ${parts} parts is folded as it first opens, so nothing has to be remembered under any name`); return {}; } // nothing to open: no key holds it
  for (let i = 0; i < 400; i += 1) { const n = await p.evaluate(`(() => { const x = (${all})().find((y) => !y.open); if (!x) return null; x.c.click(); return x.n; })()`); if (n === null) break; await wait(120); } const left = await shut(p); if (left.length) throw new Error(`the setting: ${left.length} parts of ${repo} could not be opened, ${left.slice(0, 3)}`);
  await wait(800); const after = await store(p); await c.close(); const keys = Object.keys(after).filter((k) => after[k] !== before[k] && after[k].length < 60000).sort((x, y) => Number(/fold|tl/.test(y)) - Number(/fold|tl/.test(x)));
  for (const l of [...keys.map((k) => [k]), keys]) { const seed = Object.fromEntries(l.map((k) => [k, after[k]])); const q = await make(seed); const s = await shut(q.p); await q.c.close(); if (!s.length) { console.log(`  ${repo}: every part unfolded, ${first} of ${parts} opened by hand, is remembered under ${l.join(', ')}, ${l.reduce((n, k) => n + after[k].length, 0)} bytes`); return seed; } }
  throw new Error(`${repo}: no phone remembers its parts unfolded: opened again, some are folded (AC7)`);
}
export async function browser() {
  const b = await theirs.browser(); return { newContext: async (o) => {
    // The turns: each opening waits for its word, a file the turns' own script puts down, so three codes can go by turns.
    turn += 1; if (GATE) while (!fs.existsSync(`${GATE}/${turn}`)) await wait(100);
    let seed = null; if (process.env.S049_UNFOLDED) { if (!learnt.has(REPO)) learnt.set(REPO, await learn(edge.url, REPO)); seed = learnt.get(REPO); edge.sent.length = 0; }
    const c = await b.newContext(o); if (seed) await c.addInitScript((x) => { if (window.top === window) for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, seed); if (LATE) await c.addInitScript((s) => { if (window.top !== window) return; const t = Date.now() + s * 1000; while (Date.now() < t); }, LATE); const mine = edge; const was = c.close.bind(c); const t = c.newPage.bind(c); let page = null; let t0 = null; c.newPage = async () => { page = await t(); const go = page.goto.bind(page); page.goto = (u, x) => { t0 = Date.now(); return go(u, x); }; return page; };
    c.close = async () => { const at = page.__times || {}; const sec = (x) => (x ? (x - t0) / 1000 : null); const code = mine.sent.filter((x) => !x.path.startsWith('/api/') && x.status === 200); if (OUT) fs.appendFileSync(OUT, `${JSON.stringify({ repo: REPO, signal: SIGNAL, rows: sec(at.first), whole: sec(at.whole), all: sec(at.all), head: !!at.head, code: code.reduce((n, x) => n + x.bytes, 0) + FAT, files: code.length })}\n`); return was(); }; return c;
  } };
}
