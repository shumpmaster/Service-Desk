// S-031's proof: S-028's and S-030's right desks, with S-031's looks laid over them in the browser, and one fault of them at
// a time, so each check is seen to pass the one and fail the other before the build exists. Used only when S031_DESK is
// set ("right", or a fault's name). Its looks are the approved mockup's (docs/design/mockups/fading-buttons.html). It
// finds today's parts by their role, their name and the hooks README.md lists; it moves them, and works nothing out: when
// the buttons go is S-028's own bar's answer. A map that can't be drawn (AC8) is not in it: README.md, "The proof". Check author. Not a test file, and no design for the build.
import { GLASS } from '../S-028/s028-values.mjs';

const WHICH = process.env.S031_DESK || '';

// The map's code, thrown out of order when a check says so: its module still loads, and the function named throws when it
// is called (the seam: mapModel, the lanes; mapNode, the drawing). In every run, not the proof's alone.
export const BREAK = {
  at: /\/lib\/tl-map\.js(\?.*)?$/,
  async serve(route) {
    const u = new URL(route.request().url()); if (u.searchParams.has('s031real')) { await route.fallback(); return; } u.searchParams.set('s031real', '1'); const real = JSON.stringify(u.pathname + u.search);
    const one = (n) => `export const ${n} = (...a) => { if ((globalThis.__s031break || []).includes('${n}')) { globalThis.__s031threw = (globalThis.__s031threw || 0) + 1; throw new Error('S-031 check: ${n} is broken'); } return real.${n}(...a); };`;
    await route.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: `import * as real from ${real};\nexport * from ${real};\n${one('mapModel')}\n${one('mapNode')}\n` });
  },
};
export async function install(context) { if (WHICH) await context.addInitScript(`(${run.toString()})(${JSON.stringify({ which: WHICH, css: css((...n) => n.includes(WHICH)) })})`); }

function css(F) {
  const t = (k) => `--x31-tint:${GLASS[k].sheen},${GLASS[k].tint};--x31-rim:${GLASS[k].rim};--x31-in:${GLASS[k].inner};--x31-out:${GLASS[k].outer};--x31-blur:${GLASS[k].blur};`;
  const piece = '.x31b,.x31t'; const slip = F('noslip') ? '0px' : F('bigslip') ? '30px' : '12px'; const dur = F('slowfade') ? '.9s' : F('nofade') ? '0s' : '.25s';
  return `
:root{${t('light')}--x31-card:255 255 255;--x31-veil:${F('thinveil') ? 0.2 : F('thickveil') ? 0.7 : 0.4};--x31-ground:#f6f7fa;--x31-ink:#1c1d21;--x31-word:#46484d;--x31-line:#6b6d71;--x31-at:#0759bd;--x31-wait:#90600a;--x31-bad:#c4321f;--x31-ok:#1a6e3e}
@media (prefers-color-scheme:dark){:root{${t('dark')}--x31-card:28 28 30;--x31-veil:${F('thinveil') ? 0.2 : F('thickveil') ? 0.8 : 0.5};--x31-ground:#000;--x31-ink:#f2f2f7;--x31-word:#bdbdc3;--x31-line:#98989f;--x31-at:#6cb4ff;--x31-wait:#fcca6f;--x31-bad:#ff6b5a;--x31-ok:#5cd68e}}
#s030bar{display:none!important}
${piece}{transition:opacity ${dur},translate ${dur}!important}
.x31gone .x31b{opacity:0!important;translate:0 ${slip};}.x31gone .x31t{opacity:0!important;translate:0 -${slip}}
${F('taps') ? '' : '.x31gone .x31b,.x31gone .x31b *,.x31gone .x31t,.x31gone .x31t *{pointer-events:none!important}'}
${F('hidden') ? '.x31gone .x31b,.x31gone .x31t{visibility:hidden!important}' : ''}${F('backfades') ? '.x31gone main h1{opacity:0}' : ''}
${F('motion') ? '' : `@media (prefers-reduced-motion:reduce){${piece}{transition:none!important;translate:none!important}}`}
.x31band{background:none!important;box-shadow:none!important;backdrop-filter:none!important}.x31band::before,.x31band::after{display:none!important}
.x31strip{position:absolute;left:-50vw;right:-50vw;top:0;height:60px;background:var(--x31-ground);transition:opacity ${dur};z-index:0;pointer-events:none}.x31gone .x31strip{opacity:${F('stripstays') ? 1 : 0}}
.x31card{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;overflow:visible!important;margin:0!important;padding:0!important}.x31card::before,.x31card::after{display:none!important}
.x31g{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:var(--x31-tint);box-shadow:var(--x31-in),var(--x31-out);backdrop-filter:${F('mapflat') ? 'none' : 'var(--x31-blur)'}}
.x31g::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;background:var(--x31-rim);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.x31v{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:rgb(var(--x31-card) / var(--x31-veil))}
.x31top{position:absolute;left:0;right:0;top:0;height:52px;pointer-events:none;background:rgb(var(--x31-card) / ${F('thintop') ? 0.3 : 0.8});transition:opacity ${dur};z-index:3}.x31gone .x31top{opacity:0}
${F('glassmenu') ? '' : '.x31solid .x31g{backdrop-filter:none;background:rgb(var(--x31-card))}.x31solid .x31v{background:rgb(var(--x31-card))}'}
@media (prefers-contrast:more),(prefers-reduced-transparency:reduce){.x31g{backdrop-filter:${F('contrastglass') ? 'var(--x31-blur)' : 'none'}!important;background:rgb(var(--x31-card))!important}.x31v{background:rgb(var(--x31-card))!important}}
@supports not (backdrop-filter:blur(1px)){.x31g,.x31v{background:rgb(var(--x31-card))}}
.x31cs{position:absolute;pointer-events:none;overflow:visible}
.x31card text{paint-order:stroke!important;stroke:rgb(var(--x31-card))!important;stroke-width:${F('nonamecase') ? 0 : 6}px!important;stroke-linejoin:round;fill:var(--x31-word)}.x31card text .cd,.x31card text tspan.no{fill:var(--x31-line)!important}
.x31line,.x31line *{color:${F('greyline') ? 'var(--x31-line)' : 'var(--x31-ink)'}!important}.x31line .x31dot{display:inline-block;box-sizing:border-box;width:10px;height:10px;border-radius:50%;margin-right:8px;background:var(--x31-line);box-shadow:0 0 0 2px rgb(var(--x31-card));animation:x31p 1.6s infinite}@keyframes x31p{50%{opacity:.5}}
.x31grey svg [data-n] circle,.x31grey svg [data-n] path{transition:none!important}`;
}

