// S-028's proof: a small right desk laid over today's in the browser, and one fault of it at a time, so each check is
// seen to pass the one and fail the other before the build exists. Used only when S028_DESK is set ("right", or a
// fault's name); never in a normal run. Its looks are the approved mockup's (docs/design/mockups/needs-you-floating.html).
// Its list of what waits is home's own, read from the desk's home in a frame of its own. Check author. Not a test file.
import { AMBER, RED, GLASS } from './s028-values.mjs';

export const standin = (which) => `(${run.toString()})(${JSON.stringify({ which, css: css() })})`;

function css() {
  const theme = (t) => `--x8-tint:${GLASS[t].sheen},${GLASS[t].tint};--x8-rim:${GLASS[t].rim};--x8-in:${GLASS[t].inner};--x8-out:${GLASS[t].outer};--x8-blur:${GLASS[t].blur};--x8-scrim:${GLASS[t].scrim};--x8-solid:${GLASS[t].solid};--x8-amber:${AMBER.fill[t]};--x8-arc:${AMBER.line[t]};--x8-red:${RED.fill[t]};`;
  return `
:root{${theme('light')}--x8-x1:#1c1d21;--x8-x1s:#36383c;--x8-x2:#5a5c60;--x8-surf:#fff;--x8-sep:#3c3c432e;--x8-ink:#1c1d21;--x8-onink:#fff;--x8-sliver:#1c1d218c;--x8-press:#7878801f;--x8-bad:#c4321f;--x8-badbg:#f9eae9;--x8-wait:#90600a;--x8-acc:#0a6cff;--x8-card:0 0 0 .5px #3c3c4333,0 1px 2px #1c1d2114,0 6px 16px -6px #1c1d2129}
@media (prefers-color-scheme:dark){:root{${theme('dark')}--x8-x1:#f2f2f7;--x8-x1s:#d1d1d6;--x8-x2:#a3a3aa;--x8-surf:#1c1c1e;--x8-sep:#5454589a;--x8-ink:#f2f2f7;--x8-onink:#000;--x8-sliver:#f2f2f78c;--x8-press:#7878803d;--x8-bad:#ff6b5a;--x8-badbg:#ff6b5a2e;--x8-wait:#fcca6f;--x8-card:inset 0 0 0 1px #ffffff1c}}
[data-screen] .tl-pwait,.x8hide{display:none!important}
#x8{position:fixed;inset:0;z-index:900;pointer-events:none;font:400 13px/17px -apple-system,system-ui,sans-serif;color:var(--x8-x1)}
#x8>*{pointer-events:auto}#x8 *{box-sizing:border-box}#x8 button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;text-align:left}
:where(#x8) :where(h2,h3,p,ol){margin:0;padding:0}
.x8g{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:var(--x8-tint);box-shadow:var(--x8-in);backdrop-filter:var(--x8-blur)}
.x8rim::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;background:var(--x8-rim);pointer-events:none;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
#x8 .bar{position:absolute;right:env(safe-area-inset-right,0px);bottom:max(calc(112px + env(safe-area-inset-bottom,0px)),38%);width:44px;height:120px;touch-action:pan-y;z-index:3}
#x8 .bar[hidden]{display:none}
#x8 .face{position:absolute;right:4px;top:8px;width:28px;height:104px;border-radius:14px;box-shadow:var(--x8-out);transition:width .24s,height .24s,top .24s,right .24s}
#x8 .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px}
#x8 .in svg{width:17px;height:17px;fill:currentColor}#x8 .in strong{min-width:20px;height:20px;padding:0 3px;border-radius:10px;text-align:center;font-size:12px;line-height:20px;background:var(--x8-ink);color:var(--x8-onink)}#x8 .in strong:empty{display:none}
#x8 .back .face{width:5px;height:64px;top:28px;right:4px;background:var(--x8-sliver);box-shadow:none}#x8 .back .x8g,#x8 .back .in{display:none}
#x8 .bar:focus{outline:0}#x8 .bar:focus-visible .face{outline:2px solid var(--x8-acc);outline-offset:2px}
#x8 .new{position:absolute;right:38px;top:44px;padding:0 10px;border-radius:16px;white-space:nowrap;font-size:13px;line-height:32px;font-weight:600;background:var(--x8-ink);color:var(--x8-onink);display:none}#x8 .nudge .new{display:block}
#x8 .scrim{position:absolute;inset:0;background:var(--x8-scrim);display:none;z-index:2;touch-action:none}#x8.on .scrim{display:block}
#x8 .panel{position:absolute;z-index:3;top:10px;bottom:12px;right:38px;width:min(calc(100% - 60px),360px);display:flex;flex-direction:column;visibility:hidden;border-radius:28px;box-shadow:var(--x8-out);touch-action:pan-y;transform:translateX(calc(100% + 40px));transition:transform .28s,visibility 0s .28s}
#x8.on .panel{visibility:visible;transform:translateX(var(--dx,0px));transition:transform .4s cubic-bezier(.2,.8,.2,1)}
#x8 .panel>:not(.x8g){position:relative}#x8 .head{padding:14px 60px 8px 18px}#x8 .head h2{margin:0;font-size:18px;line-height:23px;font-weight:700;outline:0}#x8 .head p{margin:0;font-size:13px;line-height:18px;font-weight:500;color:var(--x8-x1)}#x8 .head a{color:var(--x8-x1);display:inline-block;padding:13px 0;margin:-6px 0;line-height:18px}
#x8 .x{position:absolute;right:8px;top:8px;width:44px;height:44px;display:grid;place-items:center}#x8 .x i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--x8-surf);font-style:normal}
#x8 .list{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;margin:0 10px 10px;padding:8px 0 2px;display:flex;flex-direction:column;gap:14px;list-style:none;touch-action:pan-y}
.x8c{flex:none;list-style:none;padding:11px 14px 4px;border-radius:18px;background:var(--x8-surf);box-shadow:var(--x8-card);font:400 13px/17px -apple-system,system-ui,sans-serif;color:var(--x8-x2);margin:0}.x8c *{box-sizing:border-box}
.x8c .e{display:flex;flex-wrap:wrap;align-items:center;gap:0 7px;font-size:12px;line-height:20px}.x8c .n{flex:none;min-width:20px;height:20px;border-radius:50%;text-align:center;font-weight:700;background:var(--x8-ink);color:var(--x8-onink)}.x8c .e b{font-weight:400}
.x8c h3{margin:7px 0 9px;font-size:14px;line-height:18px;font-weight:650;color:var(--x8-x1);overflow-wrap:anywhere}
.x8c .d{border-top:1px solid var(--x8-sep);padding-top:8px}.x8c .d p{margin:0 0 2px;font-size:13px;line-height:17px;font-weight:400;overflow-wrap:anywhere}.x8c .d .id{font-size:12px}.x8c .d .wt{color:var(--x8-wait)}
.x8c .irr{display:inline-block;margin-top:5px;padding:0 7px;border-radius:6px;line-height:19px;color:var(--x8-bad);background:var(--x8-badbg)}
.x8c .a{display:flex;flex-wrap:wrap;gap:0 6px;margin-top:2px}.x8c .a a{min-height:44px;display:grid;align-items:center;text-decoration:none;color:var(--x8-x1)}.x8c .a span{display:block;padding:0 11px;border-radius:17px;font-size:13px;line-height:34px;font-weight:600;white-space:nowrap;background:var(--x8-press)}.x8c .a .main span{background:var(--x8-ink);color:var(--x8-onink)}
#x8 .foot{padding:2px 0 10px;text-align:center}#x8 .foot svg{width:17px;height:17px;fill:currentColor}#x8 .none{list-style:none;padding:8px}#x8 .part{list-style:none;padding:4px 8px;color:var(--x8-x1)}#x8 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.x8line{display:flex;width:100%;min-height:44px;align-items:center;font:inherit;color:inherit;background:none;border:0;padding:0;text-align:left}
.tl-prl:has(.x8c){display:flex!important;flex-direction:column;gap:14px;background:none!important;box-shadow:none!important;border:0!important;padding:0!important;overflow:visible!important}
/* the rest of what floats */
.x8f{background:none!important;box-shadow:var(--x8-out)!important;border-color:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.x8f::before,.x8f::after{display:none!important}.x8f>:not(.x8g):not(.tl-menu):not(.tl-tbadge){position:relative}
.x8g.noblur{backdrop-filter:none}.tl-capsule.x8f .tl-bell{background:none!important;box-shadow:none!important}
/* the rows */
.x8r{position:relative!important;isolation:isolate}.x8r>.x8band{position:absolute;top:0;bottom:0;z-index:-1;pointer-events:none}
.x8r.amber>.x8band{background:var(--x8-amber);box-shadow:inset 0 1px 0 var(--x8-arc),inset 0 -1px 0 var(--x8-arc)}.x8r.red>.x8band{background:var(--x8-red)}
.x8r .x8tag{background:var(--x8-surf)!important}
.x8r.is-centre,.x8r .is-centre{background:none!important}.x8r.is-centre::before,.x8r.is-centre::after{background:none!important}.x8r.is-centre>.x8ring{position:absolute;inset:1px 3px;border-radius:12px;box-shadow:inset 0 0 0 2px var(--x8-acc);pointer-events:none}
@media (prefers-contrast:more){.x8r.amber>.x8band{box-shadow:inset 0 1px 0 var(--x8-wait),inset 0 -1px 0 var(--x8-wait)}.x8r.red>.x8band{box-shadow:inset 0 1px 0 var(--x8-bad),inset 0 -1px 0 var(--x8-bad)}}
@media (forced-colors:active){.x8r>.x8band{background:none!important;box-shadow:none!important;border-block:1px solid CanvasText}}
@supports not (backdrop-filter:blur(1px)){.x8g{background:var(--x8-solid)}}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.x8g{background:var(--x8-solid)!important;backdrop-filter:none!important}#x8 .back .face{background:var(--x8-x1)}}
@media (prefers-reduced-motion:reduce){#x8 *{transition-duration:0s!important;transition-delay:0s!important}}
@media (max-width:379px){#x8 .panel{width:calc(100% - 54px)}#x8 .list{margin-left:8px;margin-right:8px}.x8c .a span{padding:0 9px}}
@media (min-width:600px){#x8{overflow:clip}}`;
}

