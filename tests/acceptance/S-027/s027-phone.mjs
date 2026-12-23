// S-027's phone: a Chromium page at 390 by 844 that the checks tap, with its clock and what it keeps in hand, and the
// words and rows a person would see read off the screen. Check author, written from specs/S-027.md (frozen 2026-12-22)
// before any work exists. Not a test file. The browser is the one this machine has: Playwright, found beside `node` or
// at S027_PLAYWRIGHT, and Chromium at S027_CHROMIUM, /opt/pw-browsers/chromium or Playwright's own.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { steps } from './s027-steps.mjs';

function playwright() {
  const dirs = [process.env.S027_PLAYWRIGHT, path.join(path.dirname(process.execPath), '../lib/node_modules')];
  try { dirs.push(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim()); } catch { /* none */ }
  for (const d of dirs.filter(Boolean)) { try { return createRequire(path.join(d, 'x.js'))('playwright'); } catch { /* next */ } }
  throw new Error('S-027\'s checks need a browser: Playwright was not found (set S027_PLAYWRIGHT to the folder holding it; README.md)');
}
let shared;
export async function browser() {
  if (!shared) {
    const exe = [process.env.S027_CHROMIUM, '/opt/pw-browsers/chromium'].find((f) => f && fs.existsSync(f));
    shared = playwright().chromium.launch(exe ? { executablePath: exe } : {});
  }
  return shared;
}
export async function closeBrowser() { if (shared) { const b = await shared; shared = null; await b.close(); } }

// The page's clock: it starts at `start` and runs `speed` times as fast as the wall's, timers and all, so a wait of 30
// seconds takes 30 / speed. Requests take what they take. `speed` 1 is a phone's own clock, set to the sample's day.
const clockScript = ({ start, speed, real0 }) => {
  const RD = Date; const perf = performance.now.bind(performance); const t0 = perf(); const base = start + (RD.now() - real0) * speed;
  const now = () => Math.floor(base + (perf() - t0) * speed);
  class D extends RD { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }
  window.Date = D; performance.now = () => (perf() - t0) * speed;
  const st = window.setTimeout.bind(window); const si = window.setInterval.bind(window);
  window.setTimeout = (f, ms = 0, ...a) => st(f, ms / speed, ...a);
  window.setInterval = (f, ms = 0, ...a) => si(f, Math.max(1, ms / speed), ...a);
  if (AbortSignal.timeout) AbortSignal.timeout = (ms) => { const c = new AbortController(); st(() => c.abort(new DOMException('The operation timed out.', 'TimeoutError')), ms / speed); return c.signal; };
  let hidden = false;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  window.__s027 = { now, hide(h) { hidden = h; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event(h ? 'pagehide' : 'pageshow')); } };
};

