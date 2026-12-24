// How each word and mark of the map's glass is measured (S-031 AC4, "s031-glass-*"): on the picture, against the 1 px next
// to its own edge. A kind of mark is painted in another colour and photographed again; the points that change are its ink,
// and the two picture points beside them are what it is seen against. So a casing, a disc, a veil or bare glass is judged
// by what is there, wherever the Builder draws it. Check author, from specs/S-031.md. Not a test file.
import assert from 'node:assert/strict';
import { GLASS } from '../S-028/s028-values.mjs';
import { contrast, far, token, EV, STOP, merge, hex, rgb } from './s031-lib.mjs';
import { over, png } from '../S-028/s028-lib.mjs';
void GLASS;

// The kinds, found on the page: for each, its elements, the properties that paint them, and the colour each is read in.
const FIND = () => {
  if (window.__k31) return; const B = window.__b; const X = window.__x; const num = (c) => (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); const hue = (c) => { const m = num(c); return Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)); }; const blue = (c) => { const m = num(c); return m[2] > m[0] + 40 && hue(c) > 40; }; const some = (c) => c && c !== 'none' && !/, 0\)$/.test(c);
  const S = (e) => getComputedStyle(e); const vis = (e) => B.there(e) && S(e).visibility === 'visible' && B.faint(e) > 0.9; const svg = () => B.map(); const within = (sel) => (svg() ? [...svg().querySelectorAll(sel)].filter(vis) : []); const loose = (sel) => within(sel).filter((e) => !e.closest('[data-n]')); const wide = (e) => e.getBoundingClientRect().width;
  const marks = () => within('[data-n]').map((g) => { const cs = [...g.querySelectorAll('circle')].filter((c) => vis(c) && (some(S(c).fill) || some(S(c).stroke))).sort((a, b) => wide(a) - wide(b)); const icon = [...g.querySelectorAll('path,use,polygon,svg')].filter(vis); return { g, cs, c: cs[0], icon }; }).filter((m) => m.c);
  const blueMark = (m) => m.cs.some((c) => blue(S(c).fill)); const fill = (e) => ({ e, c: S(e).fill, props: ['fill'] }); const stroke = (e) => ({ e, c: S(e).stroke, props: ['stroke'] }); const both = (e, c) => ({ e, c, props: ['fill', 'stroke'] });
  const textsOf = (l) => l.map((x) => ({ e: x.e, c: S(x.e).color, props: ['color'], box: x.box, t: x.t })); const svgIcons = (root) => (root ? [...root.querySelectorAll('svg')].filter((v) => X.shown(v)).map((v) => { const c = S(v.querySelector('path,circle,line,rect,polygon') || v); return { e: v, c: some(c.stroke) ? c.stroke : some(c.fill) ? c.fill : S(v).color, props: ['fill', 'stroke'], deep: true }; }) : []);
  // "main" as a word of the page; as text in the drawing it is among the names already
  const main = () => { const e = B.main(); return e && !e.closest('svg') && vis(e) ? [{ e, c: S(e).color, props: ['color', '-webkit-text-fill-color'], box: X.box(e.getBoundingClientRect()), t: 'main' }] : []; };
  const plain = (c) => { const m = num(c).slice(0, 3); return m.every((v) => v > 250) || (m.every((v) => v < 34) && hue(c) < 6); }; /* the card's own colour: an edge or a ground, no mark */
  const K = window.__k31 = {
    lines: () => loose('path,line,polyline').filter((e) => some(S(e).stroke) && parseFloat(S(e).strokeWidth) > 1.2 && S(e).strokeDasharray === 'none').map(stroke),
    ahead: () => loose('path,line,polyline').filter((e) => some(S(e).stroke) && S(e).strokeDasharray !== 'none' && !blue(S(e).stroke)).map(stroke),
    edge: () => loose('rect,path,line').filter((e) => some(S(e).stroke) && S(e).strokeDasharray !== 'none' && blue(S(e).stroke)).map(stroke),
    win: () => loose('rect').filter((e) => some(S(e).stroke) && S(e).strokeDasharray === 'none').map(stroke), /* the window's own edge, which lines cross */
    dots: () => marks().filter((m) => !m.icon.length && hue(S(m.c).fill) <= 40).map((m) => fill(m.c)),
    ringed: () => marks().filter((m) => !m.icon.length && hue(S(m.c).fill) > 40 && !blueMark(m)).map((m) => both(m.c, some(S(m.c).stroke) ? S(m.c).stroke : S(m.c).fill)),
    now: () => marks().filter(blueMark).map((m) => { const r = m.cs.filter((c) => some(S(c).stroke)).pop() || m.cs[m.cs.length - 1]; return { e: m.g, c: some(S(r).stroke) ? S(r).stroke : S(r).fill, props: ['fill', 'stroke'], deep: true }; }),
    icons: () => marks().filter((m) => m.icon.length).flatMap((m) => m.icon.filter((e) => !e.parentElement.closest('use,svg:not([data-k])')).map((e) => { const c = S(e); return { e, c: some(c.fill) ? c.fill : c.stroke, props: some(c.fill) ? ['fill'] : ['stroke'], deep: true }; })),
    discs: () => marks().filter((m) => m.icon.length).flatMap((m) => m.cs.map((c) => both(c, S(c).fill))),
    arrow: () => loose('path,polygon').filter((e) => some(S(e).fill) && wide(e) > 3 && wide(e) < 30 && e.getBoundingClientRect().height < 30).map(fill),
    rings: () => loose('circle').filter((e) => some(S(e).stroke) && !plain(S(e).stroke)).map(stroke), points: () => loose('circle').filter((e) => some(S(e).fill) && !plain(S(e).fill) && (!some(S(e).stroke) || plain(S(e).stroke))).map(fill),
    names: () => main().concat(within('text').flatMap((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const l = []; for (let q = w.nextNode(); q; q = w.nextNode()) { if (!q.textContent.trim() || q.parentElement.closest('title')) continue; const r = document.createRange(); r.selectNodeContents(q); l.push({ e: q.parentElement, c: S(q.parentElement).fill, props: ['fill'], box: X.box(r.getBoundingClientRect()), t: q.textContent.trim(), dots: [...q.textContent].flatMap((ch, i) => { if (!/[…·]/.test(ch)) return []; const d = document.createRange(); d.setStart(q, i); d.setEnd(q, i + 1); return [X.box(d.getBoundingClientRect())]; }) }); } return l; })),
    nowgrey: () => marks().filter((m) => m.g.dataset.n === window.__now31).map((m) => { const r = m.cs.filter((c) => some(S(c).stroke)).pop() || m.cs[m.cs.length - 1]; return { e: m.g, c: some(S(r).stroke) ? S(r).stroke : S(r).fill, props: ['fill', 'stroke'], deep: true }; }),
    chip: () => { const c = B.chip(); return c ? textsOf(B.texts().filter((x) => c.contains(x.e))).concat(svgIcons(c)) : []; },
    foot: () => { const l = B.line(); const c = B.chip(); const h = B.handle(); const f = B.filter(); return l ? textsOf(B.texts().filter((x) => l.words.some((b) => b.x === x.box.x && b.y === x.box.y) && !(c && c.contains(x.e)) && !(h && h.contains(x.e)) && !(f && f.contains(x.e)))) : []; },
    footicons: () => { const l = B.line(); return l ? svgIcons(l.e) : []; }, filter: () => { const f = B.filter(); return f ? svgIcons(f).concat(textsOf(B.texts().filter((x) => f.contains(x.e)))) : []; },
    footdot: () => { const l = B.line(); if (!l) return []; return [...l.e.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return X.shown(e) && !e.closest('svg') && !e.textContent.trim() && r.width >= 5 && r.width <= 14 && Math.abs(r.width - r.height) < 1.5 && !X.clear(S(e).backgroundColor); }).map((e) => ({ e, c: parseFloat(S(e).borderTopWidth) >= 1 ? S(e).borderTopColor : S(e).backgroundColor, props: ['background-color', 'border-color'] })); },
    handle: () => { const h = B.handle(); if (!h) return []; const l = [h, ...h.querySelectorAll('*')].flatMap((e) => [null, '::before', '::after'].map((p) => ({ e, p, s: getComputedStyle(e, p) }))).filter((x) => (!x.p || !/^(none|normal)$/.test(x.s.content)) && !X.clear(x.s.backgroundColor) && (x.p ? parseFloat(x.s.height) : x.e.getBoundingClientRect().height) <= 8); return l.map((x) => ({ e: x.e, p: x.p, c: x.s.backgroundColor, props: ['background-color'] })).concat(svgIcons(h)); },
    folded: () => { const c = B.card(); const h = B.handle(); return c && !svg() ? textsOf(B.texts().filter((x) => !(h && h.contains(x.e)))) : []; },
    squares: () => { const c = B.card(); if (!c || svg()) return []; return [...c.querySelectorAll('i,span,b,li')].filter((e) => { const r = e.getBoundingClientRect(); return X.shown(e) && !e.closest('svg') && !e.textContent.trim() && r.width >= 4 && r.width <= 14 && Math.abs(r.width - r.height) < 2 && !X.clear(S(e).backgroundColor); }).map((e) => ({ e, c: parseFloat(S(e).borderTopWidth) >= 1 ? S(e).borderTopColor : S(e).backgroundColor, props: ['background-color', 'border-color'] })); },
    pillwords: () => ['the project pill', 'the phase pill', 'the bell'].flatMap((n) => { const [e] = B.pieces()[n]; if (!e) return []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const l = []; for (let q = w.nextNode(); q; q = w.nextNode()) { const x = q.parentElement; if (!q.textContent.trim() || !X.shown(x) || x.closest('svg')) continue; const r = document.createRange(); r.selectNodeContents(q); const b = r.getBoundingClientRect(); if (b.width > 1.5) l.push({ e: x, c: S(x).color, props: ['color'], box: X.box(b), t: `${n}: ${q.textContent.trim()}` }); } return l; }),
    pillicons: () => ['the project pill', 'the phase pill', 'the bell'].flatMap((n) => svgIcons(B.pieces()[n][0]).map((x) => ({ ...x, t: n }))),
  };
  const st = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, st];
  window.__ink31 = (kind) => { // paints a kind, and says what it painted
    st.replaceSync(''); for (const e of document.querySelectorAll('[data-s031]')) e.removeAttribute('data-s031'); if (!kind) return []; const l = K[kind](); const rules = new Set();
    for (const [i, x] of l.entries()) { const key = `${kind}${x.props.join('')}${x.p || ''}`.replace(/\W/g, ''); x.e.setAttribute('data-s031', key); for (const p of x.props) { rules.add(`[data-s031="${key}"]:not(#s031#s031)${x.p || ''}{${p}:#f0f!important;transition:none!important;animation:none!important}`); if (x.deep) rules.add(`[data-s031="${key}"]:not(#s031#s031) *{${p}:#f0f!important;transition:none!important}`); } void i; }
    // where nothing was painted in a property of a part, painting it would add ink
    if (l.some((x) => x.deep)) for (const x of l.filter((y) => y.deep)) for (const d of [x.e, ...x.e.querySelectorAll('*')]) { const c = S(d); if (c.fill === 'none') d.setAttribute('data-s031nf', ''); if (c.stroke === 'none') d.setAttribute('data-s031ns', ''); }
    rules.add('[data-s031nf]:not(#s031#s031#s031){fill:none!important}'); rules.add('[data-s031ns]:not(#s031#s031#s031){stroke:none!important}'); st.replaceSync([...rules].join('')); return l.map((x) => ({ c: x.c, t: x.t || '', dots: x.dots || null, box: x.box || X.box(x.e.getBoundingClientRect()), o: B.faint(x.e) }));
  };
  window.__clear31 = () => { window.__ink31(null); for (const a of ['data-s031nf', 'data-s031ns']) for (const e of document.querySelectorAll(`[${a}]`)) e.removeAttribute(a); };
};

