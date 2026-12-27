// S-028's checks' one way in: S-027's sample projects and real desk (tests/acceptance/S-027/), on a phone whose clock can
// run fast while the desk loads and at a phone's own pace while the bar is timed, and what is read off the screen: the
// bar, the panel, a card, a row's colour, the glass. The bar and the panel are found by their role and name (AC5), never
// by a name of the Builder's. Check author, from specs/S-028.md (frozen 2026-12-23). Not a test file.
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { world as world27, SD, ML, PO, PF, OWNER, P, E, NOW, HOUR, sleep, git, history, commitTo, text as fileRead } from '../S-027/s027-world.mjs';
import { browser, screen, lookScript } from '../S-027/s027-phone.mjs';
import { steps } from '../S-027/s027-steps.mjs';
import { ROOT } from '../S-027/s027-desk.mjs';
import { execFileSync } from 'node:child_process';
import { question, answer, append, head as headOf } from '../S-027/s027-projects.mjs';
import { STEPS } from '../S-027/s027-jumps-lib.mjs';
export { SD, ML, PO, PF, OWNER, P, E, NOW, HOUR, sleep, git, history, commitTo, fileRead, ROOT, question, STEPS };
export * from './s028-values.mjs';

const FAST = 20;
const HOME = /^(#\/t\/?)?$/; // home's own address: no bar stands there (S-040 AC1)
const standin = process.env.S028_DESK ? (await import('./s028-standin.mjs')).standin(process.env.S028_DESK) : null;
export const repo = (r) => `${OWNER}/${r}`;

// The page's clock, as S-027's phone keeps it, but its speed can be changed as the page runs. Frames of the desk's own follow.
const clock = ({ start, speed, real0 }) => {
  const RD = Date; const perf = performance.now.bind(performance); let sp = speed; let p0 = perf(); let b0 = start + (RD.now() - real0) * speed; const o0 = p0; let v0 = 0;
  const now = () => Math.floor(b0 + (perf() - p0) * sp); const mono = () => v0 + (perf() - p0) * sp;
  class D extends RD { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }
  window.Date = D; performance.now = mono; void o0;
  const st = window.setTimeout.bind(window); const si = window.setInterval.bind(window);
  window.setTimeout = (f, ms = 0, ...a) => st(f, ms / sp, ...a); window.setInterval = (f, ms = 0, ...a) => si(f, Math.max(1, ms / sp), ...a);
  if (AbortSignal.timeout) AbortSignal.timeout = (ms) => { const c = new AbortController(); st(() => c.abort(new DOMException('The operation timed out.', 'TimeoutError')), ms / sp); return c.signal; };
  let hidden = false; const kids = (f) => { for (let i = 0; i < window.frames.length; i += 1) { try { if (window.frames[i].__s027) f(window.frames[i].__s027); } catch { /* another's */ } } };
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  window.__s027 = {
    now, real: perf,
    pace(x) { const t = now(); const m = mono(); p0 = perf(); b0 = t; v0 = m; sp = x; kids((k) => k.pace(x)); },
    hide(h) { hidden = h; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event(h ? 'pagehide' : 'pageshow')); kids((k) => k.hide(h)); },
  };
};

