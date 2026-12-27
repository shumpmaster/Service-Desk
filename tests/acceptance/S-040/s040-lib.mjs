// S-040's checks' one way in: S-028's phone and desk, and every picture of the page looked at for a bar, or for anything
// else that floats where it stood. Check author, from specs/S-040.md (frozen 2026-12-27). Not a test file.
import { world, phone, still, sleep, SD, ML, P, E, repo, answered } from '../S-028/s028-lib.mjs';
export { world, phone, still, sleep, SD, ML, P, E, repo, answered };

// In the page, at every frame: the screen drawn, the bar, what floats in the bar's own place, and what is said.
const eye = () => {
  const X = window.__x; const seen = [];
  const place = () => { const h = 120; const b = Math.max(112, innerHeight * 0.38); return { x: innerWidth - 44, y: innerHeight - b - h, r: innerWidth, b: innerHeight - b }; }; // S-028 AC2: 44 by 120
  const through = (e) => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (getComputedStyle(x).opacity !== '1') return true; return false; };
  const floats = () => { const p = place(); return X.all('body *').filter((e) => getComputedStyle(e).position === 'fixed' && !e.closest('[role="dialog"]') && X.shown(e)).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.width < innerWidth * 0.8 && r.x < p.r && r.right > p.x && r.y < p.b && r.bottom > p.y; }).map((e) => `${e.tagName.toLowerCase()} "${X.name(e).slice(0, 40)}"`); };
  const look = () => {
    const page = X.all('section[data-screen], [data-screen]').find((e) => !e.closest('.tl-leaving') && X.shown(e)); const screen = page ? page.dataset.screen : null; const list = X.bars(); const b = X.bar(); const e = list[0];
    const line = X.line(); const f = document.activeElement;
    return { t: window.__s027.now(), real: window.__s027.real(), screen, bar: b.there, full: b.full, news: b.news || null, at: b.face ? [Math.round(b.face.x), Math.round(b.face.y)].join() : null, fades: !!e && through(e), floats: screen === 'home' ? floats() : [], said: X.said().join(' | '), panel: !!X.panel(), y: scrollY, line: line ? X.words(line) : null, focus: f === line && line ? 'home\'s line' : f && f.closest('.tl-tabbar') && /^Needs you/.test(X.name(f)) ? 'the Needs you tab' : f ? `${f.tagName} "${X.name(f).slice(0, 40)}"` : 'nothing' };
  };
  X.look = look; X.watch = () => { seen.length = 0; X.watching = true; const f = () => { if (!X.watching) return; seen.push(look()); requestAnimationFrame(f); }; requestAnimationFrame(f); }; X.watched = () => { X.watching = false; return seen.splice(0); };
};
export async function open(ph, hash = '#/t/', { size = null, ...o } = {}) {
  const s = await ph.open(hash, o); if (size) { await s.page.setViewportSize(size); await s.page.waitForTimeout(200); } await s.x(eye);
  return Object.assign(s, {
    eye: () => s.x(eye), now: () => s.x(() => window.__x.look()), watch: () => s.x(() => window.__x.watch()), watched: () => s.x(() => window.__x.watched()),
    // The words a screen reader is given for something new, and how often they came.
    async heard(re, ms) { const end = Date.now() + ms; for (;;) { const o2 = await s.now(); if (re.test(o2.said)) return o2; if (Date.now() > end) throw new Error(`a screen reader never heard ${re}; the last words were "${o2.said}", home's line "${o2.line}"`); await s.page.waitForTimeout(30); } },
    async wait(what, f, ms = 5000) { const end = Date.now() + ms; for (;;) { const o2 = await s.now(); if (f(o2)) return o2; if (Date.now() > end) throw new Error(`never saw ${what}: ${JSON.stringify(o2)}`); await s.page.waitForTimeout(30); } },
    // A step filed while the desk is hidden, read there, and the desk shown again at a phone's own pace.
    async filedWhileHidden(name) { await s.pace(20); await s.hide(true); await s.ask(name); await sleep(4500); await s.pace(1); },
    async toProject(r) { const a = s.page.locator(`main a[href^="#/t/p/"][href$="${r}"]:visible`).first(); await a.tap(); },
    async tab(name) { const c = await s.x((n) => { const e = window.__x.all('.tl-tabbar a').find((x) => x.getAttribute('href') === (n === 'Home' ? '#/t/' : '#/t/needs')); return e ? window.__x.box(e.getBoundingClientRect()) : null; }, name); if (!c) throw new Error(`no tab named ${name}`); await s.page.touchscreen.tap(c.x + c.w / 2, c.y + c.h / 2); },
  });
}
export const times = (f, re) => f.filter((x, i) => re.test(x.said) && !(i && re.test(f[i - 1].said))).length;
// Home's pictures: no bar in any, whole or drawn back, and nothing else floating in its place.
export const homeErrs = (f, when) => {
  const h = f.filter((x) => x.screen === 'home'); if (!h.length) return [`${when}: home was in no picture`]; const e = []; const b = h.filter((x) => x.bar); if (b.length) e.push(`${when}: the bar stands on home in ${b.length} of ${h.length} pictures`);
  const o = h.filter((x) => x.floats.length); if (o.length) e.push(`${when}: ${[...new Set(o.flatMap((x) => x.floats))].join(', ')} floats where the bar stood, in ${o.length} of ${h.length} pictures`); return e;
};
// Another screen's pictures, from the first: the bar full, in one place, not see-through.
export const barErrs = (f, when, is = (x) => x.screen && x.screen !== 'home' && x.screen !== 'needs') => {
  const h = f.filter(is); if (!h.length) return [`${when}: that screen was in no picture`]; const e = []; const n = h.filter((x) => !x.bar).length; if (n) e.push(`${when}: no bar in ${n} of ${h.length} pictures${h[0].bar ? '' : ', the first among them'}`);
  if (h.some((x) => x.bar && x.fades)) e.push(`${when}: the bar fades in`); const at = new Set(h.filter((x) => x.bar).map((x) => x.at)); if (at.size > 1) e.push(`${when}: the bar moves: ${[...at].join('; ')}`); return e;
};
