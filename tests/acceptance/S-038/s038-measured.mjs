// What s038-measure.mjs puts in the place of S-027's own: S-037's measurement (s037-measured.mjs), with sets of six files,
// four times read in the page, and S-038 AC1's limits. Check author, from specs/S-038.md (frozen 2026-12-27). Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import * as github from '../S-027/s027-github.mjs';
import * as phone from '../S-027/s027-phone.mjs';
import * as sets from './s038-set.mjs';
import zlib from 'node:zlib';
import { fiveTimes } from '../S-032/s032-samples.mjs';
import { lend, under } from '../S-037/s037-opener.mjs';

export * from '../S-027/s027-github.mjs'; export * from '../S-027/s027-pulls.mjs'; export { standin } from '../S-027/s027-standin.mjs';
export { closeBrowser, lookScript } from '../S-027/s027-phone.mjs'; export const MAKER = sets.MAKER; export const makerThere = () => fs.existsSync(MAKER);
const SD = 'Service-Desk'; const SLOWED = 4; const PIECES = process.env.S038_PIECES === '1'; const YEAR = !!process.env.S038_YEAR; const got = []; // SLOWED: how many times slower S-027's measurement makes the phone's processor
 const kb = (n) => Math.round(n / 1000); const SMALL = process.env.S038_SMALL;
