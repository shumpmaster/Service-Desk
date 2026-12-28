// What s037-measure.mjs puts in the place of S-027's own: sets of four files made by the desk's own maker, S-036's small
// file where it is given, a phone lent the opener that gives a packed file's start three pieces late, and the three times of
// S-037 AC1 read in the page. Check author, from specs/S-037.md (frozen 2026-12-26). Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import * as github from '../S-027/s027-github.mjs';
import * as phone from '../S-027/s027-phone.mjs';
import * as sets from './s037-set.mjs';
import { lend, under } from './s037-opener.mjs';

export * from '../S-027/s027-github.mjs'; export * from '../S-027/s027-pulls.mjs'; export { standin } from '../S-027/s027-standin.mjs';
export { closeBrowser, lookScript } from '../S-027/s027-phone.mjs'; export const MAKER = sets.MAKER; export const makerThere = () => fs.existsSync(MAKER);
const SD = 'Service-Desk'; const SLOWED = 4; const PIECES = process.env.S037_PIECES === '1'; const got = []; // SLOWED: how many times slower S-027's measurement makes the phone's processor
 const kb = (n) => Math.round(n / 1000); const SMALL = process.env.S037_SMALL;
export async function makeSet(sample, o) {
  const s = await sets.make(sample, o); if (s.code !== 0) throw new Error(`the maker made no set: ${s.said.slice(-600)}`); console.log(`${sample.name}: ${sets.kinds(s).map((k) => `${k} ${kb(s.files[k].length)}`).join(', ')} KB${SMALL ? '' : '; without S-036\'s small file (S037_SMALL)'}`); return s;
}
export function makeGitHub(...a) {
  const gh = github.makeGitHub(...a); const put = gh.putSet; let inside = false; let id = 990000;
  gh.putSet = (repo, set, o) => {
    if (inside || !set.files) return put.call(gh, repo, set, o); inside = true; try { sets.putUp(gh, repo, set, o); } finally { inside = false; }
    const dir = SMALL && path.join(SMALL, repo); const f = dir && fs.existsSync(dir) ? fs.readdirSync(dir).find((n) => /^\d+-checks-\d+\.json\.gz$/.test(n)) : null; if (SMALL && !f) throw new Error(`S037_SMALL holds no small file of ${repo}: ${path.join(SMALL, repo)}/<version>-checks-<run>.json.gz`);
    if (f) { const at = new Date(o.at).toISOString().replace(/\.\d+Z/, 'Z'); gh.p[repo].releases.find((r) => r.tag === 'desk-ready-list').assets.push({ id: id += 1, name: f, bytes: fs.readFileSync(path.join(dir, f)), at, label: `${f.match(/checks-(\d+)/)[1]} ${at}` }); }
    return set;
  }; return gh;
}
// In the page, at each draw: when a head's rows show, and when the whole list does.
const watch = () => {
  window.__s037t = {}; let asked = false;
  const note = () => { asked = false; const t = window.__s037t; const p = document.querySelector('[data-k="tl-page"]'); if (!p || !p.querySelector('[data-k="tl-list"] [data-event]')) return; if (p.hasAttribute('data-head')) t.head ||= Date.now(); else t.whole ||= Date.now(); };
  new MutationObserver(() => { if (!asked) { asked = true; requestAnimationFrame(note); } }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-head', 'class'] });
};
// The list is all confirmed when the row at the pointer has lost its grey, as S-027's own measurement has it.
export function screen(page) {
  const s = phone.screen(page); page.__times = {}; return { ...s, frames: async () => {
    const f = await s.frames(); const t = await page.evaluate(() => window.__s037t).catch(() => null); if (t) page.__times = { ...t, all: (f.find((y) => y.ids.length && y.grey === false) || {}).t, first: (f.find((y) => y.ids.length && y.now) || {}).t }; return f;
  } };
}
export async function browser() {
  const b = await phone.browser(); return { newContext: async (o) => {
    const c = await b.newContext(o); await lend(c, { slowed: SLOWED, pieces: PIECES }); await c.addInitScript(watch); const n = c.newPage.bind(c); let t0 = null; let repo = null; let weak = false; const asks = []; c.on('response', (r) => { const m = r.url().match(/\/api\/ready\?.*\bpart=(\w+)/); if (m) asks.push(`${m[1]} ${r.headers()['x-ready-packed'] === '1' ? 'packed' : r.status() === 200 ? 'not packed' : r.status()}`); });
    c.newPage = async () => { const p = await n(); const go = p.goto.bind(p); p.goto = (u, x) => { repo = u.split('/p/')[1]; t0 = Date.now(); return go(u, x); }; return p; }; const cdp = c.newCDPSession.bind(c); c.newCDPSession = async (p) => { const s = await cdp(p); const send = s.send.bind(s); s.send = (m, x) => { if (m === 'Emulation.setCPUThrottlingRate' && x.rate !== SLOWED) throw new Error(`the processor is slowed ${x.rate} times, and the lent opener charges for ${SLOWED}`); if (m === 'Network.emulateNetworkConditions') weak = x.latency >= 300; return send(m, x); }; return s; };
    const close = c.close.bind(c); c.close = async () => { const t = c.pages()[0].__times || {}; const sec = (x) => (x ? (x - t0) / 1000 : Infinity); const r = { signal: weak ? 'weak' : 'normal', repo, rows: sec(t.first), whole: sec(t.whole), all: sec(t.all), head: !!t.head };
      // The opener's own time (S-033 AC2), read once the times are taken: it is in them, and nothing is taken off.
      const [trips, opened, work] = await c.pages()[0].evaluate(() => [window.__s037Trips || [], window.__s033dOpened || [], window.__s037Work || []]).catch(() => [null, [], []]); const parts = (l) => ({ n: l.length, all: under(l), rows: under(l, t.first), whole: under(l, t.whole), grey: under(l, t.all) }); r.trips = trips && parts(trips); r.work = trips && parts(work); got.push(r); console.log(`  ${r.signal} ${repo}: rows ${r.rows.toFixed(1)} s${r.head ? ', from a head' : ''}; whole list ${r.whole.toFixed(1)}; all confirmed ${r.all.toFixed(1)}. Asked for: ${asks.join(', ')}`);
      console.log(trips ? `    the opener's trips, in those times: ${trips.length}, ${r.trips.all.toFixed(2)} s in all; ${r.trips.rows.toFixed(2)} before the first rows, ${r.trips.whole.toFixed(2)} before the whole list, ${r.trips.grey.toFixed(2)} before all was confirmed. Each, ms: ${trips.map(([a, z]) => z - a).join(' ') || 'none'}. Whole files: ${opened.map((x) => (x.failed ? 'failed' : `${kb(x.bytes)} KB ${(x.ms / 1000).toFixed(2)} s`)).join(', ') || 'none'}\n    the phone's own unpacking, charged in those times: ${PIECES || !work.length ? 'none' : `${r.work.all.toFixed(2)} s in all; ${r.work.rows.toFixed(2)} before the first rows, ${r.work.whole.toFixed(2)} before the whole list, ${r.work.grey.toFixed(2)} before all was confirmed`}` : '    the opener\'s trips could not be read'); return close(); }; return c;
  } };
}
// AC1's table but for the newest two weeks, which wait for S-038 (L-0234), and S-036 AC8's room in Service-Desk, which must be there before anything is put to the owner.
const LIMITS = { [SD]: { normal: { rows: 3.5, whole: 4, all: 20 }, weak: { rows: 7, whole: 12, all: 60 } }, other: { normal: { rows: 3.5, all: 20 }, weak: { rows: 5.5, all: 40 } } };
const ROOM = { normal: { all: 18 }, weak: { whole: 11, all: 52 } };
export function verdict() {
  let bad = got.length ? 0 : 1; const out = []; for (const k of new Set(got.map((g) => `${g.signal} ${g.repo}`))) {
    const l = got.filter((g) => `${g.signal} ${g.repo}` === k); const [{ signal, repo }] = l; const row = { opening: k, runs: l.length, 'without a head': l.filter((g) => !g.head).length }; for (const [what, most] of Object.entries((LIMITS[repo] || LIMITS.other)[signal])) { const v = l.map((g) => g[what]).sort((x, y) => x - y); const mid = v[Math.floor(v.length / 2)]; const room = repo === SD ? ROOM[signal][what] : null; const miss = !(mid <= most); const tight = !miss && room && mid > room; if (miss || tight) bad = 1; row[what] = `${mid.toFixed(1)} of ${most}${miss ? ' MISSED' : tight ? ` NO ROOM (${room})` : ''}`; } if (l.length < 5) row.note = 'fewer than five'; out.push(row);
  }
  console.log('S-037 AC1, with S-036 AC8\'s room: medians, in seconds, of each limit'); console.table(out);
  if (PIECES) console.log('With S037_PIECES=1: the lent opener as it was before 28 December 2026, a trip for each piece of the first 128 KB and no unpacking charged');
  const mid = (l) => l.sort((x, y) => x - y)[Math.floor(l.length / 2)];
  for (const [what, k] of [['The opener\'s trips between page and Node, which no phone makes', 'trips'], ['The phone\'s own unpacking, charged to the page (s037-opener.mjs)', 'work']]) {
    console.log(`${what}: medians, in seconds, a record only. They are in the times above`);
    console.table(out.map(({ opening }) => { const l = got.filter((g) => g[k] && `${g.signal} ${g.repo}` === opening); const of = (x) => (l.length ? mid(l.map((g) => g[k][x])).toFixed(2) : 'not read'); return { opening, ...(k === 'trips' ? { trips: l.length ? mid(l.map((g) => g[k].n)) : 'not read' } : {}), 'in all': of('all'), 'before first rows': of('rows'), 'before whole list': of('whole'), 'before grey gone': of('grey') }; }));
  }
  return bad;
}