export async function phone({ url, start, speed = 1, storage = 'keep', init = null, context: given = null }) {
  const b = await browser();
  const real0 = Date.now();
  const context = given || await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US', timezoneId: 'America/Chicago', serviceWorkers: 'block' });
  if (!given) await context.addInitScript(clockScript, { start, speed, real0 });
  if (!given) await context.addInitScript(lookScript, steps.counts);
  if (storage === 'refuse') await context.addInitScript(() => { const no = () => { throw new DOMException('refused', 'SecurityError'); }; Object.defineProperty(window, 'indexedDB', { get: () => undefined }); Storage.prototype.setItem = no; Storage.prototype.getItem = no; });
  if (init) await context.addInitScript(init);
  const now = () => start + (Date.now() - real0) * speed;
  const errors = [];
  const open = async (hash = '#/t/') => {
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${url}/${hash}`, { waitUntil: 'commit' });
    return screen(page, { speed });
  };
  return { context, open, now, errors, close: () => context.close() };
}

// What the checks read off the screen, in one place (README.md, "What the page must go on showing"). Everything here is
// on today's desk but the plus sign and the "As of" line.
export const lookScript = (where) => {
  const q = (sel, r = document) => r.querySelector(sel); const all = (sel, r = document) => [...r.querySelectorAll(sel)];
  const vis = (e) => !!(e && e.getClientRects().length);
  const seen = (e) => vis(e) && [...e.getClientRects()].some((r) => r.width > 3 && r.height > 3); // not a word kept for a screen reader
  const words = (e) => (e ? (e.innerText || e.textContent || '').replace(/[’]/g, '\'').replace(/\u00a0/g, ' ').trim() : null);
  window.__look = (light) => {
    const page = q('[data-k="tl-page"]'); const list = q('[data-k="tl-list"]'); const at0 = (sel) => all(sel).find(seen) || null; const said = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : null);
    const rows = list ? all('[data-event]', list).filter(vis) : [];
    const o = {
      t: window.__s027 ? window.__s027.now() : Date.now(), hash: location.hash, project: page ? page.dataset.project : null, grey: page ? page.classList.contains('reading') : null,
      ids: rows.map((r) => r.dataset.event), now: vis(q('[data-k="tl-now"]')), badge: said(at0(where.badge)), badgeLabel: at0(where.badgeLabel) ? at0(where.badgeLabel).getAttribute('aria-label') : null,
      pill: said(at0(where.pill)), heading: said(at0(where.heading)),
    };
    const flat = document.body ? document.body.textContent.replace(/[’]/g, '\'').replace(/\s+/g, ' ') : '';
    o.nothing = /Nothing needs you|Nothing waits on you\.|nothing waiting|Nothing waits on you here/i.test(`${flat} ${o.badgeLabel || ''}`);
    o.asOf = (flat.match(/As of \d{1,2}:\d\d [ap]m(, checking for anything newer|\. Can't check[^.]*\.)?/) || [null])[0];
    o.slow = (flat.match(/Checking [\w-]+… Reading every record[^.]*?(half an hour|5 minutes)/) || [null])[0];
    o.lost = /could not be found|can't find that event/i.test(flat); o.late = /Late: /.test(flat); o.reading = /Reading every record/.test(flat); o.sentence = ((said(at0(where.sentence)) || '').replace(/[’]/g, '\'').match(/(\d+ things? needs? you[^.]*\.( Still checking [^.]*\.)?|Nothing needs you\.)/) || [null])[0];
    if (light) return o;
    const c = q('.tl-centre'); const cr = c && c.getBoundingClientRect(); const y = cr ? cr.top + cr.height / 2 : null; o.pointerY = y;
    const crosses = (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top <= y && r.bottom >= y; };
    const at = rows.filter(crosses); o.at = at.map((r) => ({ id: r.dataset.event, text: words(r), marked: r.classList.contains('is-centre') || !!q('.is-centre', r) }));
    const n = q('[data-k="tl-now"]'); o.atNow = !!(n && y != null && (crosses(n) || Math.abs(n.getBoundingClientRect().top - y) < 60 || Math.abs(n.getBoundingClientRect().bottom - y) < 60));
    o.waitsAt = all('[data-wait]').filter(vis).filter((e) => y != null && crosses(e)).map((e) => e.dataset.wait);
    o.nowY = n ? n.getBoundingClientRect().top : null;
    o.rows = rows.map((r) => ({ id: r.dataset.event, row: r.dataset.row, text: words(r) }));
    o.levels = list ? all('.tl-lv', list).filter(vis).map((e) => ({ row: e.dataset.row, open: e.tagName !== 'DETAILS' || e.open, text: words(e.querySelector('.hd') || e) })) : [];
    o.waits = all('[data-wait]').filter(vis).map((e) => ({ id: e.dataset.wait, text: words(e) }));
    o.dialog = words(all('[role="dialog"]').find(vis)); o.text = words(document.body); o.scroll = window.scrollY;
    return o;
  };
  // Every different state the screen passed through, one for each frame painted.
  window.__frames = [];
  let last = ''; let asked = false;
  const note = () => { asked = false; if (!document.body) return; const o = window.__look(true); const k = JSON.stringify({ ...o, t: 0 }); if (k !== last) { last = k; window.__frames.push(o); } };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(note); } };
  new MutationObserver(ask).observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); addEventListener('hashchange', ask); ask();
};

// What a person sees and does.
export function screen(page, { speed = 1 } = {}) {
  const s = {
    page, speed,
    look: () => page.evaluate(() => window.__look(false)),
    frames: () => page.evaluate(() => window.__frames),
    text: () => page.evaluate(() => (document.body ? document.body.innerText : '')).then((t) => t.replace(/[’]/g, '\'').replace(/\u00a0/g, ' ')),
    // `ms` is wall time: how long a person's patience is stretched before the check fails.
    async until(what, f, ms = 12000) {
      const end = Date.now() + ms; let last = null;
      for (;;) {
        try { last = await s.look(); if (await f(last)) return last; } catch (e) { if (/closed|crash/i.test(e.message)) throw e; if (!/context|undefined|null|__look/.test(e.message)) throw e; }
        if (Date.now() > end) throw new Error(`waited ${ms / 1000} s and never saw: ${what}\n    the screen (${last && last.hash}${last && last.grey ? ', greyed or being read' : ''}; rows ${last ? last.ids.length : '?'}; badge ${last && last.badge}; pointer at ${last && JSON.stringify((last.at || []).map((a) => a.id).concat(last.waitsAt || []))}) read:\n      ${String((last && last.text) || '').split('\n').filter((l) => l.trim()).slice(0, 22).join('\n      ')}`);
        await page.waitForTimeout(40);
      }
    },
    // Looks until the screen has stopped moving: six equal looks, half a second.
    async settled(ms = 8000) {
      const end = Date.now() + ms; let k = ''; let same = 0; let o;
      while (Date.now() < end) { o = await s.look(); const n = JSON.stringify([o.hash, o.at, o.atNow, o.waitsAt, o.ids, o.grey, o.dialog, Math.round(o.scroll)]); same = n === k ? same + 1 : 0; k = n; if (same >= 5) return o; await page.waitForTimeout(90); }
      return o;
    },
    listed: (ms) => s.until('the project\'s list, whole and no longer greyed', (o) => o.ids.length > 0 && o.now && o.grey === false, ms),
// Its rows were painted greyed. Where nothing is held back the grey may be gone again before the next look.
    greyed: (ms) => s.until('the project\'s rows, greyed, from the ready-made list', async (o) => o.ids.length > 0 && (o.grey === true || (await s.frames()).some((f) => f.project && f.ids.length > 0 && f.grey === true)), ms || 8000),
    openWhatWaits: (place) => steps.openWhatWaits(page, place), openNeedsYou: () => steps.openNeedsYou(page),
    hide: (h) => page.evaluate((x) => window.__s027.hide(x), h),
    wait: (deskMs) => page.waitForTimeout(deskMs / speed),
    shot: (f) => page.screenshot({ path: f }),
    async go(hash) { await page.evaluate((h) => { location.hash = h; }, hash); },
    async scrollBy(dy) { // a finger's drag: the touch first, so the page knows the owner moved it
      await page.evaluate((d) => { const t = document.elementFromPoint(195, 500) || document.body; for (const k of ['touchstart', 'touchmove', 'touchend']) t.dispatchEvent(new Event(k, { bubbles: true })); t.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: d })); window.scrollBy(0, d); }, dy);
      await page.waitForTimeout(150);
    },
    // Everything the device keeps, read whole: its local storage and every database.
    kept: () => page.evaluate(async () => {
      const out = { local: { ...localStorage }, db: {} };
      for (const { name } of await indexedDB.databases()) {
        const db = await new Promise((k, no) => { const r = indexedDB.open(name); r.onsuccess = () => k(r.result); r.onerror = () => no(r.error); });
        out.db[name] = {};
        for (const st of db.objectStoreNames) out.db[name][st] = await new Promise((k) => { const r = db.transaction(st).objectStore(st).getAll(); r.onsuccess = () => k(r.result); r.onerror = () => k(null); });
        db.close();
      }
      return JSON.stringify(out);
    }),
  };
  return s;
}
