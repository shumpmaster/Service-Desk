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
  const K = window.__k31 = {
    lines: () => loose('path,line,polyline').filter((e) => some(S(e).stroke) && parseFloat(S(e).strokeWidth) > 1.2 && S(e).strokeDasharray === 'none').map(stroke),
    ahead: () => loose('path,line,polyline').filter((e) => some(S(e).stroke) && S(e).strokeDasharray !== 'none' && !blue(S(e).stroke)).map(stroke),
    edge: () => loose('rect,path,line').filter((e) => some(S(e).stroke) && S(e).strokeDasharray !== 'none' && blue(S(e).stroke)).map(stroke),
    dots: () => marks().filter((m) => !m.icon.length && hue(S(m.c).fill) <= 40).map((m) => fill(m.c)),
    ringed: () => marks().filter((m) => !m.icon.length && hue(S(m.c).fill) > 40 && !blueMark(m)).map((m) => both(m.c, some(S(m.c).stroke) ? S(m.c).stroke : S(m.c).fill)),
    now: () => marks().filter(blueMark).map((m) => { const r = m.cs.filter((c) => some(S(c).stroke)).pop() || m.cs[m.cs.length - 1]; return { e: m.g, c: some(S(r).stroke) ? S(r).stroke : S(r).fill, props: ['fill', 'stroke'], deep: true }; }),
    icons: () => marks().filter((m) => m.icon.length).flatMap((m) => m.icon.filter((e) => !e.parentElement.closest('use,svg:not([data-k])')).map((e) => { const c = S(e); return { e, c: some(c.fill) ? c.fill : c.stroke, props: some(c.fill) ? ['fill'] : ['stroke'], deep: true }; })),
    discs: () => marks().filter((m) => m.icon.length).flatMap((m) => m.cs.map((c) => both(c, S(c).fill))),
    arrow: () => loose('path,polygon').filter((e) => some(S(e).fill) && wide(e) > 3 && wide(e) < 30 && e.getBoundingClientRect().height < 30).map(fill),
    rings: () => loose('circle').filter((e) => some(S(e).stroke)).map(stroke), points: () => loose('circle').filter((e) => some(S(e).fill) && !some(S(e).stroke)).map(fill),
    names: () => main().concat(within('text').flatMap((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const l = []; for (let q = w.nextNode(); q; q = w.nextNode()) { if (!q.textContent.trim() || q.parentElement.closest('title')) continue; const r = document.createRange(); r.selectNodeContents(q); l.push({ e: q.parentElement, c: S(q.parentElement).fill, props: ['fill'], box: X.box(r.getBoundingClientRect()), t: q.textContent.trim() }); } return l; })),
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
    for (const [i, x] of l.entries()) { const key = `${kind}${x.props.join('')}${x.p || ''}`.replace(/\W/g, ''); x.e.setAttribute('data-s031', key); for (const p of x.props) { rules.add(`[data-s031="${key}"]${x.p || ''}{${p}:#f0f!important;transition:none!important;animation:none!important}`); if (x.deep) rules.add(`[data-s031="${key}"] *{${p}:#f0f!important;transition:none!important}`); } void i; }
    // where nothing was painted in a property of a part, painting it would add ink
    if (l.some((x) => x.deep)) for (const x of l.filter((y) => y.deep)) for (const d of [x.e, ...x.e.querySelectorAll('*')]) { const c = S(d); if (c.fill === 'none') d.setAttribute('data-s031nf', ''); if (c.stroke === 'none') d.setAttribute('data-s031ns', ''); }
    rules.add('[data-s031nf]{fill:none!important}'); rules.add('[data-s031ns]{stroke:none!important}'); st.replaceSync([...rules].join('')); return l.map((x) => ({ c: x.c, t: x.t || '', box: x.box || X.box(x.e.getBoundingClientRect()), o: B.faint(x.e) }));
  };
  window.__clear31 = () => { window.__ink31(null); for (const a of ['data-s031nf', 'data-s031ns']) for (const e of document.querySelectorAll(`[${a}]`)) e.removeAttribute(a); };
};

