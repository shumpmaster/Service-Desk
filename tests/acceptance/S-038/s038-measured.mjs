// What s038-measure.mjs puts in the place of S-027's own: S-037's measurement (s037-measured.mjs), with sets of six files,
// four times read in the page, and S-038 AC1's limits. Check author, from specs/S-038.md (frozen 2026-12-27). Not a test file.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import * as github from '../S-027/s027-github.mjs';
import * as phone from '../S-027/s027-phone.mjs';
import * as sets from './s038-set.mjs';
import zlib from 'node:zlib';
import { fiveTimes } from '../S-032/s032-samples.mjs';
import { lend, under } from '../S-037/s037-opener.mjs';
import * as desks from '../S-027/s027-desk.mjs';
import { lendPage, openerOf, servesWorkers } from './s038-worker.mjs';
import { can, slowWorkers, short, spin } from './s038-slow.mjs';
import { greys, ending } from './s038-grey.mjs';
import { judge, mid, byTurns } from './s038-judge.mjs';
import { marks, kept, told } from './s038-marks.mjs';
import { LIST_AT } from './s038-points.mjs';
import { githubs, counted, NUMBER } from './s038-branches.mjs';
import { headed, newestOfHead, olderOfHead, yearOf, yearLimits, yearSays } from './s038-year.mjs';

export * from '../S-027/s027-github.mjs'; export * from '../S-027/s027-pulls.mjs'; export { standin } from '../S-027/s027-standin.mjs';
export { closeBrowser, lookScript } from '../S-027/s027-phone.mjs'; export const MAKER = sets.MAKER; export const makerThere = () => fs.existsSync(MAKER);
const SD = 'Service-Desk'; const SLOWED = 4; const PIECES = process.env.S038_PIECES === '1'; const YEAR = !!process.env.S038_YEAR; let hub = null; let held = []; let older = 0; /* the year ahead: the newest steps its head holds, and how many older */ const got = []; const JOINED = 6; // SLOWED: how many times slower S-027's measurement makes the phone's processor
 const kb = (n) => Math.round(n / 1000); const SMALL = process.env.S038_SMALL; const DAY = 864e5;
