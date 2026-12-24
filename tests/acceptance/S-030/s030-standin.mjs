// S-030's proof: today's map code with S-030's looks laid over it as the browser loads it, and one fault of it at a time,
// so each check is seen to pass the one and fail the other before the build exists. Used only when S030_DESK is set
// ("right", or a fault's name). It works nothing out: which pull request a mark belongs to is told it by the test, from
// the sample's own making (window.__s030). Check author. Not a test file, and no design for the build.
const F = "const S30 = globalThis.__s030; const F = (...k) => k.includes(S30.which); const idOf = (e) => String(e.id).replace(/^[^/]+\\/[^/]+/, '');\n";
const swap = (s, a, b, file) => { if (s.split(a).length !== 2) throw new Error(`the stand-in no longer fits ${file} at: ${a.slice(0, 90)}`); return s.replace(a, () => b); };

export function patched(file, text) {
  if (file === 'tl-page.js') return swap(text, '  const mapBaseV = mapBase({', '  globalThis.__s030grey = asOf !== null;\n  const mapBaseV = mapBase({', file);
  if (file !== 'tl-map.js') return text;
  let s = text; const r = (a, b) => { s = swap(s, a, b, file); };
  r("const BAD = new Set(['failed', 'stopped']);", `const BAD = new Set(['failed', 'stopped']);\n${F}`);
  // the lanes, as told; an inner merge's only once the page is no longer greyed
  r("const sig = `${plan ? 'p' : 'b'}|", "const sig = `${globalThis.__s030grey}|${plan ? 'p' : 'b'}|");
  r("return { e, t: x.row.time, lane: sprint, main: e.kind === 'merge', holders: [String(pn), ...x.holders] };", `const k = S30.truth[idOf(e)] || {}; const grey = globalThis.__s030grey && !F('early');
    let pr = k.inner && (grey || F('innermain')) ? null : k.pr; if (F('nolanes')) pr = sprint ? 710 : null; if (F('guess') && k.none) pr = 711; if (F('both') && k.both) pr = 711; if (F('second') && pr === 713 && k.inner) pr = 714; if (F('hand') && k.hand && !grey) pr = 713; if (F('reviewmain') && k.review) pr = null; if (F('nomergealone') && pr === 723 && pn === 3) pr = null; if (F('kappa') && pr === 721 && pn === 3) pr = null; if (F('deploylane') && k.deploy) pr = k.deploy; if (F('statusmain') && k.status) pr = null;
    const main = e.kind === 'merge' && !(k.inner && pr) && !(F('mergeup') && pr === 712);
    return { e, t: x.row.time, lane: pr ? (F('split') && e.kind === 'pull request' ? 'pp:' : 'pr:') + pr : null, main, holders: [String(pn), ...x.holders] };`);
  r("    const r = levels.get(num);\n    return { label: num, title: r ? r.title : NR, code: r ? r.code : null };", "    const p = S30.pulls[Number(num.slice(3))]; return { label: p.sprint && !F('nosprint') ? p.sprint : null, title: F('branchname') ? p.branch : p.title, code: `#${p.number}${p.word && !F('noword') ? ` ${p.word}` : ''}` };");
  r("if (e.kind === 'pull request') { const k = prOf(e.source); return k != null ? `pr:${k}` : null; }", "const told = S30.inner[String(e.id).split('/merge/')[1]]; if (told && !F('innermain')) return `pr:${told}`;\n    if (e.kind === 'pull request') { const k = prOf(e.source); return k != null ? `pr:${k}` : null; }");
  r("return { e, t: x.row.time, lane, main: e.kind === 'merge' || lane == null, holders: [...x.holders] };", "return { e, t: x.row.time, lane, main: (e.kind === 'merge' && !S30.inner[String(e.id).split('/merge/')[1]]) || lane == null, holders: [...x.holders] };");
  r("return b ? { label: null, title: b, code: `#${k}` }", "return b ? { label: null, title: F('titleplain') ? 'Plain sample branch' : b, code: `#${k}` }");
  r("words.length > 22 ? `${words.slice(0, 21).trimEnd()}…`", "words.length > (F('cut30') ? 30 : 22) ? `${words.slice(0, F('cut30') ? 29 : 21).trimEnd()}…`");
  r('order.forEach((s, i) => { s.x = pad + i * dx; });', "order.forEach((s, i) => { s.x = pad + i * (F('closer') ? 26 : dx); });");
  r('    while (busy[k] !== undefined && busy[k] > l.a - 16) k += 1;', "    while (busy[k] !== undefined && busy[k] > l.a - 16 && !F('onerow') && !(F('cap') && k >= 2)) k += 1; if (F('norows')) k = lanes.indexOf(l) + 1;");
  r('  const [ym, h] = [Math.max(', "  const [ym, h] = F('phaseheight') ? [own.ym, own.h] : [Math.max(");
  r('    Object.assign(b, { ym, h, own, all: drawn });', "    if (F('phaseheight')) { for (const x of [...b.stations, ...b.lanes]) x.y -= b.dy; b.dy = 0; Object.assign(b, { own, all: drawn }); } else Object.assign(b, { ym, h, own, all: drawn });");
  // "Only what was merged" goes by the kind, not by the place
  r("if (cut === 'main') return onMain === true;", "if (cut === 'main') return onMain === true || (e.kind === 'merge' && !!S30.truth[idOf(e)] && !F('cutplace'));");
  r('    for (const l of b.lanes) {\n      const off', "    for (const l of b.lanes) {\n      if (F('broken') && l.key === 'pr:711') { l.x1 = l.x0 + 40; }\n      const off");
  r('      labels.push(laneText(l, off));', "      if (F('opendown') && !l.ss.some((x) => x.main)) paths.push(n('path', { class: cls, d: `M${l.x1} ${l.y} C${l.x1 + 15} ${l.y} ${l.x1 + 15} ${ym} ${l.x1 + 30} ${ym}` }));\n      labels.push(laneText(l, off)); if (F('twonames')) labels.push(laneText(l, off));");
  r("n('title', {}, [l.label, words, l.code].filter(Boolean).join(' ')),", "n('title', {}, F('nowhole') ? [short, l.code].join(' ') : [l.label, words, l.code].filter(Boolean).join(' ')),");
  // where room is short: the title first, the number last
  r('  if (code) code.textContent = \'\';', "  if (code && F('numberfirst')) code.textContent = '';");
  r("const order = [parts.find((c) => c.nodeType === 3), parts.find((c) => cls(c) === 'no')].filter(Boolean);", "const order = [parts.find((c) => c.nodeType === 3), parts.find((c) => cls(c) === 'no'), code].filter(Boolean);");
  // a name beside no button is cut to its room too, where today it is hidden
  r('const lo = Math.max(t.x0, Math.min(view.left + 4, t.x1 - t.w));', "const lo = Math.max(t.x0, F('hidename') ? Math.min(view.left + 4, t.x1 - t.w) : view.left + 4);");
  r("if (beside && x + w > right + 0.5) w =", "if ((beside || !F('hidename')) && x + w > right + 0.5) w =");
  r("if (xs2[i] == null) {", "{ const v = F('namestays') || (spec[i].x1 > -tx && spec[i].x0 < -tx + width) ? '' : 'hidden'; if (t.style.visibility !== v) t.style.visibility = v; }\n        if (F('nonames') && width < 340) { t.classList.add('nr'); return; }\n        if (F('over') && xs2[i] == null) { t.classList.remove('nr'); t.setAttribute('x', String(Math.max(spec[i].x0, -tx + 4))); return; }\n        if (xs2[i] == null) {");
  r("arw.setAttribute('transform', seen ? `translate(${x} ${(Number.isFinite(y) ? y : 0) - 17})` : 'translate(-99 0)');", "const lane = g && !F('arrowdown') && Math.abs(y - Number((svg.querySelector('.g.main').getAttribute('d').match(/^M0 ([\\d.]+)/) || [])[1])) > 2; arw.setAttribute('transform', seen ? (lane ? `translate(${x} ${y + (F('arrowfar') ? 24 : 17)}) scale(1 ${F('arrowturn') ? 1 : -1})` : `translate(${x} ${(Number.isFinite(y) ? y : 0) - 17})`) : 'translate(-99 0)');\n      for (const li of card.querySelectorAll('.tl-br li[data-a]')) { const near = Number(li.dataset.b) > -tx && Number(li.dataset.a) < -tx + width; const off = li.querySelector('[aria-checked=\"false\"]'); const d = near || (off && !F('offgone')) || globalThis.__s030all || F('all') ? (F('onehidden') && card.querySelectorAll('.tl-br li[data-a]').length === 1 ? 'none' : '') : 'none'; if (li.style.display !== d) li.style.display = d; }");
  // the switches: main, the lanes on the screen, the rest behind "List all"
  r('...mm.base.lanes.map((l) => ({ key: l.key,', "...[...mm.base.lanes].sort((a, b) => (F('oldest') ? 1 : -1) * (a.ss[a.ss.length - 1].x - b.ss[b.ss.length - 1].x)).map((l) => ({ a: l.x0, b: Math.max(...l.ss.map((q) => q.x)), key: l.key,");
  r('title: l.title, sub: [l.label, l.code]', "title: F('shortswitch') ? l.short : l.title, sub: [l.label, l.code]");
  r("return n('li', {}, n('span', { class: 't' }", "return n('li', l.a === undefined ? {} : { 'data-a': String(l.a), 'data-b': String(l.b) }, n('span', { class: 't' }");
  r("      n('p', {}, MAP_WORDS.branchNote))];", "      F('onehidden') && mm.base.lanes.length === 1 ? null : n('button', { type: 'button', 'data-s030-all': 'yes' }, `List all ${mm.base.lanes.length + (F('countmain') ? 1 : 0)} branches`),\n      F('nonote') ? null : n('p', {}, `${S30.none} more pull requests belong to no milestone. Their rows are in the list.`),\n      n('p', {}, MAP_WORDS.branchNote))];");
  r("  doc.addEventListener('click', (e) => {\n    const t =", "  doc.addEventListener('click', (e) => {\n    if (e.target.closest && e.target.closest('[data-s030-all]')) { globalThis.__s030all = true; later(); return; }\n    const t =");
  // a switch hides the lane's marks and rows
  r("const laneKey = (e) => (onMain.has(e.id) ? 'main'", "const laneKey = (e) => (F('mainall') && e.kind === 'merge' ? 'main' : onMain.has(e.id) ? 'main'");
  return s;
}
const LOOK = (f) => `
:root{--s30:#6b6d71;--s30d:#5a5c60;--s30m:#3a3b40;--s30n:#5a5c60}@media(prefers-color-scheme:dark){:root{--s30:#98989f;--s30d:#98989f;--s30m:#d1d1d6;--s30n:#aeaeb4}}
.tl-bm .g{stroke:${f('pale') ? 'var(--map-lane)' : 'var(--s30)'}!important;stroke-width:${f('thick') ? 3 : 2}!important}.tl-bm .g.main{stroke:${f('palemain') ? 'var(--map-main)' : 'var(--s30)'}!important;stroke-width:${f('mainthin') ? 2 : 3}!important}
.tl-pm .past{stroke:${f('palepast') ? 'var(--map-main)' : 'var(--s30)'}!important;stroke-width:3!important}
.tl-bm .st:not(.wait):not(.bad):not(.now) .dot{fill:${f('paledots') ? 'var(--map-dot)' : 'var(--s30d)'}!important}.tl-bm .st.main:not(.wait):not(.bad):not(.now) .dot{fill:${f('mergedots') ? 'var(--s30d)' : 'var(--s30m)'}!important}
${f('greywait') ? '.tl-bm .st.wait .dot,.tl-bm .st.bad .dot,.tl-bm .st.now .dot,.tl-bm .st.wait .disc,.tl-bm .st.now .disc{fill:var(--s30d)!important}' : ''}
.tl-bm .lb .cd{fill:${f('blacknumber') ? 'inherit' : f('palenumber') ? 'var(--s30)' : 'var(--s30n)'}}
${f('chipright') ? '' : '.tl-mchip{right:auto!important;left:46px!important}'}`;
export async function install(context, told) {
  const f = (...k) => k.includes(told.which);
  await context.addInitScript((x) => { window.__s030 = x.told; const st = new CSSStyleSheet(); st.replaceSync(x.css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, st]; /* the page refuses a style element */ if (x.told.which === 'pointerslides') { let was = 0; let at = null; let hold = 0; const f = () => { requestAnimationFrame(f); const m = document.querySelector('[data-k="tl-branch-map"]'); const h = m ? m.getBoundingClientRect().height : 0; if (was && h > was + 1 && at) hold = 300; if (hold) { hold -= 1; const row = [...document.querySelectorAll('[data-row]')].find((q) => q.dataset.row === at.n); if (row && Math.abs(row.getBoundingClientRect().y - at.y) > 0.5) scrollBy({ top: row.getBoundingClientRect().y - at.y, behavior: 'instant' }); if (h) was = h; return; } if (h) was = h; const c = document.querySelector('.is-centre'); const r = c && c.closest('[data-row]'); at = r ? { n: r.dataset.row, y: r.getBoundingClientRect().y } : at; }; for (const k of ['touchstart', 'wheel', 'click', 'hashchange']) addEventListener(k, () => { hold = 0; }, true); requestAnimationFrame(f); } // the row stays, and the pointer slides off it
    else if (x.told.which !== 'rowjumps') { let was = 0; let more = 0; const f = () => { requestAnimationFrame(f); const m = document.querySelector('[data-k="tl-branch-map"]'); const h = m ? m.offsetHeight || m.getBoundingClientRect().height : 0; if (was && h > was + 1) more += h - was; if (h) was = h; for (const e of document.querySelectorAll('[data-k="tl-map"],[data-k="tl-band"]')) if (!e.at30) { e.at30 = true; const own = e.getBoundingClientRect.bind(e); e.getBoundingClientRect = () => { const q = own(); return new DOMRect(q.x, q.y, q.width, q.height - more); }; } }; if (x.told.which !== 'pointerstuck') for (const k of ['touchstart', 'wheel', 'click', 'hashchange']) addEventListener(k, () => { more = 0; }, true); requestAnimationFrame(f); } // as the map grows, the row and the pointer both stay, until the owner's next touch: the desk is told the card's old foot
  }, { told, css: LOOK(f) });
  await context.route(/\/lib\/tl-(map|page)\.js(\?.*)?$/, async (route) => { const res = await route.fetch(); const file = new URL(route.request().url()).pathname.split('/').pop(); await route.fulfill({ response: res, body: patched(file, await res.text()) }); });
}