// One look at the page. `kinds`: { name: { need, but: [kinds whose ink is no ground], color: [tokens it may have] } }.
// `band`: how far down the top row's veil lies over the map while the buttons are shown; nothing is read under it.
export async function look(s, kinds, worst, { dark, clip = null, where = '', top = null } = {}) {
  await s.x(FIND); await s.x(() => window.__clear31()); const c = clip || (await s.x(() => { const b = window.__b.card().getBoundingClientRect(); return { x: Math.max(0, Math.floor(b.x)), y: Math.max(0, Math.floor(b.y)), width: Math.floor(Math.min(innerWidth, b.right) - Math.max(0, b.x)), height: Math.min(innerHeight, Math.ceil(b.bottom) + 3) - Math.max(0, Math.floor(b.y)) }; }));
  const skip = top ?? (await s.x(() => { const l = window.__b.state(); const p = l['the project pill']; return p && p.o > 0.02 ? p.box.b + 1 : 0; })); const shot = async () => png(await s.page.screenshot({ clip: c, scale: 'device' })); const names = [...new Set(Object.entries(kinds).flatMap(([k, v]) => [k, ...(v.but || [])]))]; const ink = {};
  const before = await shot(); for (const k of names) { const l = await s.x((n) => window.__ink31(n), k); if (!l.length) { ink[k] = { l, on: new Set() }; await s.x(() => window.__clear31()); continue; } const img = await shot(); await s.x(() => window.__clear31()); const on = new Set(); for (let y = 0; y < img.h; y += 1) for (let x = 0; x < img.w; x += 1) { const i = (y * img.w + x) * img.ch; if (Math.abs(img.px[i] - before.px[i]) > 6 || Math.abs(img.px[i + 1] - before.px[i + 1]) > 6 || Math.abs(img.px[i + 2] - before.px[i + 2]) > 6) on.add(y * img.w + x); } ink[k] = { l, on }; }
  const after = await shot(); if (!before.buf.equals(after.buf)) { let moved = 0; for (let i = 0; i < before.px.length; i += before.ch) if (Math.abs(before.px[i] - after.px[i]) > 24) moved += 1; if (moved > 60) return false; } // the page moved while it was looked at: this look says nothing
  for (const [k, v] of Object.entries(kinds)) {
    const { l, on } = ink[k]; const others = (v.but || []).map((n) => ink[n].on); const W = before.w; const low = new Map();
    for (const key of on) {
      const x = key % W; const y = (key - x) / W; for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) {
        const [a, b] = [x + dx, y + dy]; if (Math.hypot(dx, dy) > 2 || a < 1 || b < 1 || a >= W - 1 || b >= before.h - 1) continue; const q = b * W + a; if (on.has(q) || others.some((o) => o.has(q))) continue; const [px, py] = [c.x + a / 2, c.y + b / 2]; if (py < skip || (k !== 'pillwords' && k !== 'pillicons' && py < 1)) continue;
        let best = null; for (const [i, t] of l.entries()) if (px > t.box.x - 5 && px < t.box.r + 5 && py > t.box.y - 5 && py < t.box.b + 5) { const area = t.box.w * t.box.h; if (!best || area < best.area) best = { i, area }; } if (!best) continue;
        const g = before.at(a, b).slice(0, 3); const t = l[best.i]; const col = rgb(t.c); const r = contrast(over([col[0], col[1], col[2], (col[3] ?? 1) * t.o], g), g); const was = low.get(best.i); if (!was || r < was.r) low.set(best.i, { r, g });
      }
    }
    worst[k] ||= { n: 0, low: 99, errs: new Set() }; const w = worst[k]; for (const [i, { r, g }] of low) { const t = l[i]; w.n += 1; w.low = Math.min(w.low, r); if (r < v.need - 0.02) w.errs.add(`${dark ? 'dark' : 'light'}${where ? `, ${where}` : ''}, ${k}${t.t ? ` "${t.t.slice(0, 28)}"` : ''}: ${r.toFixed(2)}:1, not ${v.need}, ${t.c} against rgb(${g})`); if (v.color && !v.color.some((n) => far(rgb(t.c), token(n, dark)) <= 2)) w.errs.add(`${dark ? 'dark' : 'light'}, ${k}${t.t ? ` "${t.t.slice(0, 28)}"` : ''} is ${t.c}, not ${v.color.join(' or ')}`); }
  }
  return true;
}
// Looks again while the page moves; every kind named in `must` has to have been seen.
export async function looks(s, kinds, worst, o) { for (let i = 0; i < 4; i += 1) { if (await look(s, kinds, worst, o)) return; await s.page.waitForTimeout(500); } worst.moving = (worst.moving || 0) + 1; }
export function verdict(t, worst, must, least = 1) {
  const { moving = 0, ...kinds } = worst; t.diagnostic(Object.entries(kinds).map(([k, w]) => `${k} ${w.n} looks, ${w.low.toFixed(2)} at the least`).join('; ')); const errs = Object.values(kinds).flatMap((w) => [...w.errs]); for (const k of must) if (!kinds[k] || kinds[k].n < least) errs.push(`the setting: ${k} was looked at ${kinds[k] ? kinds[k].n : 0} times`); if (moving > 3) errs.push(`the setting: at ${moving} places the page never held still`); assert.deepEqual(errs.slice(0, 14), []);
}
// The list's places every glass check stands at: among the waiting lanes at the end, the failed review, the merges in the
// chosen milestone; at each the page goes up by 20 px a step, while the rows, ink, amber and red in turn, pass behind.
export const places = (w) => ['/pull request/734', '/pull request/717', '/review/reviews/710/critic.md', merge(w, 712), STOP].map((id) => ({ id, name: id.split('/').slice(1, 3).join(' ') }));
export async function sweep(s, at, each, { steps = 11 } = {}) {
  for (const { id, name } of at) { await s.go(EV(id)); await s.until(`the page at ${id}`, (o) => o.at.some((a) => a.id.endsWith(id)), 20000); await s.stillMap(); const y0 = await s.x(() => scrollY); for (let k = 0; k < steps; k += 1) { if (k) { await s.to(y0 - 20 * k); await s.shown(); await s.stillMap(); } await each(name, k); } }
}
export { hex };