// The list five times as long, with the head the desk's own function makes of it, in both forms, the head packed first as the
// job packs it: the new records then share the line with a much longer list.
async function grown(s) {
  const { headOf } = await import('../../../src/lib/ready-head.js'); const { head: _, ...rest } = s.open('list'); const l = fiveTimes(rest); const names = Object.fromEntries(['kind', 'project', 'version', 'commit', 'made_at', 'run', 'part'].map((k) => [k, l[k]])); const more = Object.fromEntries(Object.entries(l).filter(([k]) => !(k in names)));
  const one = Buffer.from(`${JSON.stringify({ ...names, head: headOf(l) }).slice(0, -1)},\n`); const two = Buffer.from(JSON.stringify(more).slice(1)); const z = zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 24 } }); const out = []; z.on('data', (d) => out.push(d)); const end = new Promise((k) => { z.on('end', k); }); z.write(one); await new Promise((k) => { z.flush(zlib.constants.BROTLI_OPERATION_FLUSH, k); }); z.end(two); await end;
  s.files['list.gz'] = zlib.gzipSync(Buffer.concat([one, two])); s.files['list.br'] = Buffer.concat(out); console.log(`${SD}, a year on: ${l.built.value.events.length} steps`); return s;
}
export async function makeSet(sample, o) {
  const s = await sets.make(sample, o); if (s.code !== 0) throw new Error(`the maker made no set: ${s.said.slice(-600)}`); if (YEAR && sample.name === SD) await grown(s); console.log(`${sample.name}: ${sets.kinds(s).map((k) => `${k} ${kb(s.files[k].length)}`).join(', ')} KB${s.cut ? '' : '; NOT CUT'}${SMALL ? '' : '; without S-036\'s small file (S038_SMALL)'}`); return s;
}
export function makeGitHub(...a) {
  const gh = github.makeGitHub(...a); const put = gh.putSet; let inside = false; let id = 990000;
  gh.putSet = (repo, set, o) => {
    if (inside || !set.files) return put.call(gh, repo, set, o); inside = true; try { sets.putCut(gh, repo, set, o); } finally { inside = false; }
    const dir = SMALL && path.join(SMALL, repo); const f = dir && fs.existsSync(dir) ? fs.readdirSync(dir).find((n) => /^\d+-checks-\d+\.json\.gz$/.test(n)) : null; if (SMALL && !f) throw new Error(`S038_SMALL holds no small file of ${repo}: ${path.join(SMALL, repo)}/<version>-checks-<run>.json.gz`);
    if (f) { const at = new Date(o.at).toISOString().replace(/\.\d+Z/, 'Z'); gh.p[repo].releases.find((r) => r.tag === 'desk-ready-list').assets.push({ id: id += 1, name: f, bytes: fs.readFileSync(path.join(dir, f)), at, label: `${f.match(/checks-(\d+)/)[1]} ${at}` }); }
    return set;
  }; return gh;
}
// In the page, at each draw: the rows of a head, the whole list, the newest steps, and the end of all the grey. The newest
// are confirmed when AC4's words stand and 9 in 10 of the steps that ever lose their grey early have (their share of the
// newest two weeks is s038-share.mjs's count); all are, when no word of a part stands and nothing is greyed.
const watch = () => {
  window.__s038t = { n: [] }; let asked = false;
  const note = () => { asked = false; const t = window.__s038t; const p = document.querySelector('[data-k="tl-page"]'); if (!p || t.all || !p.querySelector('[data-k="tl-list"] [data-event]')) return; const now = Date.now(); if (p.hasAttribute('data-head')) t.head ||= now; else t.whole ||= now;
    const x = p.textContent; const said = x.includes('Newest steps checked, back to') || x.includes('Older steps are still being checked'); const k = p.querySelectorAll('[data-event][data-checked]').length; if (said) t.n.push([now, k]); if (t.whole && !said && !document.querySelector('.reading')) t.all = now; };
  new MutationObserver(() => { if (!asked) { asked = true; requestAnimationFrame(note); } }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-head', 'class', 'data-checked'] });
};
// S-027's own measurement asks for frames and ends at the first ungreyed one: it is told of the end of all the grey.
export function screen(page) {
  const s = phone.screen(page); page.__times = {}; return { ...s, frames: async () => {
    const f = await s.frames(); const t = await page.evaluate(() => window.__s038t).catch(() => null); if (!t) return f; const most = Math.max(0, ...t.n.map(([, k]) => k)); const newest = most ? t.n.find(([, k]) => k >= most * 0.9)[0] : null; page.__times = { ...t, newest, most, first: (f.find((y) => y.ids.length && y.now) || {}).t };
    const l = f.map((y) => (y.grey === false ? { ...y, grey: null } : y)); if (t.all && f.length) l.push({ ...f.at(-1), t: t.all, grey: false }); return l;
  } };
}
export async function browser() {
  const b = await phone.browser(); return { newContext: async (o) => {
    const c = await b.newContext(o); await lend(c, { slowed: SLOWED, pieces: PIECES }); await c.addInitScript(watch); const n = c.newPage.bind(c); let t0 = null; let repo = null; let weak = false; const asks = []; c.on('response', (r) => { const m = r.url().match(/\/api\/ready\?.*\bpart=(\w+)/); if (m) asks.push(`${m[1]} ${r.headers()['x-ready-packed'] === '1' ? 'packed' : r.status() === 200 ? 'not packed' : r.status()}`); });
    c.newPage = async () => { const p = await n(); const go = p.goto.bind(p); p.goto = (u, x) => { repo = u.split('/p/')[1]; t0 = Date.now(); return go(u, x); }; return p; }; const cdp = c.newCDPSession.bind(c); c.newCDPSession = async (p) => { const s = await cdp(p); const send = s.send.bind(s); s.send = (m, x) => { if (m === 'Emulation.setCPUThrottlingRate' && x.rate !== SLOWED) throw new Error(`the processor is slowed ${x.rate} times, and the lent opener charges for ${SLOWED}`); if (m === 'Network.emulateNetworkConditions') weak = x.latency >= 300; return send(m, x); }; return s; };
    const close = c.close.bind(c); c.close = async () => { const t = c.pages()[0].__times || {}; const sec = (x) => (x ? (x - t0) / 1000 : Infinity); const r = { signal: weak ? 'weak' : 'normal', repo, rows: sec(t.first), whole: sec(t.whole), newest: Math.min(sec(t.newest), sec(t.all)), early: t.most || 0, all: sec(t.all), head: !!t.head };
      // The opener's own time (S-033 AC2), read once the times are taken: it is in them, and nothing is taken off.
      const [trips, opened, work] = await c.pages()[0].evaluate(() => [window.__s037Trips || [], window.__s033dOpened || [], window.__s037Work || []]).catch(() => [null, [], []]); const parts = (l) => ({ n: l.length, all: under(l), rows: under(l, t.first), whole: under(l, t.whole), grey: under(l, t.all) }); r.trips = trips && parts(trips); r.work = trips && parts(work); got.push(r); console.log(`  ${r.signal} ${repo}: rows ${r.rows.toFixed(1)} s${r.head ? ', from a head' : ''}; whole list ${r.whole.toFixed(1)}; ${r.early ? `newest confirmed ${r.newest.toFixed(1)}, ${r.early} steps` : 'NONE CONFIRMED EARLY'}; all ${r.all.toFixed(1)}. Asked for: ${asks.join(', ')}`);
      console.log(trips ? `    the opener's trips, in those times: ${trips.length}, ${r.trips.all.toFixed(2)} s in all; ${r.trips.rows.toFixed(2)} before the first rows, ${r.trips.whole.toFixed(2)} before the whole list, ${r.trips.grey.toFixed(2)} before all was confirmed. Each, ms: ${trips.map(([a, z]) => z - a).join(' ') || 'none'}. Whole files: ${opened.map((x) => (x.failed ? 'failed' : `${kb(x.bytes)} KB ${(x.ms / 1000).toFixed(2)} s`)).join(', ') || 'none'}\n    the phone's own unpacking, charged in those times: ${PIECES || !work.length ? 'none' : `${r.work.all.toFixed(2)} s in all; ${r.work.rows.toFixed(2)} before the first rows, ${r.work.whole.toFixed(2)} before the whole list, ${r.work.grey.toFixed(2)} before all was confirmed`}` : '    the opener\'s trips could not be read'); return close(); }; return c;
  } };
}
// S-038 AC1's table, with the owner's 6.0 for Model-Lab on weak (L-0275). S038_BEFORE=<a run's lines kept> sets the code
// before beside it: in the other two projects no build may be slower there, the same day.
const LIMITS = { [SD]: { normal: { rows: 3.5, whole: 4, newest: 15, all: 20 }, weak: { rows: 7, whole: 12, newest: 30, all: 60 } }, 'Model-Lab': { normal: { rows: 3.5, all: 20 }, weak: { rows: 6, all: 40 } }, other: { normal: { rows: 3.5, all: 20 }, weak: { rows: 5.5, all: 40 } } };
export function verdict() {
  const before = process.env.S038_BEFORE ? JSON.parse(fs.readFileSync(process.env.S038_BEFORE, 'utf8')) : {}; if (process.env.S038_KEEP) fs.writeFileSync(process.env.S038_KEEP, JSON.stringify(Object.fromEntries([...new Set(got.map((g) => `${g.signal} ${g.repo}`))].map((k) => { const v = got.filter((g) => `${g.signal} ${g.repo}` === k).map((g) => g.rows).sort((x, y) => x - y); return [k, v[Math.floor(v.length / 2)]]; })))); let bad = got.length ? 0 : 1; const out = []; for (const k of new Set(got.map((g) => `${g.signal} ${g.repo}`))) {
    const l = got.filter((g) => `${g.signal} ${g.repo}` === k); const [{ signal, repo }] = l; const row = { opening: k, runs: l.length, 'without a head': l.filter((g) => !g.head).length }; for (const [what, most] of Object.entries(YEAR ? { newest: signal === 'weak' ? 30 : Infinity } : (LIMITS[repo] || LIMITS.other)[signal])) { const v = l.map((g) => g[what]).sort((x, y) => x - y); const mid = v[Math.floor(v.length / 2)]; const miss = !(mid <= most); const was = what === 'rows' && repo !== SD ? before[`${signal} ${repo}`] : null; const slower = was && mid > was; if (miss || slower) bad = 1; row[what] = `${mid.toFixed(3)} of ${most}${miss ? ' MISSED' : ''}${was ? `, before ${was.toFixed(3)}${slower ? ' SLOWER' : ''}` : ''}`; } if (l.length < 5) row.note = 'fewer than five'; out.push(row);
  }
  console.log('S-038 AC1: medians, in seconds, of each limit'); console.table(out);
  if (PIECES) console.log('With S038_PIECES=1: the lent opener as it was before 28 December 2026, a trip for each piece of the first 128 KB and no unpacking charged');
  const mid = (l) => l.sort((x, y) => x - y)[Math.floor(l.length / 2)];
  for (const [what, k] of [['The opener\'s trips between page and Node, which no phone makes', 'trips'], ['The phone\'s own unpacking, charged to the page (s037-opener.mjs)', 'work']]) {
    console.log(`${what}: medians, in seconds, a record only. They are in the times above`);
    console.table(out.map(({ opening }) => { const l = got.filter((g) => g[k] && `${g.signal} ${g.repo}` === opening); const of = (x) => (l.length ? mid(l.map((g) => g[k][x])).toFixed(2) : 'not read'); return { opening, ...(k === 'trips' ? { trips: l.length ? mid(l.map((g) => g[k].n)) : 'not read' } : {}), 'in all': of('all'), 'before first rows': of('rows'), 'before whole list': of('whole'), 'before grey gone': of('grey') }; }));
  }
  return bad;
}