// The desk, its worker started from its own address with the lent opener in it (s038-worker.mjs). A phone's worker is as
// slow as its page: where this machine can't hold it back, or a worker ran that wasn't, no time here is a weak phone's.
// For comparison alone, S038_WORKER=free leaves the worker at full speed; =refused has the page's rule refuse it, all else
// alike; =none is S-037's own opener in the page, untouched, whose worker the rule refuses too.
const LENT = { slowed: SLOWED, pieces: PIECES }; const AS = process.env.S038_WORKER || ''; const SLOW = AS ? { ok: false, why: `asked for with S038_WORKER=${AS}, to set beside the true ones` } : can(); const PUSHES = Number(process.env.S038_PUSHES || 1); let untrue = SLOW.ok ? null : SLOW.why; if (PIECES) untrue ||= 'asked for with S038_PIECES=1: the phone\'s own unpacking isn\'t charged'; if (!SMALL) untrue ||= 'without S-036\'s small file (S038_SMALL): the phone loads less than a real one'; let ratio = null; let desk = null; if (!SLOW.ok) console.log(`The worker can't be slowed: ${SLOW.why}. The times that follow are NOT a weak phone's`);
// Several codes in turns (s038-turns.mjs): each opening waits for its word, <S038_GATE>/go-<n>, and leaves its times in done-<n>.
const GATE = process.env.S038_GATE; const PARENT = process.ppid; let turn = 0; const word = async () => { if (!GATE) return; turn += 1; fs.writeFileSync(path.join(GATE, `ready-${turn}`), ''); while (!fs.existsSync(path.join(GATE, `go-${turn}`))) if (process.ppid !== PARENT) process.exit(1); /* the turns were killed: nothing stays behind */ else await new Promise((k) => { setTimeout(k, 200); }); }; const tell = (r) => { if (GATE) { fs.writeFileSync(path.join(GATE, `half-${turn}`), JSON.stringify(r)); fs.renameSync(path.join(GATE, `half-${turn}`), path.join(GATE, `done-${turn}`)); } };
export async function startDesk(o) { await word(); desk = servesWorkers(await desks.startDesk(o)); if (AS !== 'none') desk.workers = await openerOf(LENT); return desk; }
// The list five times as long, with the head the desk's own function makes of it, in both forms, the head packed first as the
// job packs it: the new records then share the line with a much longer list.
async function grown(s) {
  const { headOf } = await import('../../../src/lib/ready-head.js'); const { head: _, ...rest } = s.open('list'); const l = fiveTimes(rest); const names = Object.fromEntries(['kind', 'project', 'version', 'commit', 'made_at', 'run', 'part'].map((k) => [k, l[k]])); const more = Object.fromEntries(Object.entries(l).filter(([k]) => !(k in names)));
  const head = headOf(l); held = newestOfHead(head, LIST_AT); older = olderOfHead(head, LIST_AT); const one = Buffer.from(`${JSON.stringify({ ...names, head }).slice(0, -1)},\n`); const two = Buffer.from(JSON.stringify(more).slice(1)); const z = zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 24 } }); const out = []; z.on('data', (d) => out.push(d)); const end = new Promise((k) => { z.on('end', k); }); z.write(one); await new Promise((k) => { z.flush(zlib.constants.BROTLI_OPERATION_FLUSH, k); }); z.end(two); await end;
  s.files['list.gz'] = zlib.gzipSync(Buffer.concat([one, two])); s.files['list.br'] = Buffer.concat(out); console.log(`${SD}, a year on: ${l.built.value.events.length} steps, the newest ${held.length} of them in the head`); return s;
}
export async function makeSet(sample, o) {
  const s = await sets.make(sample, o); if (s.code !== 0) throw new Error(`the maker made no set: ${s.said.slice(-600)}`); if (GATE) fs.writeFileSync(path.join(GATE, 'sizes'), JSON.stringify(Object.fromEntries(sets.kinds(s).map((k) => [k, s.files[k].length])))); if (YEAR && sample.name === SD) await grown(s); console.log(`${sample.name}: ${sets.kinds(s).map((k) => `${k} ${kb(s.files[k].length)}`).join(', ')} KB${s.cut ? '' : '; NOT CUT'}${SMALL ? '' : '; without S-036\'s small file (S038_SMALL)'}`); return s;
}
export function makeGitHub(...a) {
  for (const s of Object.values(a[0])) githubs(s); /* before the job's set is made too: it reads the same branches */ const gh = counted(github.makeGitHub(...a)); hub = gh; const put = gh.putSet; let inside = false; let id = 990000;
  gh.putSet = (repo, set, o) => {
    if (inside || !set.files) return put.call(gh, repo, set, o); inside = true; try { sets.putCut(gh, repo, set, o); } finally { inside = false; }
    const dir = SMALL && path.join(SMALL, repo); const f = dir && fs.existsSync(dir) ? fs.readdirSync(dir).find((n) => /^\d+-checks-\d+\.json\.gz$/.test(n)) : null; if (SMALL && !f) throw new Error(`S038_SMALL holds no small file of ${repo}: ${path.join(SMALL, repo)}/<version>-checks-<run>.json.gz`);
    if (f) { // of this set's own version and day, or the desk finds none, or one older than its list
      const z = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, f)))); const v = Number(f.match(/^\d+/)[0]); if (v !== set.version || z.version !== set.version) throw new Error(`${path.join(dir, f)} is of version ${z.version}, and the set of version ${set.version}: make it again (s038-small.mjs)`); const off = Date.parse(z.made_at) - Date.parse(LIST_AT); if (!(Math.abs(off) <= DAY / 2)) throw new Error(`${path.join(dir, f)} was made at ${z.made_at}, and the set at ${LIST_AT}: make it again (s038-small.mjs)`); const at = new Date(o.at).toISOString().replace(/\.\d+Z/, 'Z'); gh.p[repo].releases.find((r) => r.tag === 'desk-ready-list').assets.push({ id: id += 1, name: f, bytes: fs.readFileSync(path.join(dir, f)), at, label: `${f.match(/checks-(\d+)/)[1]} ${at}` }); }
    return set;
  }; return gh;
}
// In the page, at each draw: the rows of a head, the whole list, the newest steps, and the end of all the grey. The newest
// are confirmed when AC4's words stand and 9 in 10 of the steps that ever lose their grey early have (their share of the
// newest two weeks is s038-share.mjs's count); all are, when no word of a part stands and nothing is greyed. What is grey,
// and that "At work now" isn't, is s038-grey.mjs's rule; the end is taken only once the steps' looks stand still.
const heard = () => { const h = window.__s038Heard = { said: 0, failed: 0 }; const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener('message', () => { h.said += 1; }); for (const e of ['error', 'messageerror']) this.addEventListener(e, () => { h.failed += 1; }); } }; }; // what the page hears of its worker
export const watch = () => {
  window.__s038t = { n: [] }; let asked = false; const end = window.__s038Ending(window.__s038t);
  const note = () => { asked = false; const t = window.__s038t; const p = document.querySelector('[data-k="tl-page"]'); if (!p || t.all || !p.querySelector('[data-k="tl-list"] [data-event]')) return; const now = Date.now(); if (p.hasAttribute('data-head')) t.head ||= now; else t.whole ||= now;
    const x = p.textContent; const said = x.includes('Newest steps checked, back to') || x.includes('Older steps are still being checked'); const k = p.querySelectorAll('[data-event][data-checked]').length; if (said) t.n.push([now, k]); const over = !!t.whole && !said && !window.__s038Greys().length && !window.__s038Marked(); if (window.__s038Year) window.__s038Year(t, now, over); end(over); };
  new MutationObserver(() => { if (!asked) { asked = true; requestAnimationFrame(note); } }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-head', 'class', 'data-checked'] });
};
// S-027's own measurement asks for frames and ends at the first ungreyed one: it is told of the end of all the grey.
export function screen(page) {
  const s = phone.screen(page); page.__times = {}; return { ...s, frames: async () => {
    const f = await s.frames(); const t = await page.evaluate(() => window.__s038t).catch(() => null); if (!t) return f; const most = Math.max(0, ...t.n.map(([, k]) => k)); const newest = most ? t.n.find(([, k]) => k >= most * 0.9)[0] : null; page.__times = { ...t, newest, most, first: (f.find((y) => y.ids.length && y.now) || {}).t };
    const l = f.map((y) => (y.grey === false ? { ...y, grey: null } : y)); if (t.all && f.length) l.push({ ...f.at(-1), t: t.all, grey: false }); return l;
  } };
}
// Before the first opening: the same fixed work, in a page slowed as the phone's and in a worker of its own, first as it
// comes and then held back. The two must take as long as each other, within a fifth.
async function proved(b) {
  const page = await b.newPage(); const url = await servedSpin(); try {
    await page.goto(url.at); const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOWED }); const three = async (x) => { const l = []; for (let i = 0; i < 3; i += 1) l.push((await x.evaluate(spin))[0]); return l.sort((p, q) => p - q)[1]; }; const start = async () => { const w = page.waitForEvent('worker'); await page.evaluate(() => { window.w = new Worker('/w.js'); }); return w; };
    const inPage = await three(page); const free = await three(await start()); await page.evaluate(() => window.w.terminate()); let held = null; if (SLOW.ok) { const s = slowWorkers(SLOWED); const w = await start(); s.now(); held = await three(w); s.end(); }
    ratio = held && held / inPage; console.log(`The slowing, by a fixed piece of work: ${Math.round(inPage)} ms in the page, ${Math.round(free)} in a worker left alone${held ? `, ${Math.round(held)} in one held back` : ''}${held ? `, ${ratio.toFixed(2)} of the page's` : ''}`); if (held && !(ratio > 0.8 && ratio < 1.25)) untrue = `the worker is ${ratio.toFixed(2)} times as slow as the page, not the same`;
  } finally { await page.close(); await url.close(); }
}
async function servedSpin() { const s = http.createServer((q, r) => { r.writeHead(200, { 'content-type': q.url === '/w.js' ? 'text/javascript' : 'text/html' }); r.end(q.url === '/w.js' ? 'self.onmessage = () => {};' : '<!doctype html><title>.</title>'); }); await new Promise((k) => { s.listen(0, '127.0.0.1', k); }); return { at: `http://127.0.0.1:${s.address().port}/`, close: () => new Promise((k) => { s.closeAllConnections(); s.close(k); }) }; }
export async function browser() {
  const b = await phone.browser(); await proved(b); return { newContext: async (o) => {
    const c = await b.newContext(o); await (AS === 'none' ? lend : lendPage)(c, LENT); if (AS === 'refused') await c.addInitScript(() => { const W = window.Worker; window.Worker = class extends W { constructor(u, o) { super(URL.createObjectURL(new Blob([''], { type: 'text/javascript' })), o); } }; }); if (!process.env.S038_NO_MARKS) await c.addInitScript(marks); await c.addInitScript(heard); await c.addInitScript(greys); await c.addInitScript(ending); if (YEAR) await c.addInitScript(headed, held); await c.addInitScript(watch); let slow = null; let workers = 0; const n = c.newPage.bind(c); let t0 = null; let repo = null; let weak = false; const asks = []; let codes = 0; c.on('response', (r) => { if (r.request().resourceType() === 'script') codes += 1; const m = r.url().match(/\/api\/ready\?.*\bpart=(\w+)/); if (m) asks.push(`${m[1]} ${r.headers()['x-ready-packed'] === '1' ? 'packed' : r.status() === 200 ? 'not packed' : r.status()}`); });
    c.newPage = async () => { const p = await n(); p.on('worker', () => { workers += 1; if (slow) slow.now(); }); const go = p.goto.bind(p); p.goto = (u, x) => { repo = u.split('/p/')[1]; if (SLOW.ok) slow = slowWorkers(SLOWED); t0 = Date.now(); return go(u, x); }; return p; }; const cdp = c.newCDPSession.bind(c); c.newCDPSession = async (p) => { const s = await cdp(p); const send = s.send.bind(s); s.send = (m, x) => { if (m === 'Emulation.setCPUThrottlingRate' && x.rate !== SLOWED) throw new Error(`the processor is slowed ${x.rate} times, and the lent opener charges for ${SLOWED}`); if (m === 'Network.emulateNetworkConditions') weak = x.latency >= 300; return send(m, x); }; return s; };
    const close = c.close.bind(c); c.close = async () => { const t = c.pages()[0].__times || {}; const s = slow && slow.end(); const sec = (x) => (x ? (x - t0) / 1000 : Infinity); const r = { signal: weak ? 'weak' : 'normal', repo, rows: sec(t.first), whole: sec(t.whole), newest: Math.min(sec(t.newest), sec(t.all)), early: t.most || 0, all: sec(t.all), head: !!t.head }; if (YEAR) { const y = yearOf(t, held.length); t.newest = y.at; r.newest = Math.min(sec(y.at), r.all); r.early = y.early; r.year = { held: held.length, older, drawn: y.drawn, sure: Math.min(sec(y.sure), r.all) }; r.told = `the head holds ${held.length} of the newest steps (and ${older} older ones, left out), ${y.drawn} drawn as rows; confirmed before all was: ${y.early}, the first at ${y.first ? sec(y.first).toFixed(2) : 'none'}, 9 in 10 of the drawn at ${y.at ? sec(y.at).toFixed(2) : 'none'}; before the whole list landed: ${y.before}`; }
      // The opener's own time (S-033 AC2), read once the times are taken: it is in them, and nothing is taken off.
      const [trips, opened, work] = await c.pages()[0].evaluate(() => [window.__s037Trips || [], window.__s033dOpened || [], window.__s037Work || []]).catch(() => [null, [], []]); const parts = (l) => ({ n: l.length, all: under(l), rows: under(l, t.first), whole: under(l, t.whole), grey: under(l, t.all) }); r.trips = trips && parts(trips); r.work = trips && parts(work); r.worker = workers; r.short = { rows: short(s, t.first || 0, SLOWED), whole: short(s, t.whole || 0, SLOWED), newest: short(s, t.newest || 0, SLOWED), all: short(s, t.all || 0, SLOWED) + (t.fade || 0) / 1000 }; r.late = t.late || []; r.atWork = !!t.work; const h = await c.pages()[0].evaluate(() => window.__s038Heard).catch(() => null); const lent = desk ? desk.lentTo.length : 0; // A deploy joins the desk's code into one file (src/tools/join.mjs, README.md); as many files it takes about a second longer.
      r.branches = hub ? hub.told(repo) : { n: 0, pages: 0, strange: 0, wrong: 'the branches weren\'t counted' }; r.untrue = [untrue, r.branches.wrong, YEAR && !r.year.drawn && 'none of the steps the head holds was drawn', codes > JOINED && `the desk's code isn't joined as a deploy joins it: the page asked for ${codes} files of code`, ...(AS === 'refused' || AS === 'none' ? [] : [!workers && 'no worker ran', workers && (!h || h.failed || !h.said) && 'the worker failed, or never answered', workers && !lent && 'a worker ran without the lent opener', workers && (!s || s.threads < workers) && 'a worker ran at full speed'])].filter(Boolean).join('; ') || null; r.ratio = ratio; got.push(r); if (r.untrue) console.log(`  VOID, no weak phone's time: ${r.untrue}`); console.log(`  ${r.signal} ${repo}: rows ${r.rows.toFixed(1)} s${r.head ? ', from a head' : ''}; whole list ${r.whole.toFixed(1)}; ${r.early ? `newest confirmed ${r.newest.toFixed(1)}, ${r.early} steps` : 'NONE CONFIRMED EARLY'}; all ${r.all.toFixed(1)}. Asked for: ${asks.join(', ')}`); const m = process.env.S038_NO_MARKS ? null : await c.pages()[0].evaluate(kept).catch(() => null); if (m) { r.marks = told(m, t0, t).trim(); console.log(`    ${r.marks}`); } if (Number.isFinite(r.all)) console.log(`    when the list was all confirmed, "At work now" ${r.atWork ? 'was still being read' : 'was read'}`); console.log(`    branches the page was told of: ${r.branches.n} of GitHub's ${NUMBER[repo]}, in ${r.branches.pages} pages`); if (r.told) console.log(`    ${r.told}`); if (r.late.length) console.log(`    ${r.late.length} steps still changed their look after the last mark of grey was gone; the end is counted from the last of them: ${r.late.slice(0, 3).join(', ')}`);
      console.log(`    the desk's worker: ${workers ? `${workers} started, from ${[...new Set(desk.lentTo)].join(', ') || 'no address of the desk\'s'}; ${s ? `${s.threads} held back to one part in ${SLOWED}: ran ${(s.ran / 1000).toFixed(2)} s, held ${(s.held / 1000).toFixed(2)} s, and ${Math.round(s.before)} ms of its start ran free. Held too little, so these times can be too good by at most: rows ${r.short.rows.toFixed(2)} s, whole list ${r.short.whole.toFixed(2)}${r.early ? `, newest ${r.short.newest.toFixed(2)}` : ''}, all ${r.short.all.toFixed(2)}` : 'NOT held back'}` : 'none ran: the page built all by itself'}`);
      console.log(trips ? `    the opener's trips, in those times: ${trips.length}, ${r.trips.all.toFixed(2)} s in all; ${r.trips.rows.toFixed(2)} before the first rows, ${r.trips.whole.toFixed(2)} before the whole list, ${r.trips.grey.toFixed(2)} before all was confirmed. Each, ms: ${trips.map(([a, z]) => z - a).join(' ') || 'none'}. Whole files: ${opened.map((x) => (x.failed ? 'failed' : `${kb(x.bytes)} KB ${(x.ms / 1000).toFixed(2)} s`)).join(', ') || 'none'}\n    the phone's own unpacking, charged in those times: ${PIECES || !work.length ? 'none' : `${r.work.all.toFixed(2)} s in all; ${r.work.rows.toFixed(2)} before the first rows, ${r.work.whole.toFixed(2)} before the whole list, ${r.work.grey.toFixed(2)} before all was confirmed`}` : '    the opener\'s trips could not be read'); tell({ ...r, slowed: s && { ...s, course: undefined, first: s.course.length ? (s.course[0][0] - t0) / 1000 : null } }); return close(); }; return c;
  } };
}
// S-038 AC1's table (s038-judge.mjs). With S038_PUSHES=5 it is a report, and not AC1's, which is timed at 1 push.
export function verdict() {
  const kinds = [...new Set(got.map((g) => `${g.signal} ${g.repo}`))]; const of = (k) => got.filter((g) => `${g.signal} ${g.repo}` === k); let bad = got.length ? 0 : 1; const out = []; const AC1 = PUSHES === 1 ? 'AC1' : `reported ${PUSHES} pushes after the list, NOT AC1`;
  for (const k of kinds) {
    const l = of(k); const [{ signal, repo }] = l; const j = judge(l, YEAR ? { limits: yearLimits(signal) } : {}); if (j.bad) bad = 1; const row = { opening: k, runs: `${j.true} of ${l.length}`, 'without a head': l.filter((g) => !g.head).length };
    for (const [what, x] of Object.entries(j.what)) { row[what] = x.is === 'NONE TRUE' ? 'no true opening' : `${x.median.toFixed(3)} of ${x.most}${x.is === 'met' ? '' : x.is === 'MISSED' ? ' MISSED' : ` NOT PROVEN, may be ${x.sure.toFixed(3)}`}`; } if (byTurns(signal, repo)) row.rows = 'by turns alone';
    row['worker / page'] = ratio ? ratio.toFixed(2) : 'not held back'; out.push(row); for (const n of j.notes) console.log(`NO PROOF, ${k}: ${n}`);
  }
  console.log(`S-038, ${AC1}${YEAR ? ', the year ahead, "newest" being the steps its head holds, as far as drawn' : ''}: medians, in seconds, of each limit`); console.table(out);
  if (PIECES) console.log('With S038_PIECES=1: the lent opener as it was before 28 December 2026, a trip for each piece of the first 128 KB and no unpacking charged');
  for (const [what, k] of [['The opener\'s trips between page and Node, which no phone makes', 'trips'], ['The phone\'s own unpacking, charged to the page (s037-opener.mjs)', 'work']]) {
    console.log(`${what}: medians, in seconds, a record only. They are in the times above`);
    console.table(out.map(({ opening }) => { const l = got.filter((g) => g[k] && `${g.signal} ${g.repo}` === opening); const of = (x) => (l.length ? mid(l.map((g) => g[k][x])).toFixed(2) : 'not read'); return { opening, ...(k === 'trips' ? { trips: l.length ? mid(l.map((g) => g[k].n)) : 'not read' } : {}), 'in all': of('all'), 'before first rows': of('rows'), 'before whole list': of('whole'), 'before grey gone': of('grey') }; }));
  }
  if (YEAR) for (const k of kinds) { const y = yearSays(of(k), of(k)[0].signal); if (y.bad) bad = 1; console.log(`${y.share}\n${y.last}`); } return bad;
}
