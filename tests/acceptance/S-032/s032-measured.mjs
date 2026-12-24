// What s032-measure.mjs puts in the place of S-027's own: S-033's release and phone (s033d-measured.mjs), Service-Desk's
// list made longer where asked, and what the page shows of a head timed. Check author. Not a test file.
import { DESK, HERE, HEAD } from './s032-env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import * as with33 from '../S-033/s033d-measured.mjs';
import * as pulls from '../S-027/s027-pulls.mjs';
import * as theirs from '../S-027/s027-standin.mjs';
import * as sets from '../S-027/s027-set.mjs';
import { bytesToHead, open } from './s032-file.mjs';
import { fiveTimes } from './s032-samples.mjs';

export * from '../S-033/s033d-measured.mjs';
export const { makerThere, MAKER } = sets;
export const forMaker = (...a) => pulls.forMaker(...a);
const SD = 'Service-Desk'; const YEAR = !!process.env.S032_YEAR; const got = []; const kb = (n) => Math.round(n / 1000);
// A list as its file holds it, five times as long, with the head that `headOf` makes of it.
async function grown(list) { const { headOf } = await import(pathToFileURL(HEAD).href); const o = open(list); const l = fiveTimes(o.rest); const names = Object.fromEntries(Object.keys(o.line || {}).filter((k) => k !== 'head').map((k) => [k, l[k]])); const rest = Object.fromEntries(Object.entries(l).filter(([k]) => !(k in names))); return gzipSync(`${JSON.stringify({ ...names, head: headOf(l) }).slice(0, -1)},\n${JSON.stringify(rest).slice(1)}`); }
export async function makeSet(sample, o) {
  const s = await sets.makeSet(sample, o); if (sample.name !== SD) return s; if (YEAR && (!fs.existsSync(HEAD) || !open(s.list).line)) throw new Error('AC2 is measured on a desk whose list has a head'); const r = YEAR ? { ...s, list: await grown(s.list) } : s; const h = open(r.list); console.log(`${SD}: a list of ${kb(r.list.length)} KB, ${h.events.length} steps, ${h.head ? `its head whole after ${kb(bytesToHead(r.list))} KB` : 'NO HEAD'}`); return r;
}
// In the page: when the rows of a head were first painted, and when the whole list was in its place, by the page's own
// mark of a head (README.md, "What the Builder provides").
const watch = () => { window.__s032t = {}; let asked = false; const note = () => { asked = false; const t = window.__s032t; const p = document.querySelector('[data-k="tl-page"]'); if (!p || t.whole || !p.querySelector('[data-k="tl-list"] [data-event]')) return; if (p.hasAttribute('data-head')) t.head ||= Date.now(); else t.whole = Date.now(); }; new MutationObserver(() => { if (!asked) { asked = true; requestAnimationFrame(note); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-head', 'class'] }); };
export async function browser() {
  const b = await with33.browser(); return { newContext: async (o) => {
    const c = await b.newContext(o); await c.addInitScript(watch); const n = c.newPage.bind(c); let t0 = null; let repo = null; let weak = false;
    c.newPage = async () => { const p = await n(); const go = p.goto.bind(p); p.goto = (u, x) => { repo = u.split('/p/')[1]; t0 = Date.now(); return go(u, x); }; return p; }; const cdp = c.newCDPSession.bind(c); c.newCDPSession = async (p) => { const s = await cdp(p); const send = s.send.bind(s); s.send = (m, x) => { if (m === 'Network.emulateNetworkConditions') weak = x.latency >= 300; return send(m, x); }; return s; };
    const close = c.close.bind(c); c.close = async () => { const p = c.pages()[0]; const f = await p.evaluate(() => window.__frames).catch(() => []); const m = await p.evaluate(() => window.__s032t).catch(() => ({})); const sec = (t) => (t ? (t - t0) / 1000 : Infinity); const r = { signal: weak ? 'weak' : 'normal', repo, rows: sec((f.find((y) => y.ids.length && y.now) || {}).t), whole: sec(m.whole), grey: sec((f.find((y) => y.ids.length && y.grey === false) || {}).t), head: !!m.head }; got.push(r); console.log(`  ${r.signal} ${repo}: rows ${r.rows.toFixed(1)} s${r.head ? ', from a head' : ', from the whole list'}; the whole list in its place ${r.whole.toFixed(1)}; grey gone ${r.grey.toFixed(1)}`); return close(); }; return c;
  } };
}
export function standin(fault) { if (!DESK) return with33.standin(fault); const s = theirs.standin(fault); return { ...s, file: (p) => (p === '/app.js' ? fs.readFileSync(path.join(HERE, 's032-standin-page.mjs'), 'utf8').replace('__FAULT__', DESK) : s.file(p)) }; } // the proof's desk
// AC1's table, the whole list's place only for Service-Desk, S-027's limits for the grey and the other two.
const LIMITS = { [SD]: { normal: { rows: 3.5, whole: 4, grey: 20 }, weak: { rows: 7, whole: 12, grey: 60 } }, other: { normal: { rows: 3.5, grey: 20 }, weak: { rows: 5.5, grey: 40 } } };
export function verdict() {
  let bad = 0; const out = []; for (const k of new Set(got.map((g) => `${g.signal} ${g.repo}`))) { const l = got.filter((g) => `${g.signal} ${g.repo}` === k); const lim = { ...(LIMITS[l[0].repo] || LIMITS.other)[l[0].signal] }; if (YEAR) { delete lim.whole; delete lim.grey; } const row = { opening: k, runs: l.length, 'from a head': l.filter((g) => g.head).length }; for (const [what, most] of Object.entries(lim)) { const v = l.map((g) => g[what]).sort((x, y) => x - y); const mid = v[Math.floor(v.length / 2)]; const apart = what === 'grey' && l[0].repo === SD && l[0].signal === 'weak'; row[what] = `${mid.toFixed(1)} of ${most}${mid > most ? (apart ? ' (missed; question 2\'s)' : ' MISSED') : ''}`; if (mid > most && !apart) bad = 1; } out.push(row); }
  console.log(`S-032${YEAR ? ', AC2, a year on' : ', AC1'}: medians, in seconds, of each limit`); console.table(out); return !got.length || bad ? 1 : 0;
}
