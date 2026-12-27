// S-032's world: S-027's, with a Service-Desk whose list is long enough for a head, and a line of our own between the
// phone and the desk that sends the list's file as a slow signal does (s032-line.mjs). Check author, from
// specs/S-032.md (frozen 2026-12-24), before any work exists. Not a test file.
import { execFileSync } from 'node:child_process';
import { DESK, HERE, HEAD, ROOT } from './s032-env.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { world, part, sleep, SD, ML, OWNER, P, E, NOW, HOUR, stopRead, clock, listLines, stopRecord, STOP_FILE, not, release } from '../S-027/s027-world.mjs';
import { read } from '../S-027/s027-set.mjs';
import { longDesk, lengthen, waiting, LONE } from './s032-samples.mjs';
import { bytesToHead, open, rowsOf, stepsOf, newestOf, round, time } from './s032-file.mjs';
import { startLine } from './s032-line.mjs';
import { file } from './s032-standin-head.mjs';

export { not, release, part, sleep, SD, ML, OWNER, P, E, NOW, HOUR, stopRead, clock, listLines, stopRecord, STOP_FILE, LONE, DESK, open, read, rowsOf, stepsOf, newestOf, round, time, lengthen, waiting };
export const LOADING = 'Some steps here are still loading…'; export const HAVENT = 'Some steps here haven\'t loaded.'; const page = path.join(HERE, 's032-standin-page.mjs');
export const COMMIT = (sha) => `${OWNER}/${SD}/commit/${sha}`; export const LONE_STEP = `${OWNER}/${SD}/stop/queue/${LONE}-stop-1.md`;
// A page file of the desk as it was before any of S-032's work, at 85c101a4 (`old`). None for the server's own answers.
const oldFile = (p) => { if (p.startsWith('/api/')) return null; try { return execFileSync('git', ['-C', ROOT, 'show', `85c101a4:src/public${p === '/' ? '/index.html' : p}`], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return Buffer.from(''); } };
// A set as the desk before version 2 made it: by its own maker, taken from main as it stood then. Its files stay on the
// release beside version 2's (S-036, "Going live"), and an older page asks for no other.
const BEFORE = '4ac894ea'; let then = null;
const makeOld = async (w) => {
  if (!then) { then = fs.mkdtempSync(path.join(os.tmpdir(), 's032-then-')); execFileSync('tar', ['x', '-C', then], { input: execFileSync('git', ['-C', ROOT, 'archive', BEFORE], { maxBuffer: 1 << 29 }) }); process.on('exit', () => fs.rmSync(then, { recursive: true, force: true })); }
  const dir = fs.mkdtempSync(path.join(then, 'set-')); const out = path.join(dir, 'out'); fs.mkdirSync(out); const f = (n, x) => { const p = path.join(dir, n); fs.writeFileSync(p, x); return p; }; const commit = w.gh.p[SD].at; const at = '2026-12-20T17:40:00Z'; const run = '800001';
  execFileSync(process.execPath, [path.join(then, 'src/tools/ready-list.mjs'), '--project', `${OWNER}/${SD}`, '--clone', w.sd.dir, '--commit', commit, '--pulls', f('pulls.json', JSON.stringify(w.gh.p[SD].pulls)), '--stop', f('stop.json', '{"stopped":[],"withdrawn":[]}'), '--now', at, '--run', run, '--out', out], { cwd: then, stdio: ['ignore', 'ignore', 'pipe'] });
  const get = (p) => fs.readFileSync(path.join(out, `1-${commit}-${p}.json.gz`)); return { version: 1, commit, run, at, label: `${run} ${at}`, list: get('list'), reads: get('reads') };
};
// desk(t, { how, speed, sd, before, init, set, old }): the world, the line, a phone, and Service-Desk's set with a head
// on its release. `how` is the line's (s032-line.mjs); by default the file stops right after its head until `w.line.go()`.
// Where the desk's maker makes no head yet, one of the Check author's is put in, so that what is red is the page's own.
export async function desk(t, o = {}) {
  const w = await world(t, { speed: o.speed || 1, ...o, before: async (x) => { lengthen(x.sd, o.long); if (o.before) await o.before(x); x.gh.move(SD); } });
  w.line = await startLine(w.desk.url, { now: w.now, speed: w.speed, headEnd: bytesToHead, change: o.old ? (p) => oldFile(p) : DESK ? (p) => (p === '/app.js' ? fs.readFileSync(page, 'utf8').replace('__FAULT__', DESK) : null) : null }); t.after(() => w.line.close());
  w.line.how = o.how === undefined ? (a) => (a.project.endsWith(SD) ? { stop: 'head', then: 'wait' } : null) : o.how;
  // Puts a set on Service-Desk's release. `damage(set)` gives other bytes, or what GitHub records of the file.
  w.put = async ({ at, damage = null } = {}) => { const s = { ...await w.makeSet(SD, at ? { at } : {}) }; if (!open(s.list).line && !fs.existsSync(HEAD)) s.list = file(read(s.list)); s.o = open(s.list); if (!s.o.line || !s.o.head) throw new Error('the setting: the set\'s list has no head'); const d = damage ? damage(s) : {}; w.gh.putSet(SD, { ...s, ...(d.set || {}) }, { at: Date.parse(s.at), ...(d.list ? { list: d.list } : {}) }); return s; };
  if (o.old) { const s = await makeOld(w); s.o = open(s.list); if (!s.o.line || !s.o.head) throw new Error('the setting: the older set\'s list has no head'); w.gh.putSet(SD, s, { at: Date.parse(s.at) }); w.set = s; await w.put(); } else if (o.set !== false) w.set = await w.put(); w.hold = (s) => w.gh.hold(part(w, SD, (s || w.set).commit, 'reads')); w.phone0 = w.phone; w.phone = (x = {}) => w.phone0({ url: w.line.url, init: o.init, ...x }); w.device = await w.phone(); return w;
}
// The rows a head brings, on the screen while the rest of its file has yet to come.
export const early = async (w, s, ms = 9000) => { const o = await s.until('the newest rows, greyed, while the rest of the list\'s file is still coming', (x) => x.ids.length > 0, ms); const a = w.line.lists().filter((x) => x.project.endsWith(SD)).at(-1); if (a && a.done !== null) throw new Error('the setting: the whole file had come'); if (o.grey !== true) throw new Error('the head\'s rows are not greyed'); return o; };
// The whole list, on the page: its file has come, and a moment later no line says that something is still loading. (A line
// may stand out of sight, behind "Earlier", so its absence alone proves nothing.)
export async function whole(w, s, ms = 12000) { const end = Date.now() + ms; while (!w.line.lists().some((a) => a.project.endsWith(SD) && a.done !== null)) { if (Date.now() > end) throw new Error('the setting: the list\'s file has not all come'); await sleep(30); } await s.page.waitForTimeout(700); return s.until('the whole list', (x) => x.ids.length > 0 && !/Some steps here/.test(x.text), ms); }
// A tap on a plain part of the page that is on the screen already, 28 px or more from anything that answers one (Chromium
// takes a tap to the nearest link). (Playwright's own `.tap()` first scrolls to what it taps, and that counts as a scroll.)
// The scroll is read as the finger lands, before the page has heard of it. After it the list's last row stands where it
// stood; the scroll's own number may differ then, where a line above went and the page kept the rows in place.
export async function tapHere(s) {
  const was = await s.page.evaluate(() => {
    const own = 'a,button,summary,input,label,nav,svg,[role="button"],[role="dialog"],[tabindex="0"],[data-k="tl-map"]'; const plain = (x, y) => { const e = document.elementFromPoint(x, y); return e && !e.closest(own) && getComputedStyle(e).cursor !== 'pointer' && e.closest('main, [data-k="tl-page"]'); }; const near = [-28, 0, 28]; let at = null;
    for (let y = 230; y < innerHeight - 110 && !at; y += 6) for (let x = 60; x < innerWidth - 40 && !at; x += 12) if (near.every((a) => near.every((b) => plain(x + a, y + b)))) at = { x, y };
    window.__tap = []; addEventListener('pointerdown', () => window.__tap.push(scrollY), { capture: true, once: true }); window.__last = () => { const e = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].at(-1); return e ? e.getBoundingClientRect().top : null; }; return { at, scroll: scrollY, top: window.__last() };
  }); if (!was.at) throw new Error('the setting: nothing plain is on the screen to tap');
  await s.page.touchscreen.tap(was.at.x, was.at.y); const is = await s.page.evaluate(() => ({ at: window.__tap, top: window.__last() })); if (is.at.length !== 1) throw new Error('the setting: the page got no tap'); if (is.at[0] !== was.scroll) throw new Error(`the setting: the page scrolled before the tap, from ${was.scroll} to ${is.at[0]}`); if (is.top === null || Math.abs(is.top - was.top) > 3) throw new Error(`the rows moved with the tap, from ${was.top} to ${is.top}`);
}
export const flat = async (s) => (await s.text()).replace(/\s+/g, ' ');
export const hides = (w, on) => { w.line.off = on; return w.device.context.setOffline(on); }; // no connection
// Everything the list draws, top to bottom, with every fold open and every earlier step brought up. In the page:
// `open()` opens what is shut, one round, and says whether it opened anything; `read()` reads the lines.
const reader = () => {
  const list = () => document.querySelector('[data-k="tl-list"]'); const all = (s, r) => [...r.querySelectorAll(s)]; const vis = (e) => e.getClientRects().length > 0; const kind = (e) => [...e.classList].filter((c) => c !== 'is-centre').sort().join(' '); const words = (e) => (e.innerText || '').replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim();
  window.__s032 = {
    open() {
      const l = list(); if (!l) return 0; let n = 0; const e = l.querySelector('[data-k="tl-earlier"]'); if (e && vis(e) && !e.disabled) { e.click(); n += 1; }
      for (const d of all('details:not([open])', l)) if (d.querySelector('[data-event], summary') && vis(d)) { d.querySelector('summary').click(); n += 1; } for (const b of all('[data-roll][aria-expanded="false"], [data-event] [aria-expanded="false"]', l)) if (vis(b)) { b.click(); n += 1; } return n;
    },
    read() {
      const l = list(); if (!l) return []; const out = []; const deep = (e) => { const up = []; for (let p = e.parentElement; p && p !== l; p = p.parentElement) if (p.matches('.tl-lv,[data-event]')) up.push(p.dataset.event || p.dataset.row); return up.reverse().join(' > '); };
      const walk = (e) => { if (!vis(e)) return; if (e.dataset.event) { const c = e.cloneNode(true); for (const x of all('[data-event]', c)) x.remove(); out.push({ is: 'row', id: e.dataset.event, row: e.dataset.row, kind: kind(e), in: deep(e), text: (c.textContent || '').replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim() }); } else if (e.classList.contains('tl-lv')) { const h = e.querySelector(':scope > .hd'); out.push({ is: 'level', row: e.dataset.row, in: deep(e), text: h ? words(h) : '' }); } else if (/^Some steps here (are still loading…|haven't loaded\.)$/.test(words(e))) { out.push({ is: 'loading', in: deep(e), text: words(e) }); return; } for (const x of e.children) walk(x); };
      for (const x of l.children) walk(x); return out;
    },
  };
};
// The loading lines on the page, by their words, whatever stands inside them: the innermost element that reads so. Put
// in the page as `window.__still()`.
export const stills = (s) => s.page.evaluate(() => { const says = (e) => /^Some steps here (are still loading…|haven't loaded\.)$/.test((e.textContent || '').replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim()); window.__still = () => [...document.querySelectorAll('[data-k="tl-list"] *')].filter((e) => says(e) && e.getClientRects().length && ![...e.children].some(says)); });
// The words of the tab that says what waits on the owner, and the wait until the desk's own reads have all come: the page
// then tags the commits that filed it. Nothing of this comes from the list's file (S-027 AC6).
export const needs = (s) => s.page.evaluate(() => { const e = document.querySelector('[data-k="tl-tab-needs"]'); return e ? e.getAttribute('aria-label') : ''; });
export async function known(s) { await s.until('what waits on the owner, all read', async () => /^Needs you, (\d+ waiting|nothing)/i.test(await needs(s)), 15000); await s.page.waitForTimeout(800); }
// No frame, from the head's first rows until the list's file was all in, had rows and no grey.
export async function staysGrey(w, s) { const a = w.line.lists().filter((x) => x.project.endsWith(SD) && x.done !== null).map((x) => x.done); const until = a.length ? Math.min(...a) : Infinity; const bad = (await s.frames()).filter((f) => f.project && f.project.endsWith(SD) && f.ids.length && f.grey === false && f.t < until); if (bad.length) throw new Error(`the head's rows lost their grey at ${new Date(bad[0].t).toISOString().slice(11, 19)}, with the list's file not all in`); }
export async function everything(s) { await s.page.evaluate(reader); let still = 0; for (let i = 0; i < 200 && still < 4; i += 1) { const n = await s.page.evaluate(() => window.__s032.open()); await s.page.waitForTimeout(n ? 60 : 50); still = n ? 0 : still + 1; } return s.page.evaluate(() => window.__s032.read()); }
// What the page drew, one after another: the rows of which set, or none.
export const states = async (s) => { const out = []; for (const f of await s.frames()) if (f.project) { const k = f.ids.length ? `rows as of ${(f.asOf || '').slice(6, 14).trim()}` : 'none'; if (out.at(-1) !== k) out.push(k); } return out; };
export const slow = (o) => /Reading every record/.test(o.text); // today's slow reading has started
