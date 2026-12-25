// What the map's card is made of (S-031 AC4, AC5): S-028's one glass, its two veils, its edge and its solid state, read as
// the browser computes them. Any element or pseudo-element of the card may hold a part. S-028's own glass check uses it
// too. Check author, from specs/S-031.md (frozen 2026-12-24). Not a test file.
import { GLASS } from '../S-028/s028-values.mjs';

export const CARD = { light: [255, 255, 255], dark: [28, 28, 30] }; // the card's own solid colour
export const VEIL = { light: [0.4, 0.45], dark: [0.5, 0.55] }; export const TOPVEIL = [0.8, 0.85]; // above these the plan reopens
export const FOOT_RADIUS = 26;

// On the page. `parts`: every painted box of the card but its drawings', with its colour, its blur and how much of it shows.
export const readCard = ([G]) => {
  const card = [...document.querySelectorAll('[data-k="tl-map"]')].find((e) => e.getClientRects().length); if (!card) return null;
  const probe = document.createElement('i'); document.body.append(probe); const as = (k, v) => { probe.style.setProperty(k, v); const c = getComputedStyle(probe).getPropertyValue(k); probe.style.removeProperty(k); return c; };
  const want = { blur: as('backdrop-filter', G.blur), sheen: as('background-image', G.sheen), rim: as('background-image', G.rim), tint: as('background-color', G.tint), inner: as('box-shadow', G.inner), outer: as('box-shadow', G.outer) }; probe.remove();
  const box = (r) => ({ x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }); const alpha = (e) => { let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x); if (c.visibility !== 'visible' && x === e) return 0; o *= Number(c.opacity); } return o; };
  const parts = []; for (const e of [card, ...card.querySelectorAll('*')]) {
    if (e.closest('svg') || !e.getClientRects().length || e.closest('[data-map-panel] > :not(summary)')) continue;
    for (const p of [null, '::before', '::after']) {
      const c = getComputedStyle(e, p); if (p && /^(none|normal)$/.test(c.content)) continue; const r = e.getBoundingClientRect(); const n = (v) => parseFloat(v) || 0;
      const b = p && c.position === 'absolute' ? box(new DOMRect(r.x + n(c.left), r.y + n(c.top), n(c.width), n(c.height))) : box(r);
      const m = c.backgroundColor.match(/[\d.]+/g).map(Number); const color = /^color\(/.test(c.backgroundColor) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1];
      parts.push({ box: b, color, tint: c.backgroundColor, img: c.backgroundImage, blur: c.backdropFilter, shadow: c.boxShadow, border: c.borderImageSource, radius: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(parseFloat), alpha: alpha(e) * (p ? (c.visibility === 'visible' ? Number(c.opacity) : 0) : 1) });
    }
  }
  return { box: box(card.getBoundingClientRect()), want, parts };
};
export const cardOf = (s, dark) => s.x(readCard, [GLASS[dark ? 'dark' : 'light']]);

const covers = (b, c, d = 2.5) => Math.abs(b.w - c.w) <= d && Math.abs(b.h - c.h) <= d && Math.abs(b.x - c.x) <= d && Math.abs(b.y - c.y) <= d;
const isCard = (p, dark) => [0, 1, 2].every((k) => Math.abs(p.color[k] - CARD[dark ? 'dark' : 'light'][k]) <= 1.5);
// The veil over the whole card, and the one behind the top row, by their colour and their place.
export const veilOf = (o, dark) => o.parts.find((p) => isCard(p, dark) && p.color[3] > 0.2 && p.color[3] < 0.75 && covers(p.box, o.box));
export const topVeilOf = (o, dark) => o.parts.find((p) => isCard(p, dark) && p.color[3] > 0.6 && p.color[3] < 0.99 && p.box.h < 80 && p.box.y <= o.box.y + 1 && p.box.w > o.box.w - 40);
// What is wrong with the card as glass: `folded` has no veil behind the buttons and rounds every corner.
export function glassErrs(o, dark, where = '') {
  if (!o) return [`${where}: no map card`]; const e = []; const say = (x) => e.push(`${where}, the map card: ${x}`); const g = o.parts.find((p) => p.img.includes(o.want.sheen));
  if (!g) say('no gradient of the one glass'); else { if (g.tint !== o.want.tint) say(`its tint is ${g.tint}, not ${o.want.tint}`); if (!covers(g.box, o.box)) say('its glass does not fill it'); if (g.blur !== o.want.blur) say(`its glass blurs by ${g.blur}, not ${o.want.blur}`); }
  const blurs = o.parts.filter((p) => p.blur !== 'none'); if (blurs.length !== 1) say(`${blurs.length} parts of it blur, not one`);
  if (!o.parts.some((p) => p.img.includes(o.want.rim) || p.border.includes(o.want.rim))) say('no rim of the one glass'); for (const k of ['inner', 'outer']) if (!o.parts.some((p) => p.shadow.includes(o.want[k]))) say(`no ${k === 'inner' ? 'inner edge' : 'shadow'} of the one glass`);
  const v = veilOf(o, dark); const [a, b] = VEIL[dark ? 'dark' : 'light']; if (!v) say('no veil of the card\'s own colour over the whole of it'); else if (v.color[3] < a - 0.005 || v.color[3] > b + 0.005) say(`its veil is ${(v.color[3] * 100).toFixed(0)}%, not ${a * 100} to ${b * 100}%`); if (v && v.alpha < 0.985) say(`its veil is drawn at ${Math.round(v.alpha * 100)}%`);
  return e;
}