// One look at the page. `kinds`: { name: { need, but: [kinds whose ink is no ground], color: [tokens it may have] } }.
// `band`: how far down the top row's veil lies over the map while the buttons are shown; nothing is read under it.
export async function look(s, kinds, worst, o) { await s.x(() => { window.__still31 = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity); for (const a of window.__still31) { a.pause(); a.currentTime = 0; } }); /* a dot that pulses is looked at in its own colour */ try { return await look1(s, kinds, worst, o); } finally { await s.x(() => { for (const a of window.__still31) a.play(); }); } }
async function look1(s, kinds, worst, { dark, clip = null, where = '', top = null } = {}) {
  await s.x(FIND); await s.x(() => window.__clear31()); const c = clip || (await s.x(() => { const b = window.__b.card().getBoundingClientRect(); return { x: Math.max(0, Math.floor(b.x)), y: Math.max(0, Math.floor(b.y)), width: Math.floor(Math.min(innerWidth, b.right) - Math.max(0, b.x)), height: Math.min(innerHeight, Math.ceil(b.bottom) + 3) - Math.max(0, Math.floor(b.y)) }; }));
  const skip = top ?? (await s.x(() => { const l = window.__b.state(); const p = l['the project pill']; return p && p.o > 0.02 ? p.box.b + 1 : 0; })); const shot = async () => png(await s.page.screenshot({ clip: c, scale: 'device' })); const names = [...new Set(Object.entries(kinds).flatMap(([k, v]) => [k, ...(v.but || [])]))]; const ink = {};
  const before = await shot(); for (const k of names) { const l = await s.x((n) => window.__ink31(n), k); if (!l.length) { ink[k] = { l, on: new Set() }; await s.x(() => window.__clear31()); continue; } const img = await shot(); await s.x(() => window.__clear31()); const on = new Set(); for (let y = 0; y < img.h; y += 1) for (let x = 0; x < img.w; x += 1) { const i = (y * img.w + x) * img.ch; if (Math.abs(img.px[i] - before.px[i]) > 6 || Math.abs(img.px[i + 1] - before.px[i + 1]) > 6 || Math.abs(img.px[i + 2] - before.px[i + 2]) > 6) on.add(y * img.w + x); } ink[k] = { l, on }; }
  const after = await shot(); if (!before.buf.equals(after.buf)) { let moved = 0; for (let i = 0; i < before.px.length; i += before.ch) if (Math.abs(before.px[i] - after.px[i]) > 24) moved += 1; if (moved > 60) return false; } // the page moved while it was looked at: this look says nothing
  // the chip stands over the window's lower edge: its border is no ground of the map's marks
  const chip = await s.x(() => { const e = window.__b.chip(); return e ? [e, ...e.querySelectorAll('*')].filter((x) => window.__x.shown(x) && !x.closest('svg')).map((x) => window.__x.box(x.getBoundingClientRect())) : []; }); /* nor is the glass's own rim, 1 px at each side */ const under = (x, y) => chip.some((b) => x > b.x - 1.5 && x < b.r + 1.5 && y > b.y - 1.5 && y < b.b + 1.5);
  for (const [k, v] of Object.entries(kinds)) {
    const { l, on } = ink[k]; const dots = l.flatMap((x) => x.dots || []); /* a wide edge round so small a dot leaves a hole beside it, in every browser: the dots of a shortened name, or between two words, are no word, and up to four device pixels beside a word (the hole over an i's dot) (or where three marks meet) are a speck */ const all = new Map(); const others = (v.but || []).map((n) => ink[n].on); const W = before.w; const low = new Map();
    for (const key of on) {
      const x = key % W; const y = (key - x) / W; for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) {
        const [a, b] = [x + dx, y + dy]; if (Math.hypot(dx, dy) > 2 || a < 1 || b < 1 || a >= W - 1 || b >= before.h - 1) continue; const q = b * W + a; if (on.has(q) || others.some((o) => o.has(q))) continue; const [px, py] = [c.x + a / 2, c.y + b / 2]; if (a < 3 || a > W - 4 || py < skip || (k !== 'chip' && under(px, py)) || (k === 'names' && dots.some((d) => px > d.x - 2 && px < d.r + 3 && py > d.y && py < d.b)) || (k !== 'pillwords' && k !== 'pillicons' && py < 1)) continue;
        let best = null; for (const [i, t] of l.entries()) if (px > t.box.x - 5 && px < t.box.r + 5 && py > t.box.y - 5 && py < t.box.b + 5) { const area = t.box.w * t.box.h; const d = Math.hypot(Math.max(t.box.x - px, px - t.box.r, 0), Math.max(t.box.y - py, py - t.box.b, 0)); if (!best || d < best.d - 0.01 || (d < best.d + 0.01 && area < best.area)) best = { i, area, d }; } if (!best) continue;
        const g = before.at(a, b).slice(0, 3); const t = l[best.i]; const col = rgb(t.c); const r = contrast(over([col[0], col[1], col[2], (col[3] ?? 1) * t.o], g), g); if (!all.has(best.i)) all.set(best.i, new Map()); all.get(best.i).set(q, { r, g });
      }
    }
    for (const [i, m] of all) { const o = [...m.values()].sort((x, y) => x.r - y.r); low.set(i, o[Math.min(4, o.length - 1)]); }
    worst[k] ||= { n: 0, low: 99, errs: new Set() }; const w = worst[k]; for (const [i, { r, g }] of low) { const t = l[i]; w.n += 1; w.low = Math.min(w.low, r); if (r < v.need - 0.02) w.errs.add(`${dark ? 'dark' : 'light'}${where ? `, ${where}` : ''}, ${k}${t.t ? ` "${t.t.slice(0, 28)}"` : ''}: ${r.toFixed(2)}:1, not ${v.need}, ${t.c} against rgb(${g})`); if (v.color && !v.color.some((n) => far(rgb(t.c), token(n, dark)) <= 2)) w.errs.add(`${dark ? 'dark' : 'light'}, ${k}${t.t ? ` "${t.t.slice(0, 28)}"` : ''} is ${t.c}, not ${v.color.join(' or ')}`); }
  }
  return true;
}
// Looks again while the page moves; every kind named in `must` has to have been seen.
// What reads low is looked at a second time, and counts when it does so both times: a page that moved between two pictures and
// back can't fail, and a fault, which stands still, does.
export async function looks(s, kinds, worst, o) {
  const one = async () => { for (let i = 0; i < 4; i += 1) { const z = {}; if (await look(s, kinds, z, o)) return z; await s.page.waitForTimeout(500); } return null; }; const what = (e) => e.replace(/: [\d.]+:1, not .*$/, ''); const low = (z) => Object.values(z).some((v) => v.errs.size);
  let a = await one(); if (a && low(a)) { await s.page.waitForTimeout(400); const b = await one(); if (b) { for (const [k, v] of Object.entries(b)) { const seen = new Set([...((a[k] || {}).errs || [])].map(what)); const gone = [...v.errs].filter((e) => !seen.has(what(e))); for (const e of gone) v.errs.delete(e); if (gone.length && !v.errs.size && a[k]) v.low = Math.max(v.low, a[k].low); } a = b; } }
  if (!a) { worst.moving = (worst.moving || 0) + 1; return; } for (const [k, v] of Object.entries(a)) { worst[k] ||= { n: 0, low: 99, errs: new Set() }; worst[k].n += v.n; worst[k].low = Math.min(worst[k].low, v.low); for (const e of v.errs) worst[k].errs.add(e); }
}
export function verdict(t, worst, must, least = 1) {
  const { moving = 0, ...kinds } = worst; t.diagnostic(Object.entries(kinds).map(([k, w]) => `${k} ${w.n} looks, ${w.low.toFixed(2)} at the least`).join('; ')); const errs = Object.values(kinds).flatMap((w) => [...w.errs]); for (const k of must) if (!kinds[k] || kinds[k].n < least) errs.push(`the setting: ${k} was looked at ${kinds[k] ? kinds[k].n : 0} times`); if (moving > 3) errs.push(`the setting: at ${moving} places the page never held still`); assert.deepEqual(errs.slice(0, 14), []);
}
// The list's places every glass check stands at: among the waiting lanes at the end, the failed review, the merges in the
// chosen milestone; at each the page goes up by 20 px a step, while the rows, ink, amber and red in turn, pass behind.
export const places = (w) => ['/pull request/734', '/pull request/717', '/review/reviews/710/critic.md', merge(w, 712), STOP].map((id) => ({ id, name: id.split('/').slice(1, 3).join(' ') }));
export async function sweep(s, at, each, { steps = 11 } = {}) {
  for (const { id, name } of at) { await s.go(EV(id)); await s.until(`the page at ${id}`, (o) => o.at.some((a) => a.id.endsWith(id)), 20000); await s.stillMap(); const y0 = await s.x(() => scrollY); for (let k = 0; k < steps; k += 1) { if (k) { await s.to(y0 - 20 * k); await s.shown(); await s.stillMap(); } await each(name, k); } }
}
// No event of the sample is drawn waiting, or as Now, on the lanes (README.md, "Not covered here"), so three plain dots of the
// page are told that they are, by the page's own words for it, `wait` and `now`: the drawing's colours for them are its own.
export const wait = async (s, high = false) => { await s.x((up) => { const m = window.__b.map(); if (!m || !m.matches('[data-k="tl-branch-map"]') || (!up && m.querySelector('[data-n].wait') && m.querySelector('[data-n].now'))) return; const c = m.closest('[data-k="tl-map"]').getBoundingClientRect(); const l = [...m.querySelectorAll('[data-n]')].filter((g) => { const d = [...g.querySelectorAll('circle')].find((x) => x.getBoundingClientRect().width > 5 && x.getBoundingClientRect().width < 14); if (!d || g.matches('.bad,.main,.now,.vis')) return false; const r = d.getBoundingClientRect(); return r.x > 14 && r.right < c.right - 14 && (up ? r.bottom < c.y + 54 : r.y > c.y + 60); }); if (up) { l.forEach((g, i) => g.classList.toggle('wait', i % 2 === 0)); return; } for (const g of l.slice(0, 2)) g.classList.add('wait'); if (l[2]) { l[2].classList.add('now'); window.__now31 = l[2].dataset.n; } }, high); await s.page.waitForTimeout(350); };
export { hex };