// What the checks read off the page.
const reader = () => {
  const all = (s, r = document) => [...r.querySelectorAll(s)]; const box = (r) => ({ x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom });
  const words = (e) => (e.innerText || e.textContent || '').replace(/[’]/g, '\'').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const cs = (e, p) => getComputedStyle(e, p); const clear = (c) => /^(transparent|rgba\(.*, 0\)|color\(.* \/ 0\))$/.test(c);
  const shown = (e) => { if (!e || !e.isConnected || !e.getClientRects().length) return false; if (cs(e).visibility !== 'visible') return false; for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (Number(cs(x).opacity) < 0.05) return false; return true; };
  const name = (e) => { const by = e.getAttribute('aria-labelledby'); return (e.getAttribute('aria-label') || (by ? by.split(/\s+/).map((i) => document.getElementById(i)).filter(Boolean).map(words).join(' ') : words(e))).replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim(); };
  // Every box an element paints: its own, its parts', and those drawn before and after them.
  const boxes = (root) => {
    const out = [];
    for (const e of [root, ...all('*', root)]) {
      if (e.closest('svg') && e.tagName !== 'svg') continue; if (!shown(e)) continue;
      for (const p of [null, '::before', '::after']) {
        const s = cs(e, p); if (p && (s.content === 'none' || s.content === 'normal' || s.display === 'none' || s.visibility !== 'visible' || Number(s.opacity) < 0.05)) continue;
        const blur = s.backdropFilter || s.webkitBackdropFilter || 'none'; if (clear(s.backgroundColor) && s.backgroundImage === 'none' && blur === 'none') continue;
        let r = e.getBoundingClientRect(); if (p) { if (s.position !== 'absolute') continue; const pr = (e.offsetParent && cs(e).position === 'static' ? e.offsetParent : e).getBoundingClientRect(); const n = (v) => parseFloat(v) || 0; r = new DOMRect(pr.x + n(s.left), pr.y + n(s.top), n(s.width), n(s.height)); }
        out.push({ e, p, s, blur, bg: s.backgroundColor, img: s.backgroundImage, r, words: words(e) });
      }
    }
    return out.filter((b) => b.r.width > 0.5 && b.r.height > 0.5);
  };
  const dialogs = () => all('[role="dialog"], dialog[open]').filter((e) => e.getClientRects().length);
  const heading = (d) => all('h1,h2,h3,[role="heading"]', d).find((h) => /^Needs you\b/.test(words(h))) || null;
  const panel = () => dialogs().filter(shown).find((d) => heading(d) && /^Needs you\b/.test(name(d))) || null;
  const bars = () => all('button,[role="button"]').filter((e) => shown(e) && !e.closest('[role="dialog"],nav,summary') && /^(Close )?Needs you\b/.test(name(e)));
  const finger = (d) => { const t = document.elementFromPoint(150, 420) || document.body; for (const k of ['touchstart', 'touchmove', 'touchend']) t.dispatchEvent(new Event(k, { bubbles: true })); t.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: d })); }; // so the desk knows the owner moved the page
  const wheel = (d) => document.body.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: d })); // and goes on knowing it, step by step, as a real one goes on telling it
  const X = window.__x = { finger, wheel, all, box, words, cs, shown, name, boxes, dialogs, heading, panel, bars, clear };
  const news = (e) => all('*', e).concat(e.nextElementSibling ? [e.nextElementSibling] : [], e.previousElementSibling ? [e.previousElementSibling] : []).filter((x) => shown(x) && x.getClientRects().length && /^\d+ new$/.test(words(x))).map(words)[0] || null;
  X.face = (e) => { let best = null; for (const b of boxes(e)) { if (/\bnew\b/.test(b.words) && !b.e.contains(e) && !b.e.querySelector('svg')) continue; const a = b.r.width * b.r.height; if (!best || a > best.a + 0.01) best = { a, ...b }; } return best; };
  X.bar = () => {
    const l = bars(); const e = l[0]; if (!e) return { there: false, many: 0 }; const f = X.face(e); const r = f ? box(f.r) : null; const cw = document.documentElement.clientWidth;
    const inside = boxes(e).filter((b) => /^\d+\+?$/.test(b.words) && b.e !== e).sort((a, b) => a.r.width * a.r.height - b.r.width * b.r.height)[0]; const digits = (() => { const t = all('*', e).filter((x) => shown(x) && !x.children.length && /^\d+\+?$/.test(words(x)))[0]; return t ? words(t) : null; })();
    return { there: true, many: l.length, name: name(e), expanded: e.getAttribute('aria-expanded'), face: r, right: r ? cw - r.r : null, touch: box(e.getBoundingClientRect()), count: digits, disc: inside ? inside.bg : null, svg: all('svg', e).some(shown), glass: boxes(e).some((b) => b.blur !== 'none'), news: news(e),
      full: !!r && Math.abs(r.w - 28) <= 1 && Math.abs(r.h - 104) <= 1, back: !!r && Math.abs(r.w - 5) <= 1 && Math.abs(r.h - 64) <= 1, bg: f ? f.bg : null };
  };
  // Home's line, "6 things need you, in 2 projects.": the one thing in home's page that reads so and can be tapped.
  X.line = () => all('main a,main button').find((e) => shown(e) && !e.closest('[role="dialog"],nav') && /^\d+\+? things? needs? you\b/.test(words(e))) || null;
  X.said = () => all('[aria-live]:not([aria-live="off"]),[role="status"],[role="alert"]').map((e) => (e.textContent || '').replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim()).filter(Boolean);
  X.panelNow = () => { const d = panel(); if (!d) return { open: false, dialog: dialogs().length > 0 }; const r = d.getBoundingClientRect(); const cards = all('[data-wait]', d).filter((c) => c.getClientRects().length); return { open: r.right <= innerWidth + 0.5 && r.left < innerWidth, dialog: true, box: box(r), heading: words(heading(d)), text: words(d), waits: cards.map((c) => ({ id: c.dataset.wait, text: words(c), box: box(c.getBoundingClientRect()) })) }; };
  // A finger's touch area: how far from a control's middle a tap still reaches it.
  X.reach = (e) => { const r = e.getBoundingClientRect(); const x = r.x + r.width / 2; const y = r.y + r.height / 2; const hit = (a, b) => { const t = document.elementFromPoint(a, b); return !!t && (t === e || e.contains(t)); }; if (!hit(x, y)) return { w: 0, h: 0 }; const go = (dx, dy) => { let k = 0; while (k < 400 && hit(x + dx * (k + 0.5), y + dy * (k + 0.5))) k += 0.5; return k; }; const l = go(-1, 0); const rr = go(1, 0); const t = go(0, -1); const b = go(0, 1); return { x: x - l, y: y - t, w: l + rr, h: t + b, r: x + rr, b: y + b }; };
  X.reachBar = () => { const e = bars()[0]; return e ? X.reach(e) : null; };
  // Every frame: where the bar and the panel stand, and what is said.
  X.rec = null; X.record = () => { X.rec = []; const step = () => { if (!X.rec) return; const b = X.bar(); const d = panel(); X.rec.push({ t: window.__s027.now(), real: window.__s027.real(), there: b.there, full: b.full, back: b.back, face: b.face, news: b.news, said: X.said().join(' | '), panel: d ? d.getBoundingClientRect().x : null, dialog: dialogs().length > 0, y: scrollY }); requestAnimationFrame(step); }; requestAnimationFrame(step); }; X.stop = () => { const r = X.rec; X.rec = null; return r; };
  // The desk's place, for "exactly where it was": the scroll, the open folds, and where the first things stand.
  X.stand = () => ({ hash: location.hash, y: scrollY, pointer: all('.tl-centre').filter(shown).map((e) => Math.round(e.getBoundingClientRect().y)), folds: all('main details').filter((d) => d.open).map((d) => d.dataset.fold || d.dataset.k || d.className), rows: all('main [data-event], main h1, main .tl-lv').filter((e) => e.getClientRects().length).slice(0, 60).map((e) => Math.round(e.getBoundingClientRect().y * 100) / 100) });
};

