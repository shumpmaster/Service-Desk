// The proof (README.md): S-049's ring laid over the desk as it is, right or with one fault, so each check is seen to pass
// the one and fail the other before the build exists. S049_DESK names it: "right", or a fault. It draws over what the page
// has drawn, on every picture, and is no part of the desk and no design for the build. Each step's time and the step it is
// folded into are told it by the check (window.__s049steps). Unset in a normal run. Check author. Not a test file.
import { folding } from './s049-standin-fold.mjs';
export const DESK = process.env.S049_DESK || null;
const RING = process.env.S049_RING; // 'alone': the ring as it may land, without the folding
export const script = () => (DESK ? `(${ring.toString()})(${JSON.stringify(DESK)});${RING === 'alone' ? '' : `(${folding.toString()})(${JSON.stringify(DESK)})`}` : null);

function ring(which) {
  if (window.top !== window) return; const F = (...n) => n.includes(which); const NS = 'http://www.w3.org/2000/svg'; const steps = window.__s049steps || []; const q = (s, r = document) => r.querySelector(s); const there = (e) => !!e && e.getClientRects().length > 0; const byId = new Map(steps.map((s) => [s.id, s])); const byN = new Map(steps.map((s) => [s.n, s]));
  const css = `:root{--x49:#0759bd;--x49c:#fff}@media (prefers-color-scheme:dark){:root{--x49:#6cb4ff;--x49c:#1c1c1e}}
.x49b .arw,.tl-cs:has(~ .x49b) .arw{${F('arrow') ? '' : 'display:none!important'}}
.x49ring{fill:none!important;stroke:var(--x49)!important;stroke-width:3px!important;opacity:1${F("fades") ? "" : "!important"};transition:none!important}.x49case{fill:none!important;stroke:var(--x49c)!important;stroke-width:9px!important;${F('nocase') ? 'display:none' : ''}}
.x49line{stroke:var(--x49)!important;stroke-width:2px!important;stroke-dasharray:5 4!important;fill:none}.x49linecase{stroke:var(--x49c)!important;stroke-width:8px!important;fill:none}.x49word{font-weight:600;font-size:11px;fill:var(--x49)!important;stroke:var(--x49c)!important;stroke-width:${F('bareword') ? 0 : 6}px!important;stroke-linejoin:round;paint-order:stroke!important}
.x49sel{fill:none!important;stroke:var(--x49)!important;stroke-width:1.5px!important;stroke-dasharray:5 4!important}
[data-n].x49in circle.dot,[data-n].x49in circle.disc{fill:var(--x49)!important}[data-n].x49in .ic path{fill:var(--x49c)!important}
.x49b.x49part>.sel,.tl-cs.x49part>.sel{${F('both') ? '' : 'display:none!important'}} .x49b text.x49off{visibility:hidden!important}
${F('grey') ? '.reading .x49ring{stroke:#6b6d71!important}' : ''}${F('flies') ? '.x49ring,.x49case{transition:cx .5s,cy .5s!important}' : ''}${F('faint') ? '.x49ring{opacity:.5!important}' : ''}${F('thin') ? '.x49ring{stroke:#6fa8e6!important}' : ''}${F('fades') ? '.x49ring{animation:x49f .25s}@keyframes x49f{from{opacity:.1}}' : ''}`;
  const lay = () => { const s = new CSSStyleSheet(); s.replaceSync(css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }; if (document.body) lay(); else addEventListener('DOMContentLoaded', lay);
  const put = (parent, tag, cls, at) => { let e = parent.querySelector(`:scope > .${cls}`); if (!e) { e = document.createElementNS(NS, tag); e.setAttribute('class', cls); parent.append(e); } for (const [k, v] of Object.entries(at)) if (e.getAttribute(k) !== String(v)) e.setAttribute(k, v); return e; };
  const drop = (r, ...cls) => { for (const c of cls) for (const e of r.querySelectorAll(`.${c}`)) e.remove(); }; let last = 0; let kept = null;
  const draw = () => {
    requestAnimationFrame(draw); const svg = [...document.querySelectorAll('[data-k="tl-branch-map"]')].find(there); if (!svg) return; svg.classList.add('x49b'); const cs = [...svg.parentElement.children].find((e) => e !== svg && e.matches('svg')) || svg; const inn = svg.parentElement;
    let c = q('.is-centre'); if (!c) return; if (F('lag')) { if (performance.now() - last > 700 || !kept || !kept.isConnected) { kept = c; last = performance.now(); } c = kept; }
    const ev = c.closest('[data-event]'); const lv = ev ? null : c.closest('.tl-lv'); const part = lv && !lv.classList.contains('phase') ? lv.dataset.row : null; const marks = [...svg.querySelectorAll('[data-n]')]; const at = (g) => ({ x: Number(g.dataset.x), y: Number(g.dataset.y) });
    let g = ev && marks.find((m) => m.dataset.n === ev.dataset.row); if (F('outer') && ev && byId.get(ev.dataset.event) && byId.get(ev.dataset.event).into) { const o = byId.get(byId.get(ev.dataset.event).into); g = marks.find((m) => o && m.dataset.n === o.n) || g; } if (F('head') && part) g = marks.find((m) => m.dataset.n.startsWith(`${part}.`));
    // the ring
    let shift = 0; const view = inn.parentElement.getBoundingClientRect(); const own = new DOMMatrix(getComputedStyle(inn).transform).e; const fit = (x, r) => { const s = x + own + (F('newest') ? 0 : 0); return s - r < 2 ? 2 - (s - r) : s + r > view.width - 2 ? view.width - 2 - (s + r) : 0; };
    if (g) { const p = at(g); let r = 16; if (F('beside')) p.x += 6; if (F('small')) r = 7; let k = q('[data-k="tl-ring"]', svg); if (k && F('fades') && k.dataset.of !== ev.dataset.row) { k.remove(); k = null; } if (!k) { k = document.createElementNS(NS, 'g'); k.dataset.k = 'tl-ring'; k.dataset.of = ev ? ev.dataset.row : ''; svg.append(k); if (F('told')) { for (let x = svg; x; x = x.parentElement) { x.removeAttribute('aria-hidden'); if (x.getAttribute('role') === 'img') x.removeAttribute('role'); } k.setAttribute('aria-label', 'The step you read'); } } if (svg.lastElementChild !== k) svg.append(k); put(k, 'circle', 'x49ring', { cx: p.x, cy: p.y, r }); put(cs, 'circle', 'x49case', { cx: p.x, cy: p.y, r }); if (!F('cut')) shift = fit(p.x, r + 5);
      const b = svg.getBoundingClientRect(); for (const e of svg.querySelectorAll('text')) { if (e.closest('[data-k="tl-ring-none"]')) continue; e.classList.remove('x49off'); if (F('names')) continue; const n = e.getBoundingClientRect(); const [x, y] = [p.x + b.x, p.y + b.y]; if (Math.hypot(Math.max(n.x - x, 0, x - n.right), Math.max(n.y - y, 0, y - n.bottom)) < r + 5) e.classList.add('x49off'); }
    } else { drop(cs, 'x49case'); const k = q('[data-k="tl-ring"]', svg); if (k) k.remove(); for (const e of svg.querySelectorAll('.x49off')) e.classList.remove('x49off'); }
    // a step with no dot
    if (ev && !g && !F('silent')) { const s = byId.get(ev.dataset.event); const h = svg.height.baseVal.value; let k = q('[data-k="tl-ring-none"]', svg); if (!k) { k = document.createElementNS(NS, 'g'); k.dataset.k = 'tl-ring-none'; svg.append(k); } let x = null; if (s && (s.at || F('timed'))) { const l = marks.map((m) => ({ x: at(m).x, t: (byN.get(m.dataset.n) || {}).at })).filter((m) => m.t).sort((a, b) => a.x - b.x); const before = l.filter((m) => m.t <= (s.at || 0)).at(-1); const after = l.find((m) => m.t > (s.at || 0)); x = before && after ? (before.x + after.x) / 2 : before ? before.x + 15 : after ? after.x - 15 : 20; if (F('newest')) x = l.at(-1).x + 15; if (F('offline')) x += 90; }
      if (x === null || F('noline')) { drop(k, 'x49line'); drop(cs, 'x49linecase'); } else { put(k, 'line', 'x49line', { x1: x, x2: x, y1: 28, y2: h - 14 }); put(cs, 'line', 'x49linecase', { x1: x, x2: x, y1: 28, y2: h - 14 }); }
      if (x !== null && !F('stays')) { const v = x + own; shift = v < 60 || v > view.width - 60 ? view.width / 2 - v : 0; } const t = put(k, 'text', 'x49word', { 'text-anchor': 'middle', y: 118 }); const words = F('nowords') ? 'No dot' : 'Not on this map'; if (t.textContent !== words) t.textContent = words; const tx = x === null ? view.width / 2 - own : Math.min(Math.max(x + own + shift, 70), view.width - 70) - own - shift; if (t.getAttribute('x') !== String(tx)) t.setAttribute('x', tx);
    } else { const k = q('[data-k="tl-ring-none"]', svg); if (k) k.remove(); drop(cs, 'x49linecase'); }
    // a heading's own outline
    const dots = part ? marks.filter((m) => m.dataset.n.startsWith(`${part}.`)).map(at) : []; for (const v of [svg, cs]) v.classList.toggle('x49part', !!part);
    if (dots.length && !F('nooutline')) { const xs = dots.map((d) => d.x); const [a, z] = [Math.min(...xs) - 16, Math.max(...xs) + 16]; const h = svg.height.baseVal.value; put(svg, 'rect', 'x49sel', { x: a, y: 30, width: z - a, height: h - 46, rx: 10 }); const v = z + own; shift = v < 30 ? 60 - v : a + own > view.width - 30 ? view.width - 60 - a - own : 0; } else drop(svg, 'x49sel');
    const to = shift ? `${shift}px` : ''; if (inn.style.translate !== to) inn.style.translate = to;
    // the steps folded into the one read
    const inside = ev && !q('[data-roll][aria-expanded="true"]', ev) && !F('greyin') ? new Set(steps.filter((s) => s.into === ev.dataset.event).map((s) => s.n)) : new Set(); for (const m of marks) m.classList.toggle('x49in', inside.has(m.dataset.n) && !m.matches('.wait,.bad'));
  };
  requestAnimationFrame(draw);
}
