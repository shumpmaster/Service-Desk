// S-037's phone: the long sample's Service-Desk on GitHub's stand-in, its cut set on the release, the real desk, a line
// that can stop a list right after its head, and a phone lent an opener that opens a packed file piece by piece. Check
// author, from specs/S-037.md (frozen 2026-12-26), before any work exists. Not a test file.
import { after } from 'node:test';
import zlib from 'node:zlib';
import { startDesk } from '../S-027/s027-desk.mjs';
import { phone, closeBrowser } from '../S-027/s027-phone.mjs';
import { commitTo, stopRecord } from '../S-027/s027-projects.mjs';
import { paged } from '../S-027/s027-pulls.mjs';
import { startLine } from '../S-032/s032-line.mjs';
import { bytesToHead } from '../S-032/s032-file.mjs';
import { keep, SD, OWNER, NOW } from './s037-lib.mjs';
import { make, putCut, fileOf, cutLimit } from './s037-set.mjs';
import { lend } from './s037-opener.mjs';

export * from './s037-lib.mjs'; export { listLines, stopRead } from '../S-027/s027-world.mjs';
after(closeBrowser); export const PAGE = `#/t/p/${SD}`; export const sleep = (ms) => new Promise((k) => setTimeout(k, ms));
// How many bytes of a packed file must have come before its first line can be read.
export const headOf = (b) => { if (b[0] === 0x1f && b[1] === 0x8b) return bytesToHead(b); const got = (n) => { try { return zlib.brotliDecompressSync(b.subarray(0, n), { finishFlush: zlib.constants.BROTLI_OPERATION_FLUSH }).includes(10); } catch { return false; } }; if (!got(b.length)) return Infinity; let lo = 0; let hi = b.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (got(m)) hi = m; else lo = m; } return hi; };
// world(t, { sample, speed, opens, late, whole, how, put, before }): `sample` is keep()'s; `opens: false`, a phone with no
// opener for packed files; `late`, `whole`, the opener's own (s037-opener.mjs); `how`, the line's (s032-line.mjs);
// `before(w)`, once the samples stand; `set: false`, no set yet.
export async function world(t, o = {}) {
  const speed = o.speed || 4; const real0 = Date.now(); const now = () => NOW + (Date.now() - real0) * speed; const k = keep({ now, ...(o.sample || {}) }); const gh = paged(k.gh); const desk = await startDesk({ fetch: gh.fetch, now });
  const line = await startLine(desk.url, { now, speed, headEnd: headOf }); if (o.how) line.how = o.how; const phones = []; t.after(async () => { for (const p of phones) await p.close().catch(() => {}); await line.close(); await desk.close(); });
  const w = { ...k, gh, desk, line, now, speed, phones,
    async phone(x = {}) { const p = await phone({ url: line.url, start: now(), speed }); phones.push(p); await p.context.addInitScript(lookAt); if (o.opens !== false) await lend(p.context, { late: x.late ?? o.late, whole: x.whole ?? o.whole }); return p; },
    // Makes a set at main's head and puts it on the release. `damage(s)`: what to put otherwise (s037-set.mjs, putCut).
    async put({ at, damage = null, cut = true } = {}) { const x = { pulls: k.pulls, ...(at ? { at } : {}) }; const s = await make(k.sample, cut ? { ...x, limit: await cutLimit(k.sample, { pulls: k.pulls }) } : x); if (s.code !== 0) throw new Error(`the setting: the maker made no set: ${s.said.slice(-500)}`); putCut(gh, SD, s, damage ? damage(s) : {}); return s; },
    hold: (part, s = w.set) => gh.hold(fileOf(gh, SD, s.commit, part)),
    push(files, message = 'A later sample step', at = now() - 60000) { const sha = commitTo(k.sample, files, at, message); gh.move(SD); return sha; },
    asks: (part) => line.asks.filter((a) => a.part === part && a.project === `${OWNER}/${SD}`),
  };
  if (o.before) await o.before(w); gh.move(SD); if (o.set !== false) w.set = await w.put(o.put || {}); w.device = await w.phone(); return w;
}
// In the page: how each row is drawn, so that a check can tell a greyed row from one that has lost its grey, whatever
// marks it. `__s037()` gives for each row its look: the colours of its words, its icon, its tags and its ground, and what
// every element above and in it takes away (opacity, filter). A step's number, which stays grey, is left out by its text.
export const lookAt = () => {
  const vis = (e) => e.getClientRects().length > 0; const clear = (c) => /rgba\(0, 0, 0, 0\)|transparent/.test(c);
  window.__s037 = () => {
    const l = document.querySelector('[data-k="tl-list"]'); if (!l) return []; const fades = (e, top) => { const f = []; for (let x = e; x && x !== top && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x); if (c.opacity !== '1') f.push(`o${Number(c.opacity).toFixed(2)}`); if (c.filter !== 'none') f.push(c.filter); } return f.join(' '); };
    return [...l.querySelectorAll('[data-event]')].filter(vis).map((r) => {
      const says = new Set(); const above = fades(r.parentElement, null); for (const e of [r, ...r.querySelectorAll('*')]) { if (e.closest('[data-event]') !== r || !vis(e) || /^#?\d[\d.]*$/.test(e.textContent.trim())) continue; const c = getComputedStyle(e); const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()); const at = `${e.tagName}.${[...e.classList].filter((x) => x === 'tl-ki' || x === 'ki').join('.')}`; if (own || e.tagName === 'svg') says.add(`${at} ${fades(e, r.parentElement)} ${c.color}`); if (!clear(c.backgroundColor)) says.add(`${at} on ${c.backgroundColor}`); }
      return { id: r.dataset.event, y: r.getBoundingClientRect().top + scrollY, look: `${above} | ${[...says].sort().join(' ; ')}`, text: r.textContent.replace(/\s+/g, ' ').trim().slice(0, 90) };
    });
  };
};
export const rows = (s) => s.page.evaluate(() => window.__s037());
export const flat = async (s) => (await s.text()).replace(/\s+/g, ' ');
export { stopRecord };
export const FIRST = /Newest steps checked, back to (\d{1,2} [A-Z][a-z]+)\. Those in grey are still being checked\./; export const OLDER = 'Older steps are still being checked'; export const WHOLE = /Read just now/;
const asks = (w) => w.line.asks.map((a) => `${a.part}${a.query.packed ? ', packed' : ''}: ${a.status || 'no answer yet'}`).join('; ') || 'nothing asked for';
// The page once the newest steps are confirmed and the old records aren't in: by AC4's own words.
export const newest = async (w, s, ms = 9000) => { try { return await s.until('"Newest steps checked, back to …" while the old records are still coming', (o) => FIRST.test(o.text.replace(/\s+/g, ' ')), ms); } catch (e) { throw new Error(`${e.message}\n    asked for: ${asks(w)}`); } };
export const settle = (s) => s.page.waitForTimeout(900); // what fades has faded
// Brings every earlier step up.
export async function all(s) { for (let i = 0; i < 40; i += 1) { const n = await s.page.evaluate(() => { const e = document.querySelector('[data-k="tl-earlier"]'); if (e && e.getClientRects().length && !e.disabled) { e.click(); return 1; } return 0; }); await s.page.waitForTimeout(90); if (!n) return; } }
export const finished = async (w, s, ms = 15000) => { await s.listed(ms); await s.until('the whole list checked: none of the words of a part of it', (o) => !FIRST.test(o.text.replace(/\s+/g, ' ')) && !o.text.includes(OLDER), ms); await settle(s); return rows(s); };
// Samples how every row is drawn, every quarter of a second of the page's clock, from now on; `drawn(s)` gives them.
export const watch = (s) => s.page.evaluate(() => { window.__drawn = []; let last = 0; const f = () => { const t = Date.now(); const r = performance.now(); if (r - last > 240) { last = r; window.__drawn.push({ t, text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500), rows: window.__s037().map((x) => [x.id, x.look, Math.round(x.y - scrollY)]) }); } requestAnimationFrame(f); }; f(); });
// Puts a row at the pointer, as a finger's drag would, and gives its id.
export async function atRow(s, find) { for (let i = 0; i < 12; i += 1) { const l = await s.look(); const r = (await rows(s)).find(find); if (!r) throw new Error('the setting: no such row'); if (l.at.some((x) => x.id === r.id)) { await s.settled(); return r.id; } await s.scrollBy(r.y + 12 - l.scroll - l.pointerY); } throw new Error('the setting: the row can\'t be brought to the pointer'); }
// Whether the bell's sheet offers Mark as seen, a button that can be tapped.
export async function marks(s) { await s.page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find((x) => x.getClientRects().length && /^(Bell\b|Since you last looked)/i.test(x.getAttribute('aria-label') || x.textContent)); if (!b) throw new Error('the setting: no bell'); b.click(); }); await s.until('the bell\'s sheet', (o) => /SINCE YOU LAST LOOKED/i.test(o.text)); await s.page.waitForTimeout(400); const is = await s.page.evaluate(() => [...document.querySelectorAll('button')].some((b) => /^Mark as seen$/.test(b.textContent.trim()) && b.getClientRects().length && !b.disabled && b.getAttribute('aria-disabled') !== 'true')); await s.go(PAGE); await s.page.waitForTimeout(400); return is; }
export const drawn = (s) => s.page.evaluate(() => window.__drawn);
// Taps a row's title, then its card's record: the sheet that holds the record's text.
export async function record(s, id) { await s.page.evaluate((x) => { const r = [...document.querySelectorAll('[data-event]')].find((e) => e.dataset.event === x); r.scrollIntoView({ block: 'center' }); r.querySelector('a').click(); }, id); const card = await s.until('the step\'s card', (o) => !!o.dialog); await s.page.evaluate(() => { const l = [...document.querySelectorAll('[role="dialog"] a')].find((x) => /\/r\//.test(x.getAttribute('href') || '')); if (!l) throw new Error('the setting: the card names no record'); l.click(); }); await s.page.waitForTimeout(500); return card.dialog; }