function run({ which, css: sheet }) {
  if (window.top !== window) return; const F = (...n) => n.includes(which); const q = (s, r = document) => r.querySelector(s); const all = (s, r = document) => [...r.querySelectorAll(s)]; const NS = 'http://www.w3.org/2000/svg';
  const there = (e) => !!e && e.isConnected && e.getClientRects().length > 0; const name = (e) => e.getAttribute('aria-label') || e.textContent.replace(/\s+/g, ' ').trim(); const set = (e, o) => { for (const [k, v] of Object.entries(o)) if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v, 'important'); };
  let mouse = false; let kept = null; let height = 0; let rowsOf = 0; let cover = false; let heldState = false;
  addEventListener('DOMContentLoaded', () => { const st = new CSSStyleSheet(); st.replaceSync(sheet); document.adoptedStyleSheets = [...document.adoptedStyleSheets, st]; });
  const pieces = () => { const top = (re) => all('main a,main button,main summary').find((e) => there(e) && re.test(name(e)) && !e.closest('[data-k="tl-map"],[role="dialog"]')); const pill = (e) => e && (e.closest('details') || e); const bell = top(/^(Bell\b|Since you last looked)/i); const onPage = !!q('[data-k="tl-page"]');
    return { b: [q('nav[aria-label="Tabs"]'), onPage && q('main [data-k="tl-round-now"]')].filter(Boolean), t: onPage ? [pill(top(/: switch project$/)), F('pillstays') ? null : pill(top(/: go to a phase$/)), bell && (bell.closest('.tl-capsule') || bell)].filter(Boolean) : [] }; };
  addEventListener('pointermove', (e) => { mouse = e.pointerType === 'mouse' && [...all('.x31b,.x31t'), ...all('#x8 .bar')].some((x) => { const r = x.getBoundingClientRect(); return e.clientX >= r.x && e.clientX <= r.right && e.clientY >= r.y && e.clientY <= r.bottom; }); }, true);
  // when the buttons are away: the bar's own answer, but for what AC2 keeps
  function away() {
    const bar = q('#x8 .bar'); if (!bar) return false; const menu = q('.tl-pill[open],[data-map-panel][open]'); const now = !!all('[role="dialog"],dialog[open]').find(there); const was = document.documentElement.classList.contains('x31gone');
    if (now) { if (!cover) { cover = true; heldState = was; } if (!F('sheetshows')) return heldState; } else if (cover) { cover = false; bar.classList.remove('back'); return false; }
    if (menu && !F('menufades')) return false; const f = document.activeElement; if (!F('focusfades') && f && f.matches(':focus-visible') && f.closest('.x31b,.x31t,#x8 .bar')) return false; if (mouse && !F('mousefades')) return false;
    if (F('never')) return false; if (F('late')) return bar.classList.contains('back') && scrollY > 400; return bar.classList.contains('back');
  }
  const CARD = () => (matchMedia('(prefers-color-scheme:dark)').matches ? '#1c1c1e' : '#ffffff');
  // the casings: the same shapes, wider, in the card's colour, in a drawing of their own just under the map's
  function casings(svg) {
    let c = svg.previousElementSibling; if (!c || !c.matches('.x31cs')) { c = document.createElementNS(NS, 'svg'); c.setAttribute('class', 'x31cs'); if (!F('casingsheard')) c.setAttribute('aria-hidden', 'true'); svg.before(c); }
    const k = `${svg.childElementCount}|${svg.innerHTML.length}|${CARD()}|${svg.getAttribute('viewBox')}`; if (c.dataset.k31 !== k) { c.dataset.k31 = k; c.replaceChildren(); for (const a of ['width', 'height', 'viewBox']) if (svg.hasAttribute(a)) c.setAttribute(a, svg.getAttribute(a)); const fat = F('thincasing') ? 1 : 2.5; if (!F('nocasings')) for (const e of all('path,line,polyline,polygon,circle,rect', svg)) { const s = getComputedStyle(e); const w = parseFloat(s.strokeWidth) || 0; const stroked = s.stroke !== 'none' && w > 0; const filled = s.fill !== 'none' && !/, 0\)$/.test(s.fill); if ((!stroked && !filled) || (/rect/.test(e.tagName) && !(s.strokeDasharray && s.strokeDasharray !== 'none'))) continue; const x = e.cloneNode(false); for (const a of ['class', 'style', 'id', 'data-n']) x.removeAttribute(a); let up = ''; for (let g = e.parentElement; g && g !== svg; g = g.parentElement) up = `${g.getAttribute('transform') || ''} ${up}`; if (up.trim()) x.setAttribute('transform', `${up} ${e.getAttribute('transform') || ''}`.trim()); const dash = s.strokeDasharray && s.strokeDasharray !== 'none'; const grow = !stroked || dash ? 3 : fat; x.setAttribute('fill', filled ? CARD() : 'none'); x.setAttribute('stroke', CARD()); x.setAttribute('stroke-width', String((stroked ? w : 0) + 2 * grow)); x.setAttribute('stroke-linejoin', 'round'); c.append(x); } }
    const o = svg.getBoundingClientRect(); const r = c.getBoundingClientRect(); const l = (parseFloat(c.style.left) || 0) + o.x - r.x + (F('casingslag') ? 3 : 0); const t = (parseFloat(c.style.top) || 0) + o.y - r.y; if (Math.abs(o.x - r.x) > 0.2 || Math.abs(o.y - r.y) > 0.2) { c.style.left = `${l}px`; c.style.top = `${t}px`; }
  }
  const hue = (c) => { const m = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return { h: Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)), r: m[0], g: m[1], b: m[2] }; };
  function marks(svg, grey) { // the rings, the stronger colours, and the grey by colour
    for (const g of all('[data-n]', svg)) { const cs = all('circle', g); const c = cs.sort((a, b) => a.r.baseVal.value - b.r.baseVal.value)[0]; if (!c) continue; const h = hue(getComputedStyle(c).fill); if (h.h < 41) { if (grey) set(c, { fill: 'var(--x31-line)' }); continue; } const kind = h.b > h.r + 40 ? 'at' : h.g > h.b + 45 && h.r - h.g < 75 ? 'wait' : 'bad'; if (F('noring') && kind !== 'at') continue; const col = grey && kind === 'at' ? '--x31-line' : `--x31-${kind}`; set(c, { stroke: `var(${col})`, 'stroke-width': '1.5px' }); if (grey && kind === 'at') set(c, { fill: 'var(--x31-line)' }); }
    for (const e of all('path,polygon,rect', svg)) { if (e.closest('[data-n]')) continue; const s = getComputedStyle(e); const f = hue(s.fill); if (s.fill !== 'none' && f.b > f.r + 60 && e.getBoundingClientRect().width < 30) set(e, { fill: grey ? 'var(--x31-line)' : F('oldarrow') ? s.fill : 'var(--x31-at)' }); const k = hue(s.stroke); if (s.stroke !== 'none' && s.strokeDasharray !== 'none' && k.b > k.r + 40) set(e, { stroke: 'var(--x31-at)', 'stroke-opacity': '1', opacity: '1' }); }
    for (const e of all('text,tspan', svg)) if (grey) set(e, { fill: 'var(--x31-line)' });
  }
  const isPlan = () => !!all('[data-k="tl-plan-map"]').find(there);
  function layout() {
    const card = all('[data-k="tl-map"]').find(there); const page = q('[data-k="tl-page"]'); if (!page) return; const band = q('[data-k="tl-band"]'); if (!band) return; band.classList.add('x31band');
    let strip = q('.x31strip', band); const svg = card && all('[data-k="tl-branch-map"],[data-k="tl-plan-map"]', card).find(there); const reading = page.classList.contains('reading'); const handle = card && all('button', card).find((b) => /^Show or hide the map/.test(name(b))); const folded = !!card && !!handle && !svg && !reading && !F('blank');
    if (!card || folded) { if (!strip && !F('nostrip')) { strip = document.createElement('i'); strip.className = 'x31strip'; band.prepend(strip); } } else if (strip) strip.remove(); if (!card) return;
    card.classList.add('x31card'); card.classList.toggle('x31grey', reading);
    if (!q(':scope>.x31g', card)) { const g = document.createElement('i'); g.className = 'x31g'; const v = document.createElement('i'); v.className = 'x31v'; for (const e of [v, g]) { e.setAttribute('aria-hidden', 'true'); card.prepend(e); } }
    document.documentElement.classList.toggle('x31solid', !!q('.tl-pill[open]') || !!q('#x8.on')); if (folded) { set(card, { 'border-radius': '20px', position: 'relative' }); return; }
    const col = innerWidth >= 600 && q('.tl-frame') ? q('.tl-frame').getBoundingClientRect() : { x: 0, width: innerWidth }; const br = band.getBoundingClientRect(); let vp = svg && svg.parentElement; while (vp && vp !== card && getComputedStyle(vp).overflowX === 'visible') vp = vp.parentElement;
    if (svg && vp && vp !== card && !reading) { kept = { node: vp, plan: isPlan() }; rowsOf = Math.round((svg.getBoundingClientRect().height - 78) / 40); }
    if (reading && !svg && kept && !F('blank')) { let c = q('.x31kept', card); if (!c) { c = kept.node.cloneNode(true); c.classList.add('x31kept'); card.append(c); } vp = c; for (const e of all('[class*="shim"]', card)) set(e, { display: 'none' }); }
    const map = vp && vp !== card ? q('svg:not(.x31cs)', vp) : null; const down = kept && !kept.plan && rowsOf <= 3 && !F('nodown') ? 28 : 0; const h = map ? map.getBoundingClientRect().height : 0; if (h) height = down + h + 66; if (!height) return; const foot = height + (F('jumps') && reading ? -25 : 0);
    set(card, { position: 'absolute', left: `${col.x - br.x}px`, top: '0px', width: `${col.width}px`, height: `${foot}px`, 'border-radius': F('round') ? '26px' : '0 0 26px 26px', 'z-index': '1' }); set(band, { height: `${foot}px`, 'padding-top': '8px', 'box-sizing': 'border-box' });
    const veil = q(':scope>.x31top', card); if (!veil) { const t = document.createElement('i'); t.className = 'x31top'; t.setAttribute('aria-hidden', 'true'); card.append(t); }
    for (const e of pieces().t) { const row = e.closest('.tl-top') || e.parentElement; set(row, { position: 'relative', 'z-index': '4' }); }
    if (vp && vp !== card) set(vp, { position: 'absolute', left: '0px', right: '0px', width: 'auto', top: `${down}px`, 'max-width': 'none', margin: '0px', 'border-radius': 'inherit' }); if (map) { casings(map); marks(map, reading); }
    if (handle) set(handle, { position: 'absolute', left: 'calc(50% - 22px)', top: `${foot - 22}px`, width: F('widehandle') ? '64px' : '44px', height: '44px', 'z-index': '4' });
    const panel = q('[data-map-panel]', card); if (panel) { set(panel, { position: 'absolute', right: F('underbar') ? '10px' : '52px', top: `${foot - 66}px`, left: 'auto', 'z-index': '5' }); const sm = q('summary', panel); set(sm, { 'min-width': '44px', 'min-height': '44px', color: 'var(--x31-ink)' }); const body = [...panel.children].find((e) => e !== sm); if (body && !F('panelruns')) set(body, { position: 'fixed', top: '60px', bottom: 'auto', right: '12px', 'max-height': `${innerHeight - 60 - 110}px`, 'overflow-y': 'auto', 'z-index': '9' }); }
    // the line at the foot, and what is being read in its place
    const line = all('button,a', card).find((b) => there(b) && b !== handle && !b.closest('[data-map-panel]') && !/^(Clear the selected|Filter)/.test(name(b)) && !b.closest('svg') && b.textContent.trim().length > 4 && !b.matches('.x31say')) || null; const said = reading && !F('blankline') ? (document.body.textContent.match(/As of \d{1,2}:\d\d [ap]m(, checking for anything newer|\. Can.t check[^.]*\.)?/) || [])[0] || `Checking ${(page.dataset.project || '').split('/').pop()}…` : ''; const off = !navigator.onLine && reading; let say = q('.x31say', card); const text = off ? `${(said.match(/^As of [\d:]+ [ap]m/) || [said.replace(/…$/, '')])[0]}. There is no connection. The desk goes on once there is one.` : said;
    const at = { position: 'absolute', left: '16px', right: '104px', top: `${foot - 66}px`, height: '44px', 'min-height': '0px', margin: '0px', padding: '0px', display: 'flex', 'align-items': 'center', 'z-index': '3' }; if (line) { line.classList.add('x31line'); set(line, { ...at, visibility: reading ? 'hidden' : 'visible' }); }
    if (reading && !say) { say = document.createElement('p'); say.className = 'x31say x31line'; say.innerHTML = '<i class="x31dot"></i><span></span>'; card.append(say); } if (say) { if (!reading) say.remove(); else { set(say, { ...at, font: '600 12px/14px system-ui' }); if (q('span', say).textContent !== text) q('span', say).textContent = text; } }
    if (reading && !F('twice')) for (const e of all('main p,main div,main span')) if (!e.closest('[data-k="tl-map"]') && !e.children.length && /^(Checking [\w-]+…|As of \d)/.test(e.textContent.trim())) set(e, { visibility: 'hidden' });
    const pill = all('.tl-pill:not(.proj) summary span').find((e) => /^(Checking|Build|Launch|Discovery|Design)$/.test(e.textContent.trim())); if (pill) { if (!reading) phase = pill.textContent; else if (phase && !F('pillchecks')) { if (pill.textContent !== phase) pill.textContent = phase; set(pill, { color: 'var(--x31-line)' }); } if (!reading && pill.style.color) pill.style.removeProperty('color'); }
  }
  let phase = '';
  // AC7: the plan's own colours, greyed while the desk checks or could not read
  function plan() { const page = q('[data-k="tl-page"]'); if (!page || F('plancolour')) return; const g = page.classList.contains('reading') || !!q('main [data-k="tl-late"],.tl-late') || /Can.t read since/.test(page.textContent); for (const e of all('main *')) { if (e.children.length || !/^(In progress|Waits on you|waits on you)/.test(e.textContent.trim())) continue; if (g) { set(e, { color: 'var(--x31-line)', background: 'transparent' }); e.dataset.x31 = '1'; } else if (e.dataset.x31) { delete e.dataset.x31; e.style.removeProperty('color'); e.style.removeProperty('background'); } } }
  const tick = () => { requestAnimationFrame(tick); if (!document.body || !q('main')) return; try { const p = pieces(); for (const e of p.b) e.classList.add('x31b'); for (const e of p.t) e.classList.add('x31t'); const g = away(); if (document.documentElement.classList.contains('x31gone') !== g) document.documentElement.classList.toggle('x31gone', g); layout(); plan(); } catch (e) { console.error('stand-in 31', e.message); } }; requestAnimationFrame(tick);
}