function run({ which, css: sheet }) {
  if (window.top !== window) return;
  const F = (...n) => n.includes(which);
  const TRAY = '<svg viewBox="0 0 256 256" aria-hidden="true"><path d="M208,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28Zm-4,24v92H179.31a19.86,19.86,0,0,0-14.14,5.86L147,168H109L90.83,149.86A19.86,19.86,0,0,0,76.69,144H52V52Z"/></svg>';
  const q = (s, r = document) => r.querySelector(s); const all = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const place = () => location.hash || '#/'; const ours = () => /^#\/t(\/|$)/.test(place());
  let model = null; let frame = null; let box; let bar; let panel; let list; let open = false; let nudge = 0; let hiddenNew = 0; let known = null; let keepY = 0; let decide = null; let finger = null; let drawn = ''; let listY = 0;

  function read() { // home's own list, as the desk works it out
    const d = frame && frame.contentDocument; const home = d && q('[data-screen="home"]', d); if (!home || !q('[data-k="tl-sentence"], .tl-calm, [data-k="tl-home"]', home)) return null;
    const rows = all('[data-k="tl-priority"] [data-wait]', home).map((li) => ({ id: li.dataset.wait, n: txt(q('.n', li)), p: txt(q('.chip', li)), kind: txt(q('.ev b', li)), code: txt(q('.code', li)), title: txt(q('.q', li)), brings: txt(q('.yield', li)), holds: txt(q('.why > b', li)), wt: txt(q('.tl-wait', li)), irr: txt(q('.tl-irr', li)), acts: all('.acts a', li).map((a) => ({ t: txt(a), h: a.getAttribute('href') })) }));
    const text = txt(home); const parts = [...new Set((text.match(/(Checking [\w-]+…|[\w-]+ can.t be read right now, so it may hold more\.)/g) || []))];
    empty = rows.length ? 0 : empty + 1; if (empty && empty < 8 && model && model.rows.length) return null; // home, drawn part way

    const banner = all('.tl-banner,[data-k^="tl-banner"],[data-k="tl-late"],.tl-late', home).map(txt).filter(Boolean);
    return { rows, parts, banner, more: parts.length > 0, sentence: txt(q('[data-k="tl-sentence"]', home)) };
  }
  const count = () => { const n = model.rows.length; return !n ? (F('zero') ? '0' : '') : n > 99 && !F('hundred') ? '99+' : `${n}${model.more && !F('noplus') ? '+' : ''}`; };
  const label = () => { const n = model.rows.length; return !n ? 'Needs you' : model.more ? `Needs you, ${n} so far, may be more` : `Needs you, ${n} waiting`; };
  const card = (r, i) => {
    const nr = (s) => /not recorded\.?$/.test(s) && !F('notrecorded');
    const lines = [r.brings, r.holds].filter((s) => s && !nr(s)).map((s) => `<p>${esc(s)}</p>`); if (r.wt) lines.push(`<p class="wt">${esc(r.wt)}</p>`);
    const irr = r.irr && !F('noundo') ? `<span class="irr">${esc(r.irr)}</span>` : '';
    return `<li class="x8c" data-wait="${esc(r.id)}"><div class="e"><span class="n">${i + 1}</span><span class="p">${esc(r.p)}</span><b>${esc(r.kind)}</b></div><h3>${esc(r.title)}</h3><div class="d">${F('codefirst') ? `<p class="id">${esc(r.code)}</p>` : ''}${lines.join('')}${irr}${F('codefirst') ? '' : `<p class="id">${esc(r.code)}</p>`}</div><div class="a">${r.acts.map((a, k) => `<a class="${k ? '' : 'main'}" href="${esc(a.h)}"><span>${esc(a.t)}</span></a>`).join('')}</div></li>`;
  };
  const back = (v) => { if (F('neverback')) return; bar.classList.toggle('back', v); };
  function make() {
    const st = new CSSStyleSheet(); st.replaceSync(sheet + (F('nohalo') ? '' : ':root{--x8-halo:#fffc}@media(prefers-color-scheme:dark){:root{--x8-halo:#1c1c1ecc}}#x8 .bar svg,.tl-tabbar svg,[data-k="tl-round-now"] svg{filter:drop-shadow(0 0 1px var(--x8-halo)) drop-shadow(0 0 1px var(--x8-halo))}') + (F('middlefaint') ? '#x8 .mid{color:#7f7f7f66}' : '') + (F('footfaint') ? '#x8 .foot{color:#7f7f7f66}' : '') + (F('smalltitle') ? '.x8c h3{font-size:16px;line-height:21px}' : '') + (F('topwraps') ? '.x8c .e b{flex-basis:100%}' : '') + (F('topcut') ? '.x8c .e{flex-wrap:nowrap}.x8c .e .p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' : '') + (F('kindsplit') ? '.x8c .e b{width:min-content}' : '') + (F('gap') ? '#x8 .list{gap:4px}' : '') + (F('stackgap') ? '.x8c .a a{margin-bottom:6px}' : '') + (F('bigbuttons') ? '.x8c .a span{line-height:44px}' : '') + (F('smalltouch') ? '.x8c .a a{min-height:34px}' : '') + (F('barsize') ? '#x8 .face{width:36px}' : '') + (F('touch') ? '#x8 .bar{width:32px;height:104px}#x8 .face{top:0}' : '') + (F('covers') ? '#x8 .bar{bottom:60px}' : '') + (F('sliverglass') ? '#x8 .back .x8g{display:block}' : '') + (F('sliverfaint') ? ':root{--x8-sliver:#1c1d2130!important}' : '') + (F('glassvalue') ? ':root{--x8-blur:blur(30px) saturate(2.4)!important}' : '') + (F('glassopacity') ? '#x8 .face,.tl-tabbar{opacity:.98}' : '') + (F('contrastglass') ? '@media (prefers-contrast:more){.x8g{background:var(--x8-tint)!important;backdrop-filter:var(--x8-blur)!important}}' : '') + (F('washring') ? '.x8r.is-centre>.x8ring{display:none}.x8r.is-centre>.x8band{background:#eaf2fe}' : '') + (F('motion') ? '@media (prefers-reduced-motion:reduce){#x8 .panel{transition-duration:.4s!important}}' : '') + (F('cut') ? '.x8c h3{white-space:nowrap;overflow:hidden}' : '') + (F('tagbg') ? '.x8r .x8tag{background:var(--x8-badbg)!important}' : '') + (F('dimtext') ? '#x8 .head p{color:#8a8c92}' : '') + (F('noline') ? '.x8r.amber>.x8band{box-shadow:none!important}' : '') + (F('contrastline') ? '@media (prefers-contrast:more){.x8r.red>.x8band{box-shadow:none}}' : '') + (F('forced') ? '@media (forced-colors:active){.x8r>.x8band{border:0}}' : '') + (F('greyfade') ? '.reading .x8band{opacity:.4}' : '') + (F('slow') ? '#x8.on .panel{transition-duration:1.2s}' : '')); document.adoptedStyleSheets = [...document.adoptedStyleSheets, st];
    if (!window.__s028events) { frame = document.createElement('iframe'); frame.src = `${location.pathname}#/t/`; frame.title = ''; frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1; frame.style.cssText = 'position:fixed;left:-900px;top:0;width:390px;height:844px;visibility:hidden;border:0'; document.body.append(frame); }
    box = document.createElement('div'); box.id = 'x8'; box.innerHTML = `<div class="scrim"></div><button class="bar" hidden aria-haspopup="dialog" aria-expanded="false"><span class="new" aria-hidden="true"></span><span class="face x8rim" aria-hidden="true"><i class="x8g"></i><span class="in">${TRAY}<strong></strong></span></span></button><section class="panel x8rim" aria-labelledby="x8h" inert><i class="x8g" aria-hidden="true"></i><div class="head"><h2 id="x8h" tabindex="-1">Needs you</h2><p>Your actions, most important first</p><a href="#/t/needs">Open Needs you</a><button class="x" aria-label="Close"><i>×</i></button></div><ol class="list"></ol></section><p class="sr" role="status"></p>`;
    for (const n of ['touchstart', 'touchmove', 'touchend', 'wheel', 'pointerdown', 'pointermove', 'pointerup']) box.addEventListener(n, (e) => { if (open) e.stopPropagation(); }, { passive: true }); // the desk's own pointer follows a drag
    q('main').after(box); bar = q('.bar', box); panel = q('.panel', box); list = q('.list', box);
    bar.onclick = () => (open ? (F('secondtap') ? 0 : hide()) : show(bar)); q('.scrim', box).onclick = () => F('outside') || hide(); q('.x', box).onclick = () => hide();
    q('.head a', box).onclick = (e) => { e.preventDefault(); hide(false, true); location.hash = '#/t/needs'; };
    panel.addEventListener('click', (e) => {
      const a = e.target.closest('.x8c a'); if (!a) return; e.preventDefault(); const id = a.closest('[data-wait]').dataset.wait;
      if (/Show on timeline/.test(a.textContent)) { const m = a.getAttribute('href').match(/#\/t\/p\/([^/]+)/); hide(false, true); const repo = decodeURIComponent(m[1]); const ev = { 'P-002-criteria-2': `${repo}/gate/queue/P-002-criteria-2.md`, 'P-001-stop-1': `${repo}/stop/queue/P-001-stop-1.md`, 'pr:701': `${repo}/pull request/701` }[id]; location.hash = `#/t/p/${m[1]}${ev ? `/e/${encodeURIComponent(ev)}` : ''}`; return; }
      decide = { href: a.getAttribute('href'), from: place(), y: list.scrollTop, py: keepY, seen: false }; if (F('decidecloses')) { hide(false, true); } location.hash = decide.href;
    });
    bar.addEventListener('pointerenter', (e) => { mouse = e.pointerType === 'mouse' && !F('pointer'); }); bar.addEventListener('pointerleave', () => { mouse = false; });
    let s = null; panel.addEventListener('touchstart', (e) => { const t = e.touches[0]; finger = e.target.closest('.x8c'); s = { x: t.clientX, y: t.clientY, on: null, d: 0 }; }, { passive: true });
    panel.addEventListener('touchmove', (e) => { if (!s) return; const t = e.touches[0]; const dx = t.clientX - s.x; const dy = t.clientY - s.y; if (s.on === null && Math.hypot(dx, dy) > 8) s.on = dx > 0 && dx > Math.abs(dy) * 1.3; if (!s.on) return; if (e.cancelable) e.preventDefault(); s.d = Math.max(0, dx); panel.style.setProperty('--dx', `${s.d}px`); }, { passive: false });
    const end = () => { finger = null; if (s && s.on && s.d > panel.offsetWidth / 3 && !F('noswipe')) hide(); else panel.style.removeProperty('--dx'); s = null; }; panel.addEventListener('touchend', end); panel.addEventListener('touchcancel', end);
    addEventListener('keydown', (e) => { if (!open) return; if (e.key === 'Escape') { if (!F('noescape')) hide(); return; } if (e.key !== 'Tab' || F('notrap')) return; const f = [...all('a,button', panel), ...(F('trapbar') ? [bar] : [])]; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + f.length) % f.length].focus(); });
    addEventListener('popstate', () => { if (Date.now() < noPop) return; if (open && !(history.state && history.state.x8) && !decide) hide(true, true); });
    addEventListener('click', (e) => { const r = e.target.closest && e.target.closest('[data-tonow]'); const n = q('[data-k="tl-now"]'); if (!r || !n) return; quiet = Date.now() + 2500; back(false); if (r.getAttribute('aria-label') === 'Now') scrollBy(0, n.getBoundingClientRect().top - innerHeight / 2); }, true); // on a desk without S-027, its AC10's part
    let lastY = 0; let runY = 0; let rest = 0; let touched = 0; for (const k of ['touchstart', 'touchmove', 'touchend', 'wheel', 'keydown', 'pointerdown']) addEventListener(k, () => { touched = window.__s027.real(); }, { capture: true, passive: true });
    const theirs = () => { const n = window.__s027.real(); if (n - touched > 700 && !F('ownscroll')) return false; if (!F('glide')) touched = n; return true; }; // the owner's scroll: it began with their touch and has not paused; the desk's own, as a read lands, does not count
    addEventListener('scroll', () => { const y = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, scrollY)); const d = y - lastY; lastY = y; if (Math.abs(d) > 150 && !F('jumpback')) { quiet = Date.now() + 600; back(false); clearTimeout(rest); runY = 0; } const own = theirs(); if (open || Date.now() < quiet || !own) return; if (d) holdTo = 0; if (d) runY = Math.sign(d) === Math.sign(runY) ? runY + d : d; if (runY > (F('late') ? 200 : 14) && !nudge && !bar.matches(':focus-visible') && !mouse) { back(true); if (F('tapfull')) bar.style.pointerEvents = 'none'; } if (!F('noup') && (runY < -6 || y < 4)) back(false); clearTimeout(rest); rest = setTimeout(() => { runY = 0; back(false); bar.style.pointerEvents = ''; }, F('rest') ? 3000 : 600); }, { passive: true });
    bar.addEventListener('focus', () => { if (bar.matches(':focus-visible') && !F('focusback')) back(false); });
  }
  let mouse = false; let quiet = 0; let noPop = 0;
  function show(from) {
    if (F('swapfold')) all('details.tl-lv').forEach((d) => { d.open = !d.open; });
    open = true; keepY = scrollY; clearTimeout(nudge); nudge = 0; bar.classList.remove('nudge'); back(false); if (F('barleaves')) bar.hidden = true;
    q('main').inert = true; panel.inert = false; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); if (from) list.scrollTop = 0; box.classList.add('on'); document.documentElement.style.overflow = F('scrolls') ? '' : 'hidden'; bar.setAttribute('aria-expanded', F('expanded') ? 'false' : 'true');
    if (F('oftenslow')) { opens += 1; panel.style.transitionDuration = opens % 3 ? '1.2s' : ''; } if (F('ownread')) fetch('/api/feed?again=1').catch(() => {});
    if (!F('nofocus')) q('#x8h').focus({ preventScroll: true }); if (F('jump')) scrollTo(0, keepY + 3); if (!F('noreload')) sessionStorage.setItem('x8', '1'); if (!(history.state && history.state.x8) && !F('backpage')) history.pushState({ x8: 1 }, '');
  }
  function hide(refocus = true, popped = false) {
    if (!open) return; open = false; holdTo = Date.now() + 1500; for (const ms of [60, 500, 1100]) setTimeout(() => { if (!open) window.dispatchEvent(new Event('scroll')); }, ms); decide = null; box.classList.remove('on'); panel.style.removeProperty('--dx'); if (!F('staysdialog')) { panel.removeAttribute('role'); panel.inert = true; } else setTimeout(() => { panel.removeAttribute('role'); panel.inert = true; }, 900); if (F('shortdialog')) { panel.setAttribute('role', 'dialog'); panel.inert = false; setTimeout(() => { if (!open) { panel.removeAttribute('role'); panel.inert = true; } }, 120); }
    q('main').inert = false; document.documentElement.style.overflow = ''; bar.setAttribute('aria-expanded', 'false'); sessionStorage.removeItem('x8'); const to = F('jump') ? keepY + 3 : keepY; if (Math.abs(scrollY - to) > 0.5) scrollTo({ top: to, behavior: 'instant' }); quiet = Date.now() + 300;
    if (!popped && history.state && history.state.x8) history.back(); if (refocus && !F('norefocus')) bar.focus({ preventScroll: true }); back(false);
  }
  function news(n) { clearTimeout(nudge); back(false); q('.new', box).textContent = `${n} new`; if (!F('nonudge')) bar.classList.add('nudge'); q('[role=status]', box).textContent = F('say') ? 'New' : `${n} new thing${n === 1 ? ' needs' : 's need'} you, ${model.rows.length} in all`; nudge = setTimeout(() => { nudge = 0; bar.classList.remove('nudge'); }, F('nudgelong') ? 9000 : 3000); if (F('opensitself')) show(bar); }

  const WAITS = () => new Set(model ? model.rows.map((r) => r.id) : []);
  function colour(e) { // J2, from what a row carries: its event's id, the state its mark shows, its title
    const id = e.dataset.event || ''; const m = id.match(/^[^/]+\/[^/]+\/([^/]+)\/(.*)$/); if (!m) return null; const [, kind, src] = m; const tag = txt(q('.num', e)) + txt(q('.st', e)); const title = txt(q('.t', e));
    const w = WAITS(); const step = src.replace(/^queue\//, '').replace(/\.md$/, ''); const listed = w.has(step) || (kind === 'pull request' && w.has(`pr:${src}`)) || (/questions\//.test(src) && w.has(`question:${step.replace(/^questions\//, '')}`));
    const filed = Object.entries(window.__s028filed || {}); if (!F('noquestionrow') && filed.some(([n, x]) => (x.sha === id && (F('questionstays') || w.has(`question:${n}`))) || (F('mergeamber') && x.into === id))) return 'amber';
    const mark = q('.mk', e); const waiting = /Waiting (on you|for your decision)/.test(txt(e)) && (!!(mark && /wait/.test(mark.className)) || e.matches('.tl-ev.session')); const failed = !!(mark && /bad/.test(mark.className)) || /\bFailed\b/.test(tag);
    if (F('nolisted') && kind === 'pull request') return null; if (listed || waiting) return 'amber';
    if (F('allfailed') && failed) return 'red'; if (kind === 'check' && /^status-/.test(src) && /^owner-verdict(: |$)/.test(title) && !F('verdict')) return null; if (F('mention') && /owner-verdict/.test(title)) return null; if (F('nodeploy') && kind === 'deploy') return null; if (F('handover') && /failed/i.test(txt(e)) && /^(handover|session start)$/.test(kind)) return 'red'; return (kind === 'check' || kind === 'deploy') && failed ? 'red' : null;
  }
  function asked() { // a waiting question's own words on the commit that asked it, and on the line of what holds it
    const w = WAITS(); for (const [n, x] of Object.entries(window.__s028filed || {})) {
      const on = F('questionstays') || w.has(`question:${n}`); const e = all('[data-event]').find((y) => y.dataset.event === x.sha); const had = e && q('.x8ask', e); if (e && on && !had && !F('noquestionwords')) { const b = document.createElement('span'); b.className = 'x8ask x8tag'; b.textContent = 'Waiting on you'; q('.num', e).after(b); } if (had && !on) had.remove();
      const m = x.into && all('.tl-roll').find((y) => y.dataset.roll === x.into); const said = m && q('.x8ask', m); if (m && on && !said && !F('noquestionline')) { const b = document.createElement('span'); b.className = 'x8ask'; b.textContent = '1 waiting on you · '; (q('span', m) || m).prepend(b); } if (said && !on) said.remove();
    }
  }
  function paint() {
    asked();
    for (const e of all('[data-event]')) {
      let c = F('norows') ? null : colour(e); if (c && !e.classList.contains('x8r')) { const b = document.createElement('i'); b.className = 'x8band'; const g = document.createElement('i'); g.className = 'x8ring'; e.prepend(b); e.append(g); e.classList.add('x8r'); if (F('movewords')) e.style.paddingLeft = '12px'; }
      if (!c && e.classList.contains('x8r')) { e.classList.remove('x8r', 'amber', 'red'); all(':scope>.x8band,:scope>.x8ring', e).forEach((x) => x.remove()); }
      if (c) { e.classList.toggle('amber', c === 'amber'); e.classList.toggle('red', c === 'red'); for (const x of all('.num ~ .st *,.st *', e)) if (/^(Failed|Waiting on you|Waiting for your decision)$/.test(txt(x))) x.classList.add('x8tag'); const r = e.getBoundingClientRect(); const col = innerWidth >= 600 && q('.tl-frame') ? q('.tl-frame').getBoundingClientRect() : { left: 0, right: innerWidth }; const b = q(':scope>.x8band', e); const l = `${Math.round((F('indent') ? 16 : 0) + col.left - r.left)}px`; const w = `${Math.round(col.right - col.left - (F('indent') ? 32 : 0))}px`; if (b.style.left !== l || b.style.width !== w) { b.style.left = l; b.style.width = w; } }
    }
    for (const e of all('.tl-roll,[data-roll]')) { const t = e.tagName === 'DETAILS' ? q('summary', e) : e; if (!t || t.dataset.x8 || F('rollwords')) continue; const ev = window.__s028events || []; const own = (e.closest('[data-event]') || {}).dataset; const inside = own ? ev.filter((x) => x.rolls_into === own.event && !x.waits_on_owner) : []; t.dataset.x8 = '1'; if (/checks passed/.test(txt(t))) { const n = inside.filter((x) => x.state === 'failed' && x.kind !== 'check').length; if (n && !/failed/.test(txt(t)) && !F('hidefail')) { const b = document.createElement('span'); b.textContent = ` · ${n} failed`; (q('span', t) || t).append(b); } } else { const bad = inside.filter((x) => x.state === 'failed').length; const wait = inside.filter((x) => x.waits_on_owner).length; const s = wait ? `${wait} waiting on you · ` : bad ? `${bad} failed · ` : ''; if (s) { const b = document.createElement('span'); b.textContent = s; const at = q('span', t) || t; at.prepend(b); } } }
  }
  function glass() {
    if (F('oldtabs')) return; for (const e of all(F('noquestion') ? '.tl-tabbar,.tl-circ,.tl-capsule,[data-tonow],.tl-pill>summary,main .tl-bell' : '.tl-tabbar,.tl-circ,.tl-capsule,[data-k="tl-round-now"],[data-tonow],.tl-pill>summary,main .tl-bell,.tl-hh .tl-qbtn')) if (!q(':scope>.x8g', e)) { if (e.closest('.tl-sheet,[role=dialog]') || (e.matches('.tl-bell') && e.closest('.tl-capsule'))) continue; e.classList.add('x8f'); if (e.matches('.tl-capsule')) e.style.borderRadius = '22px'; if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; const g = document.createElement('i'); g.className = `x8g x8rim${e.matches('.tl-tabbar,[data-k="tl-round-now"],[data-tonow]') || F('topblur') ? '' : ' noblur'}`; g.setAttribute('aria-hidden', 'true'); e.prepend(g); }
  }
  function home() { // AC6
    const s = q('[data-screen="home"]:not(#x) [data-k="tl-sentence"]'); if (!s || !model) return; const h = q('[data-k="tl-priority"]'); if (h && !F('homecards')) { h.classList.add('x8hide'); const t = h.previousElementSibling; if (t && /H2/.test(t.tagName)) t.classList.add('x8hide'); } else if (h) h.style.setProperty('display', 'block', 'important');
    const said = F('startattop') ? model.sentence : model.sentence.replace(/ ?Start at the top\./, ''); if (/things? needs? you/.test(said) && txt(s) !== said.trim()) { s.innerHTML = `<button class="x8line" type="button" aria-haspopup="dialog">${esc(said.trim())}</button>`; q('button', s).onclick = () => F('lineonly') || show(null); }
  }
  let ptr = ''; let holdTo = 0; const holdPointer = () => { const c = q('main .tl-centre'); if (!c) return; if (ptr && c.style.top !== ptr) c.style.top = ptr; }; // a redraw leaves it unplaced until the page next scrolls
  function tick() {
if (open || Date.now() < holdTo) holdPointer(); else { const c = q('main .tl-centre'); if (c && c.style.top) ptr = c.style.top; }
    if (!document.body || !q('main')) return; if (!box) make(); if (window.__s028events) { box.hidden = true; box.style.display = 'none'; glass(); paint(); return; } const m = read(); if (m && (m.rows.length || model || true)) { const had = model; model = m; const ids = m.rows.map((r) => r.id);
      if (!m.more || F('plusnew')) { if (known) { const fresh = ids.filter((i) => !known.has(i)); if (fresh.length) { if (document.hidden) hiddenNew = F('hiddennew') ? 0 : hiddenNew + fresh.length; else news(fresh.length); } } if (!known || ids.some((i) => !known.has(i)) || ids.length !== known.size) known = new Set(ids); } }
    if (hiddenNew && !document.hidden && model) { news(hiddenNew); hiddenNew = 0; }
    if (!ours()) { box.style.display = 'none'; return; } box.style.display = ''; if (!model) return;
    const dlg = all('[role="dialog"]').find((d) => d !== panel && d.getClientRects().length); const hrefs = new Set(model.rows.flatMap((r) => r.acts.slice(0, 1).map((a) => a.h))); const deciding = !!dlg && hrefs.has(place());
    if (decide) { if (deciding) { decide.seen = true; box.style.zIndex = 1; panel.style.visibility = 'visible'; panel.inert = true; panel.removeAttribute('role'); q('main').inert = false; } else if (decide.seen) { const d = decide; decide = null; box.style.zIndex = ''; panel.style.visibility = ''; noPop = Date.now() + 700; if (F('sheetpage')) d.from = '#/t/p/shumpmaster%2FService-Desk'; if (place() !== d.from) location.replace(d.from); setTimeout(() => { if (open && !(history.state && history.state.x8)) history.pushState({ x8: 1 }, ''); }, 300); panel.inert = false; panel.setAttribute('role', 'dialog'); q('main').inert = true; keepY = d.py; list.scrollTop = F('decidetop') ? 0 : d.y; setTimeout(() => scrollTo(0, d.py), 100); } }
    const gone = (place().startsWith('#/t/needs') && !F('onneeds')) || (deciding && !F('oversheet')) || (dlg && !deciding && F('sheets')) || (!model.rows.length && !model.more && !F('whennone')); if (!F('barleaves') || !open) { if (bar.hidden !== gone) bar.hidden = gone; }
    if (!F('nobar')) { const c = count(); if (q('strong', bar).textContent !== c) q('strong', bar).textContent = c; if (bar.getAttribute('aria-label') !== label()) bar.setAttribute('aria-label', F('name') ? 'Open' : label()); } else bar.hidden = true;
    const tb = q('main .tl-tbadge'); if (tb && !F('badgeapart') && txt(tb) !== count()) { tb.textContent = count(); } const tl = q('main [data-k="tl-tab-needs"]'); if (tl && (model.more || tl.dataset.x8n) && tl.getAttribute('aria-label') !== label()) { tl.dataset.x8n = '1'; tl.setAttribute('aria-label', label()); } // S-027 AC6's part
    const h = `Needs you ${count()}`.trim(); if (txt(q('#x8h')) !== h) q('#x8h').textContent = h;
    const rows = F('oneless') ? model.rows.slice(0, -1) : F('order') ? [...model.rows].reverse() : F('oneproject') ? model.rows.filter((r) => r.p === 'Service-Desk') : model.rows;
    const next = [...(F('nobanner') ? [] : model.banner.map((b) => `<li class="part">${esc(b)}</li>`)), ...(F('noparts') ? [] : model.parts.map((p) => `<li class="part">${esc(p)}</li>`)), ...rows.map(card)].join('') || '<li class="none">Nothing needs you.</li>';
    if (next !== drawn) { drawn = next; const mark = F('fingermoves') ? null : (finger && finger.dataset.wait) || (() => { const t = list.getBoundingClientRect().top; const c = all('.x8c', list).find((x) => x.getBoundingClientRect().bottom > t + 20); return c && c.dataset.wait; })(); const at = mark && q(`[data-wait="${CSS.escape(mark)}"]`, list); if (at) markY = at.getBoundingClientRect().top; const y = markY; const keep = list.scrollTop; const icon = (c) => (F('texticon') ? '' : `<li class="foot ${c}" aria-hidden="true">${TRAY}</li>`); const mid = F('midicon') || F('middlefaint') ? next.replace(/(<\/li>)(?=<li[^>]*>)/g, ((k) => (m) => ((k += 1) === 4 ? `${m}${icon('mid')}` : m))(0)) : next; list.innerHTML = mid + icon('end'); list.scrollTop = keep; const to = mark && q(`[data-wait="${CSS.escape(mark)}"]`, list); if (to) list.scrollTop += to.getBoundingClientRect().top - y; if (F('closesonread') && open) hide(); }
    if (!open && !decide && !openedOnce && (model.rows.length || !model.more)) { openedOnce = true; if (sessionStorage.getItem('x8') === '1' && model.rows.length) show(null); }
    if (F('backpage') && !open) { /* Back leaves the page */ }
    const nav = q('main .tl-tabbar'); const rb = q('main [data-k="tl-round-now"]'); if (nav && rb && !F('order2') && nav.compareDocumentPosition(rb) & 4) nav.before(rb);
    home(); glass(); paint();
if (place().startsWith('#/t/needs') && !F('needsold')) for (const li of all('main .tl-prl-row[data-wait],main .x8c[data-wait]')) { const i = model.rows.findIndex((r) => r.id === li.dataset.wait); if (i >= 0 && !(li.matches('.x8c') && txt(q('.n', li)) === String(i + 1))) { const box2 = document.createElement('ol'); box2.innerHTML = card(model.rows[i], i); li.replaceWith(box2.firstChild); } }
  }
  let opens = 0; let empty = 0; let markY = 0; let openedOnce = false; if (F('rereadmoves')) { const f0 = window.fetch; window.fetch = (...a) => f0(...a).then((r) => { if (/api\/poll/.test(String(a[0].url || a[0])) && bar) { back(true); setTimeout(() => back(false), 4000); } return r; }); }
  addEventListener('hashchange', () => { if (F('jumpback')) return; quiet = Date.now() + 900; if (bar) back(false); });
  const st0 = window.setInterval; st0(() => { try { tick(); } catch (e) { console.error('stand-in', e.message); } }, 40);
}

// The tokens a right library would gain, for the proof alone: none on the desk under test.
export const addedTokens = (d = process.env.S028_DESK) => (d && d !== 'notokens' ? Object.keys(GLASS.light).map((k) => ({ name: `glass-${k}`, value: { light: GLASS.light[k], dark: k === 'blur' && d === 'badtoken' ? 'blur(9px)' : GLASS.dark[k] } })) : []);
