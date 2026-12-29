// table.mjs <rows.jsonl> [--each] [--tasks]: where the wait goes. The page's main thread is looked at every 0.25 ms from app.js having arrived to the
// rows showing: idle or not, the innermost thing the browser says it does, and the call path of the profile's nearest sample. What has no name says "not known".
import fs from 'node:fs'; import { read, J } from './trace.mjs';
const LAYOUT = /^(Layout|UpdateLayoutTree|PrePaint|Paint|Layerize|Commit|UpdateLayer|UpdateLayerTree|HitTest|IntersectionObserverController::computeIntersections|RasterTask|Document::.*Style.*|LocalFrameView::.*|ScheduledActionSendBeginMainFrame)$/; const CODE = /^(V8\.(Compile|Parse|PreParse|OffThread|Finaliz|Maglev|Bytecode|Mark|Sparkplug|Baseline|Turbo|Optimiz|StackGuard|HandleInterrupts)|v8\.(compile|parse|produce))/; const GC = /GC|Scaveng/;
const big = (e) => e.name === 'Receive mojo message' && /DevToolsSession/.test(e.args.chrome_mojo_event_info?.mojo_interface_tag || '');
const STEP = 0.25;
export function where(o) {
  const r = read(o); const from = r.app.e; const to = o.first; const sum = {}; const draws = []; const parts = []; const files = {};
  const stack = []; let i = 0; let s = 0; let last = null; const add = (k) => { sum[k] = (sum[k] || 0) + STEP; if (last && last.k === k) last.z += STEP; else { last = { k, a: now, z: now + STEP }; parts.push(last); } }; let now = from; let drawNow = null; let gapAt = null;
  for (; now < to; now += STEP) {
    while (i < r.main.length && r.main[i].a <= now) { stack.push(r.main[i]); i += 1; } for (let k = stack.length - 1; k >= 0; k -= 1) if (stack[k].z <= now) stack.splice(k, 1);
    while (s + 1 < r.samples.length && r.samples[s + 1].ms <= now) s += 1; const near = r.samples[s]; const path = near && Math.abs(near.ms - now) < 30 ? near.path : [];
    if (!stack.length) { gapAt ??= now; add('idle'); drawNow = null; continue; } gapAt = null;
    const has = (fn, src) => path.some((n) => (!fn || n.fn.replace(/\d+$/, '') === fn) && (!src || n.src === src)); const own = path.find((n) => n.src && n.src !== 'browser'); const inDesk = path.some((n) => /\.js$/.test(n.src)); const inner = stack.findLast((e) => LAYOUT.test(e.name) || CODE.test(e.name) || GC.test(e.name)); const kind = inner ? (LAYOUT.test(inner.name) ? 'layout' : GC.test(inner.name) ? 'gc' : 'code') : null;
    if (own) files[own.src] = (files[own.src] || 0) + STEP;
    // which drawing this is, and who asked for it
    const drawing = has('draw', 'sandbox.js'); if (drawing) { const task = stack[0]; if (!drawNow || drawNow.task !== task) { drawNow = { task, a: now, ms: 0, layout: 0, code: 0, model: 0, by: has('setChanged') ? 'the list has been read' : has('boot') ? 'the desk starts' : path.filter((n) => /\.js$/.test(n.src)).slice(-1).map((n) => `${n.fn} ${n.src}`)[0] || '?' }; draws.push(drawNow); } drawNow.ms += STEP; if (kind === 'layout') drawNow.layout += STEP; if (kind === 'code') drawNow.code += STEP; }
    const n = draws.length; const at = path.findIndex((x) => x.fn.replace(/\d+$/, '') === 'draw' && x.src === 'sandbox.js'); const under = at < 0 ? [] : path.slice(0, at); const did = (fn, src) => under.some((x) => x.fn.replace(/\d+$/, '') === fn && (!src || x.src === src));
    if (!inDesk && (stack.some(big) || path.some((x) => ['pay', 'known', 'from64', 'start', 'open', 'mark', 'transform', 'flush', 'note', 'timed'].includes(x.fn) && !x.src))) { add(has('pay') ? 'the unpacking a phone would do itself' : 'the measuring tool: its lent opener and its questions'); continue; }
    if (path[0] && !path[0].src && path[0].fn !== '(root)' && path[0].fn !== '(program)' && path[0].fn !== '(idle)' && path[0].fn !== '(garbage collector)' && !inDesk) { add('the measuring tool: its lent opener and its questions'); continue; }
    if (kind === 'gc' || path[0]?.fn === '(garbage collector)') { add('clearing memory'); continue; }
    if (kind === 'layout') { add(drawing ? `drawing ${n}: sizes, asked for by the desk` : 'sizes and painting, by the browser'); continue; }
    if (drawing) { add(kind === 'code' ? `drawing ${n}: reading and starting code` : did('show', 'sandbox.js') || did('restorePlace', 'timeline.js') || did('domOf', 'timeline.js') || did('carryMark', 'timeline.js') ? `drawing ${n}: making and placing the page` : `drawing ${n}: working out what to show`); continue; }
    if (kind === 'code' || stack.some((e) => e.name === 'v8.evaluateModule') || has('__init') || has('import_') ) { add('reading and starting the code'); continue; }
    if (path.some((x) => ['lib/ready.js', 'lib/readyset.js'].includes(x.src))) { add('opening, checking and reading the list'); continue; }
    if (inDesk) { add('the desk\'s other work'); continue; }
    add(stack.length === 1 || path[0]?.src === 'browser' || !path.length ? 'the browser\'s own' : 'not known');
  }
  // each idle gap: what ends it
  const gaps = parts.filter((p) => p.k === 'idle' && p.z - p.a >= 8).map((p) => { const next = r.main.find((e) => e.a >= p.z - 0.5 && e.name !== 'RunTask'); const tag = next && (next.args.chrome_mojo_event_info?.watcher_notify_interface_tag || next.args.chrome_mojo_event_info?.mojo_interface_tag || next.args.src_func || next.name); return { a: p.a - from, ms: p.z - p.a, ended: tag }; });
  return { o, from, to, wait: to - from, sum, draws, parts, gaps, files, r };
}
if (process.argv[1].endsWith('table.mjs')) {
  const file = process.argv[2] || `${J}/out/rec.jsonl`; const all = fs.readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse).filter((x) => x.traced); const by = {};
  for (const o of all) { const w = where(o); (by[o.name] ||= []).push(w); if (process.argv.includes('--each')) { console.log(`\n${o.name} at ${o.at}: app.js in ${Math.round(w.from)}, rows ${Math.round(w.to)}, wait ${Math.round(w.wait)}, load ${o.load}`); for (const d of w.draws) console.log(`   drawing at +${Math.round(d.a - w.from)} took ${Math.round(d.ms)} (sizes ${Math.round(d.layout)}, code ${Math.round(d.code)}): ${d.by}`); console.log('   gaps: ' + w.gaps.map((g) => `+${Math.round(g.a)} ${Math.round(g.ms)} ms, ended by ${g.ended}`).join('; ')); }
    if (process.argv.includes('--tasks')) { let c = null; const out = []; for (const p of w.parts) { if (c && (p.k === c.k || p.z - p.a < 3)) c.z = p.z; else { if (c) out.push(c); c = { ...p }; } } out.push(c); console.log(out.filter((p) => p.z - p.a >= 6).map((p) => `   +${Math.round(p.a - w.from)} ${Math.round(p.z - p.a)} ${p.k}`).join('\n')); } }
  const mid = (l) => { const s = [...l].sort((a, b) => a - b); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  for (const [name, l] of Object.entries(by)) { const keys = [...new Set(l.flatMap((w) => Object.keys(w.sum)))]; console.log(`\n${name}: the wait, ms: ${l.map((w) => Math.round(w.wait)).join(' ')}`); console.table(keys.map((k) => ({ what: k, middle: Math.round(mid(l.map((w) => w.sum[k] || 0))), each: l.map((w) => Math.round(w.sum[k] || 0)).join(' ') })).sort((a, b) => b.middle - a.middle)); }
}