const warm = new Map(); // one device's kept lists, for a page that need not read them again
// A phone on the desk `w`, loaded fast and then set to its own pace. `kept` false: a new device that holds nothing.
export async function phone(w, { size = { width: 390, height: 844 }, kept = true, touch = true } = {}) {
  const key = `${w.key}|${size.width}x${size.height}`; if (kept && warm.has(key)) return warm.get(key);
  const real0 = Date.now(); const context = await (await browser()).newContext({ viewport: size, deviceScaleFactor: 2, isMobile: touch, hasTouch: true, locale: 'en-US', timezoneId: 'America/Chicago', serviceWorkers: 'block' });
  await context.addInitScript(clock, { start: w.now(), speed: w.speed, real0 }); await context.addInitScript(lookScript, steps.counts); await context.addInitScript(reader); if (standin) await context.addInitScript(standin); if (process.env.S040_DESK) await (await import('../S-040/s040-standin.mjs')).over(context, process.env.S040_DESK); // S-040's proof
  const ph = { context, errors: [], async open(hash = '#/t/', { dark = false, media = {}, transparency = null, speed = 1, wait = true, css = null, events = null, noblur = false } = {}) {
    const page = await context.newPage(); page.on('pageerror', (e) => ph.errors.push(e.message)); await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light', ...media });
    if (transparency) { const c = await context.newCDPSession(page); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-transparency', value: transparency }] }); }
    if (noblur) { // a browser that does not know the property: no rule of it holds, and @supports says so
      await page.route(/\.css(\?|$)/, async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace(/(-webkit-)?backdrop-filter/g, 'no-such-filter') }); });
      await page.addInitScript(() => { const f = CSSStyleSheet.prototype.replaceSync; CSSStyleSheet.prototype.replaceSync = function (x) { return f.call(this, x.replace(/(-webkit-)?backdrop-filter/g, 'no-such-filter')); }; });
    }
    if (events) await page.addInitScript((e) => { window.__s028events = e; }, events); // for the stand-in alone
    if (css) await page.addInitScript((x) => addEventListener('DOMContentLoaded', () => { const s = new CSSStyleSheet(); s.replaceSync(x); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }), css);
    await page.goto(`${w.desk.url}/${hash}`, { waitUntil: 'commit' }); const s = more(screen(page, { speed: w.speed }), w); if (wait) { await s.loaded(); if (speed !== w.speed) await s.pace(speed); } return s;
  }, close: () => context.close() };
  w.phones.push(ph); if (kept) warm.set(key, ph); return ph;
}
export async function world(t, o = {}) {
  const w = await world27(t, { speed: FAST, ...o }); w.key = Math.random().toString(36).slice(2); w.phones = []; t.after(async () => { for (const p of w.phones) await p.close().catch(() => {}); }); w.all = o.quiet ? 0 : 10;
  return w;
}
// An open page, with what S-028's checks do on it.
function more(s, w) {
  const { page } = s;
  return Object.assign(s, {
    w,
    x: (f, a) => page.evaluate(f, a),
    pace: (n) => page.evaluate((x) => window.__s027.pace(x), n),
    // Every project read and the page still: the badge at its full count and nothing being checked.
    async loaded(ms = 45000) {
      const want = w.all; const end = Date.now() + ms; let o;
      for (;;) { o = await s.look().catch(() => null); if (o && o.text && (o.hash === '#/' || !/^#\/t/.test(o.hash) || (want ? (o.badge === String(want) || (want === "99+" && o.badge === "105")) : /nothing needs you/i.test(o.text) || o.project || !/#\/t\/?$/.test(o.hash))) && (o.project ? (o.ids.length > 0 || /portfolio$/.test(o.project)) && o.grey === false : !/Checking [\w-]+…/.test(o.text))) break; if (Date.now() > end) throw new Error(`the desk was not read in ${ms / 1000} s: ${o && o.hash}, badge ${o && o.badge}: ${o && String(o.text).slice(0, 400)}`); await page.waitForTimeout(60); }
      await s.settled(4000); return o;
    },
    bar: () => page.evaluate(() => window.__x.bar()),
    panel: () => page.evaluate(() => window.__x.panelNow()),
    async see(what, f, ms = 4000) { const end = Date.now() + ms; let o; for (;;) { o = { bar: await s.bar(), panel: await s.panel() }; if (f(o)) return o; if (Date.now() > end) throw new Error(`never saw ${what}: the bar ${short(o.bar)}; the panel ${o.panel.open ? `open, "${o.panel.heading}", ${o.panel.waits.length} cards` : 'not open'}; at ${await page.evaluate(() => location.hash)}`); await page.waitForTimeout(25); } },
    // The bar, full and still; on home, home still, and no bar on it (S-040 AC1).
    home: () => page.evaluate((h) => new RegExp(h).test(location.hash), HOME.source),
    async full(ms = 4000) { if (await s.home()) { await s.see('home with no bar on it', (o) => !o.bar.there, ms); await still(s); return s.bar(); } await s.see('the bar at its full 28 by 104 px', (o) => o.bar.there && o.bar.full, ms); await still(s); return s.bar(); },
    // Nothing of the page moving any more: every project read, the scroll at rest, and the bar full.
    async rested(ms = 12000) { const end = Date.now() + ms; let k = ''; let since = Date.now(); for (;;) { const n = JSON.stringify([await s.stand(), (await s.home()) ? !(await s.bar()).there : (await s.bar()).full, /Checking [\w-]+…/.test(await s.text())]); if (n !== k || !/true,false\]$/.test(n)) { k = n; since = Date.now(); } else if (Date.now() - since > 800) return; if (Date.now() > end) return; await page.waitForTimeout(80); } },
    async tapBar() { const r = await page.evaluate(() => { const e = window.__x.bars()[0]; return e ? window.__x.box(e.getBoundingClientRect()) : null; }); if (!r) throw new Error('there is no bar to tap: no button named as the badge is ("Needs you, 10 waiting") outside the tab bar (AC2, AC5)'); await page.touchscreen.tap(r.x + r.w / 2, r.y + r.h / 2); },
    // Home's line tapped, once it is there: by its words, with its number.
    async line(ms = 8000) { const end = Date.now() + ms; for (;;) { const o = await page.evaluate(() => { const e = window.__x.line(); return e ? { text: window.__x.words(e), box: window.__x.box(e.getBoundingClientRect()) } : null; }); if (o) return o; if (Date.now() > end) throw new Error('home has no line that says what needs the owner, to tap'); await page.waitForTimeout(40); } },
    async tapLine() { await s.line(); await page.evaluate(() => { const r = window.__x.line().getBoundingClientRect(); if (r.y < 90 || r.bottom > innerHeight - 110) scrollTo({ top: 0, behavior: 'instant' }); }); let k = ''; let n = 0; let r; for (const end = Date.now() + 8000; Date.now() < end && n < 4;) { r = (await s.line()).box; const v = JSON.stringify(r); n = v === k ? n + 1 : 0; k = v; await page.waitForTimeout(80); } /* home still filling moves it */ await page.touchscreen.tap(r.x + r.w / 2, r.y + r.h / 2); },
    async tapClose() { const c = await page.evaluate(() => { const p = window.__x.panel(); const b = p && [...p.querySelectorAll('button')].find((e) => /close/i.test(window.__x.name(e))); return b ? window.__x.box(b.getBoundingClientRect()) : null; }); if (!c) throw new Error('there is no close button in the panel'); await page.touchscreen.tap(c.x + c.w / 2, c.y + c.h / 2); },
    // The panel, opened as the owner does there: on home by home's line, elsewhere by the bar.
    async openPanel() { await ((await s.home()) ? s.tapLine() : s.tapBar()); await s.see('the panel open', (o) => o.panel.open, 5000); await still(s); return s.panel(); },
    async shut(ms = 5000) { await s.see('the panel closed', (o) => !o.panel.open && !o.panel.dialog, ms); await still(s); },
    // The page scrolled by the page's own scroll, a step at a time, as a finger's drag moves it.
    async drag(dy, step = 6) { await page.evaluate(([d, k]) => new Promise((done) => { window.__x.finger(d); let left = Math.abs(d); const one = () => { const n = Math.min(k, left); window.__x.wheel(Math.sign(d) * n); window.scrollBy(0, Math.sign(d) * n); left -= n; if (left > 0) requestAnimationFrame(one); else requestAnimationFrame(() => requestAnimationFrame(done)); }; requestAnimationFrame(one); }), [dy, step]); },
    // Scrolling that goes on, for a look while it does; `stop()` ends it. The page's own clock runs at a fifth meanwhile, so
    // a slow machine's pause between two steps is not taken for the 0.6 s of rest; `real` leaves it be.
    async keepScrolling(per = 4, real = false) { await page.evaluate(([n, r]) => { if (!r) window.__s027.pace(0.2); window.__go = true; window.__x.finger(n); const f = () => { if (!window.__go) return; window.__x.wheel(n); window.scrollBy(0, n); requestAnimationFrame(f); }; requestAnimationFrame(f); }, [per, real]); return () => page.evaluate((r) => { window.__go = false; if (!r) window.__s027.pace(1); }, real); },
    // A flick: one touch, then the page gliding down by itself for `ms` of the desk's time, telling the page of nothing but its
    // scrolling. On a clock five times slower, as `keepScrolling`. It gives when the first and the last step were made, on the
    // desk's clock, and how far they went; the clock stays slow.
    glide: (ms, per = 2) => page.evaluate(([m, n]) => new Promise((done) => { window.__s027.pace(0.2); const e = document.elementFromPoint(150, 420) || document.body; for (const k of ['touchstart', 'touchmove', 'touchend']) e.dispatchEvent(new Event(k, { bubbles: true })); const y0 = scrollY; const t0 = window.__s027.now(); let last = t0; const f = () => { const t = window.__s027.now(); if (t - t0 >= m) { done({ from: t0, to: last, by: scrollY - y0 }); return; } const was = scrollY; window.scrollBy(0, n); if (scrollY !== was) last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }), [ms, per]),
    record: () => page.evaluate(() => window.__x.record()), stopped: () => page.evaluate(() => window.__x.stop()),
    // The page put somewhere at once, as the owner's own scroll.
    async to(y) { await page.evaluate((v) => { window.__x.finger(v - scrollY); scrollTo({ top: v, behavior: 'instant' }); return new Promise((k) => { requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(k))); }); }, y); await page.waitForTimeout(60); },
    async pixels(clip, opts = {}) { return png(await page.screenshot({ ...(clip ? { clip } : {}), scale: 'device', ...opts })); },
    // Every folded part of a project's list open, as the owner opens them.
    async unfold() { for (let i = 0; i < 6; i += 1) { const n = await page.evaluate(() => { const l = [...document.querySelectorAll('[data-k="tl-list"] details:not([open])')]; l.forEach((d) => { d.open = true; }); return l.length; }); await page.waitForTimeout(150); if (!n) return; } },
    stand: () => page.evaluate(() => window.__x.stand()),
    // A new question of a small project, which waits on the owner once the desk has read it.
    ask(name, words = 'A new sample question: go on?') { return w.commit(ML, { [`questions/${name}.md`]: question(words) }, `Ask ${name}`); },
  });
}
// A question answered on main: its file moves to decisions/questions/ with the owner's ruling.
export const answered = (w, r, name) => w.commit(r, { [`questions/${name}.md`]: null, [`decisions/questions/${name}.md`]: answer(`Sample answer to ${name}`, 'Yes') }, `Record the answer to ${name}`);
// A question asked on a branch and brought to main by a merged pull request: `tip` asked it, `merge` holds it on the list.
export function askedByMerge(w, r, name, number) {
  const x = w.samples[r]; const main = headOf(x); const at = w.now() - 240000; const file = `questions/${name}.md`; const branch = `ask/${name}`; const title = `Bring ${name}`; const message = `Merge pull request #${number}\n\n${title}`;
  const [tip] = append(x.dir, [{ branch, from: main, at, who: 'chief-of-staff', message: `Ask ${name}`, files: { [file]: question(`Sample question, brought by a merge: ${name}?`) } }]); const as = (k) => ({ [`GIT_${k}_NAME`]: OWNER, [`GIT_${k}_EMAIL`]: `${OWNER}@agents.invalid`, [`GIT_${k}_DATE`]: `${Math.floor((at + 60000) / 1000)} +0000` });
  const merge = execFileSync('git', ['-C', x.dir, 'commit-tree', `${tip}^{tree}`, '-p', main, '-p', tip, '-m', message], { encoding: 'utf8', env: { ...process.env, ...as('AUTHOR'), ...as('COMMITTER') } }).trim(); for (const ref of ['refs/heads/main', 'refs/remotes/origin/main']) git(x.dir, ['update-ref', ref, merge]);
  w.gh.mergePull(r, { number, title, branch, sha: tip, merge, message, at, file }); w.moved(r); return { tip, merge };
}
export const short = (b) => (b.there ? `${b.name}, ${b.face ? `${Math.round(b.face.w)} by ${Math.round(b.face.h)}` : 'nothing drawn'}${b.news ? `, "${b.news}"` : ''}` : 'is not there');
export async function still(s) { // two equal looks at the bar and the panel, a frame or more apart
  let k = ''; for (let i = 0; i < 60; i += 1) { const n = JSON.stringify(await s.page.evaluate(() => { const p = window.__x.panel(); const b = window.__x.bar(); return [b.face, p && p.getBoundingClientRect().x]; })); if (n === k) return; k = n; await s.page.waitForTimeout(50); }
}

// ---------- pixels ----------
export function png(buf) {
  let i = 8; let w; let h; let ch; const id = []; while (i < buf.length) { const n = buf.readUInt32BE(i); const t = buf.toString('latin1', i + 4, i + 8); const d = buf.subarray(i + 8, i + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = d[9] === 6 ? 4 : 3; } if (t === 'IDAT') id.push(d); i += 12 + n; }
  const raw = zlib.inflateSync(Buffer.concat(id)); const row = w * ch; const px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y += 1) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x += 1) { const v = raw[y * (row + 1) + 1 + x]; const a = x >= ch ? px[y * row + x - ch] : 0; const b = y ? px[(y - 1) * row + x] : 0; const c = x >= ch && y ? px[(y - 1) * row + x - ch] : 0; let p = 0; if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1; else if (f === 4) { const q = a + b - c; const pa = Math.abs(q - a); const pb = Math.abs(q - b); const pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } px[y * row + x] = (v + p) & 255; } }
  return { w, h, buf, at: (x, y) => { const k = (Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))) * ch; return [px[k], px[k + 1], px[k + 2]]; }, px, ch };
}
export const hex = (s) => { let x = s.trim().replace('#', ''); if (x.length <= 4) x = [...x].map((c) => c + c).join(''); return [0, 2, 4].map((k) => parseInt(x.slice(k, k + 2), 16)).concat(x.length === 8 ? parseInt(x.slice(6), 16) / 255 : 1); };
export const rgb = (s) => { const m = String(s).match(/[\d.]+/g).map(Number); if (/^color\(/.test(s)) return [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1]; return [m[0], m[1], m[2], m[3] ?? 1]; };
export const over = (top, under) => [0, 1, 2].map((k) => top[k] * (top[3] ?? 1) + under[k] * (1 - (top[3] ?? 1)));
export const far = (a, b) => Math.max(...[0, 1, 2].map((k) => Math.abs(a[k] - b[k])));
const lum = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const show = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
// The library's own colour, light or dark.
export const token = (n, dark) => { const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/library/tokens.json'), 'utf8')).color.tokens.find((x) => x.name === n); return hex(t.value[dark ? 'dark' : 'light']); };
